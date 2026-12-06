import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/guards";
import { notifyAdmins } from "@/lib/notify";

export async function POST() {
  const user = await getApiUser("teacher");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [profile, account] = await Promise.all([
    prisma.teacherProfile.findUnique({
      where: { userId: user.id },
      include: { subjects: true, mediums: true },
    }),
    prisma.profile.findUnique({ where: { id: user.id }, select: { phone: true } }),
  ]);

  if (!profile) {
    return NextResponse.json({ error: "Please save your profile first." }, { status: 400 });
  }
  if (!["draft", "rejected"].includes(profile.status)) {
    return NextResponse.json({ error: "Already submitted or approved." }, { status: 409 });
  }

  const missing = [];
  if (profile.headline.length < 10) missing.push("headline (min 10 characters)");
  if (profile.bio.length < 100) missing.push("bio (min 100 characters)");
  if (!profile.qualification) missing.push("qualification");
  if (!profile.city) missing.push("city");
  if (profile.classes.length < 1) missing.push("at least 1 class");
  if (profile.mediums.length < 1) missing.push("at least 1 teaching language");
  if (profile.subjects.length < 1) missing.push("at least 1 subject");
  if (profile.subjects.some((s) => s.hourlyRate < 5000)) missing.push("hourly rate (min ₹50) for every subject");
  if (!account?.phone) missing.push("your phone number (kept private)");
  if (missing.length) {
    return NextResponse.json({ error: "Please complete: " + missing.join(", ") }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.teacherProfile.update({
      where: { userId: user.id },
      data: {
        status: "submitted",
        verificationStatus: "pending",
        submittedAt: new Date(),
        adminNote: "",
      },
    }),
    prisma.teacherVerification.create({
      data: {
        teacherId: user.id,
        status: "pending",
        documentType: profile.certificatePaths?.length ? "profile_and_certificate" : "profile_only",
        documentPath: profile.certificatePaths?.[0] || "",
        notes: "Submitted for verification review",
      },
    }),
  ]);

  await notifyAdmins({
    type: "teacher_submitted",
    title: "Teacher profile submitted for verification",
    body: `${user.fullName || user.email} submitted their profile.`,
    link: "/admin/dashboard",
    email: {
      subject: `[MentorsPath] Teacher KYC Review — ${user.fullName || user.email}`,
      badge: "Teacher KYC Submitted",
      heading: "New Teacher Profile Pending Approval",
      summary: "A teacher completed their profile and submitted it for admin verification.",
      details: [
        { label: "Tutor Name", value: user.fullName || "Not set" },
        { label: "Email", value: user.email },
        { label: "Phone", value: account.phone },
        { label: "Qualification", value: profile.qualification },
        { label: "Headline", value: profile.headline },
        { label: "Area", value: [profile.locality, profile.city].filter(Boolean).join(", ") },
        { label: "Subjects", value: `${profile.subjects.length} subject(s)` },
        { label: "Certificates", value: profile.certificatePaths?.length ? `${profile.certificatePaths.length} uploaded` : "None uploaded" },
      ],
      ctaLabel: "Login & Approve Tutor",
    },
  });

  return NextResponse.json({ ok: true });
}
