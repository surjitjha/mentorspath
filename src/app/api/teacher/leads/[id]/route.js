import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/guards";
import { notifyAdmins } from "@/lib/notify";

const schema = z.object({
  status: z.enum(["accepted", "declined"]),
});

export async function PATCH(req, { params }) {
  const user = await getApiUser("teacher");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = String(params?.id || "");
  if (!id || id.length > 40) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  const assignment = await prisma.leadAssignment.findUnique({
    where: { id },
    select: {
      teacherId: true,
      leadId: true,
      lead: { select: { leadCode: true, studentClass: true, subjectName: true, locality: true } },
    },
  });
  if (!assignment || assignment.teacherId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.leadAssignment.update({
      where: { id },
      data: { status: parsed.data.status },
    }),
    prisma.leadActivity.create({
      data: {
        leadId: assignment.leadId,
        actor: `teacher:${user.id}`,
        action: "note",
        note: `Teacher ${parsed.data.status} assigned lead.`,
      },
    }),
  ]);

  const leadRef = assignment.lead?.leadCode || assignment.leadId;
  await notifyAdmins({
    type: "lead_assignment_response",
    title: `Tutor ${parsed.data.status} lead ${leadRef}`,
    body: `${user.fullName || user.email} ${parsed.data.status} the assigned lead.`,
    link: "/admin/dashboard",
    email: {
      subject: `[MentorsPath] Tutor ${parsed.data.status === "accepted" ? "Accepted" : "Declined"} Lead ${leadRef}`,
      badge: "Lead Assignment Update",
      heading: `Tutor ${parsed.data.status === "accepted" ? "Accepted" : "Declined"} Assigned Lead`,
      summary: "A tutor responded to a lead you assigned in the Admin Control Center.",
      details: [
        { label: "Lead ID", value: leadRef },
        { label: "Tutor", value: user.fullName || user.email },
        { label: "Response", value: parsed.data.status.toUpperCase() },
        { label: "Class & Subject", value: [assignment.lead?.studentClass, assignment.lead?.subjectName].filter(Boolean).join(" · ") },
        { label: "Locality", value: assignment.lead?.locality },
      ],
      ctaLabel: "Login & Check Lead",
    },
  });

  return NextResponse.json({ ok: true });
}
