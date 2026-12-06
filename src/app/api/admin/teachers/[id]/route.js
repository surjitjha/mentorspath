import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminActor } from "@/lib/guards";
import { getSupabaseAdmin } from "@/lib/supabase";
import { writeAuditLog } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { getIp } from "@/lib/ratelimit";

const schema = z.object({
  action: z.enum(["approve_verify", "approve_only", "reject", "suspend", "reactivate"]),
  note: z.string().trim().max(400).optional().default(""),
});

// Admin can view a signed URL for a teacher's private certificate document
export async function GET(req, { params }) {
  const admin = await getAdminActor(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const teacherId = String(params?.id || "");
  const docIndex = Number(new URL(req.url).searchParams.get("doc") || "0");
  const tp = await prisma.teacherProfile.findUnique({
    where: { userId: teacherId },
    select: { certificatePaths: true },
  });
  const path = tp?.certificatePaths?.[docIndex];
  if (!path) return NextResponse.json({ error: "Document not found" }, { status: 404 });

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.storage.from("teacher-docs").createSignedUrl(path, 120);
    if (error || !data?.signedUrl) {
      return NextResponse.json({ error: "Could not create signed URL" }, { status: 500 });
    }
    return NextResponse.redirect(data.signedUrl);
  } catch {
    return NextResponse.json({ error: "Storage unavailable" }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  const admin = await getAdminActor(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const teacherId = String(params?.id || "");
  if (!teacherId) return NextResponse.json({ error: "Invalid teacher ID" }, { status: 400 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid action" }, { status: 400 });

  const existing = await prisma.teacherProfile.findUnique({
    where: { userId: teacherId },
    select: { userId: true, status: true, verificationStatus: true },
  });
  if (!existing) return NextResponse.json({ error: "Teacher profile not found" }, { status: 404 });

  const { action, note } = parsed.data;
  const now = new Date();
  let updateData = {};
  let verificationStatusLog = null;
  let notifyMsg = null;

  if (action === "approve_verify") {
    updateData = {
      status: "approved",
      verificationStatus: "verified",
      verifiedAt: now,
      adminNote: note,
    };
    verificationStatusLog = "verified";
    notifyMsg = {
      type: "teacher_verified",
      title: "Profile approved & verified",
      body: "Your tutor profile is now live and verified. You can browse tuition opportunities.",
      link: "/teacher/requirements",
    };
  } else if (action === "approve_only") {
    updateData = {
      status: "approved",
      adminNote: note,
    };
    notifyMsg = {
      type: "teacher_approved",
      title: "Profile approved",
      body: "Your tutor profile is now approved. Upload credentials if you'd like the Verified badge.",
      link: "/teacher/requirements",
    };
  } else if (action === "reject") {
    updateData = {
      status: "rejected",
      verificationStatus: "rejected",
      adminNote: note || "Please update your profile details and resubmit.",
    };
    verificationStatusLog = "rejected";
    notifyMsg = {
      type: "teacher_rejected",
      title: "Profile needs changes",
      body: updateData.adminNote,
      link: "/teacher",
    };
  } else if (action === "suspend") {
    updateData = { status: "suspended", isVisible: false, adminNote: note };
    notifyMsg = {
      type: "teacher_suspended",
      title: "Profile suspended",
      body: note || "Your tutor profile was suspended by an administrator.",
      link: "/teacher",
    };
  } else if (action === "reactivate") {
    updateData = { status: "approved", isVisible: true, adminNote: note };
    notifyMsg = {
      type: "teacher_reactivated",
      title: "Profile reactivated",
      body: "Your tutor profile is active again.",
      link: "/teacher",
    };
  }

  await prisma.$transaction([
    prisma.teacherProfile.update({ where: { userId: teacherId }, data: updateData }),
    ...(verificationStatusLog
      ? [
          prisma.teacherVerification.create({
            data: {
              teacherId,
              status: verificationStatusLog,
              notes: note,
              reviewedBy: admin.id,
              reviewedAt: now,
            },
          }),
        ]
      : []),
  ]);

  if (notifyMsg) {
    await notify(teacherId, notifyMsg);
  }

  await writeAuditLog({
    actorId: admin.id,
    action: `teacher.${action}`,
    targetType: "TeacherProfile",
    targetId: teacherId,
    metadata: { note },
    ipAddress: getIp(req),
  });

  return NextResponse.json({ ok: true });
}
