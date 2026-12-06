import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminActor } from "@/lib/guards";
import { writeAuditLog } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { getIp } from "@/lib/ratelimit";
import { LEAD_STATUSES } from "@/lib/constants";

const schema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  followUpAt: z.string().nullable().optional(),
  note: z.string().trim().max(500).optional(),
  assignTeacherId: z.string().uuid().optional(),
  isDuplicate: z.boolean().optional(),
});

export async function PATCH(req, { params }) {
  const admin = await getAdminActor(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = String(params?.id || "");
  if (!id) return NextResponse.json({ error: "Invalid lead ID" }, { status: 400 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const lead = await prisma.lead.findUnique({
    where: { id },
    select: { id: true, leadCode: true, studentClass: true, subjectName: true, locality: true },
  });
  if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

  const d = parsed.data;
  const updateData = {};
  if (d.status) updateData.status = d.status;
  if (typeof d.isDuplicate === "boolean") updateData.isDuplicate = d.isDuplicate;
  if (d.followUpAt !== undefined) {
    updateData.followUpAt = d.followUpAt ? new Date(d.followUpAt) : null;
  }

  if (Object.keys(updateData).length > 0) {
    await prisma.lead.update({ where: { id }, data: updateData });
  }

  if (d.note) {
    await prisma.leadActivity.create({
      data: {
        leadId: id,
        actor: admin.id,
        action: d.status ? "status_change" : "note",
        note: d.note,
      },
    });
  } else if (d.status) {
    await prisma.leadActivity.create({
      data: {
        leadId: id,
        actor: admin.id,
        action: "status_change",
        note: `Status updated to ${d.status}`,
      },
    });
  }

  if (d.assignTeacherId) {
    const teacher = await prisma.teacherProfile.findUnique({
      where: { userId: d.assignTeacherId },
      select: { userId: true, status: true },
    });
    if (!teacher || teacher.status !== "approved") {
      return NextResponse.json({ error: "Selected teacher is not approved." }, { status: 400 });
    }

    await prisma.leadAssignment.upsert({
      where: { leadId_teacherId: { leadId: id, teacherId: d.assignTeacherId } },
      update: { note: d.note || "", assignedBy: admin.id },
      create: {
        leadId: id,
        teacherId: d.assignTeacherId,
        assignedBy: admin.id,
        note: d.note || "",
      },
    });

    await prisma.lead.update({ where: { id }, data: { status: "assigned" } });
    await prisma.leadActivity.create({
      data: {
        leadId: id,
        actor: admin.id,
        action: "assign",
        note: `Assigned to teacher ${d.assignTeacherId}`,
      },
    });

    await notify(d.assignTeacherId, {
      type: "lead_assigned",
      title: `New tuition lead assigned (${lead.leadCode || "Enquiry"})`,
      body: `${lead.studentClass} ${lead.subjectName}${lead.locality ? ` in ${lead.locality}` : ""}`,
      link: "/teacher",
    });
  }

  await writeAuditLog({
    actorId: admin.id,
    action: d.assignTeacherId ? "lead.assign" : "lead.update",
    targetType: "Lead",
    targetId: id,
    metadata: { status: d.status, assignTeacherId: d.assignTeacherId },
    ipAddress: getIp(req),
  });

  return NextResponse.json({ ok: true });
}
