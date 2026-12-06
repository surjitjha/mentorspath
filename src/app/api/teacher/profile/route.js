import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/guards";
import { rateLimitAsync } from "@/lib/ratelimit";
import { hasContactInfo } from "@/lib/contact-filter";
import { ALL_ROHINI_LOCALITIES, CLASS_OPTIONS, MODES } from "@/lib/constants";

const schema = z.object({
  fullName: z.string().trim().min(2).max(80).optional(),
  headline: z.string().trim().max(100),
  bio: z.string().trim().max(1500),
  qualification: z.string().trim().max(150),
  yearsExp: z.number().int().min(0).max(60),
  city: z.string().trim().max(60),
  locality: z.string().trim().max(80),
  preferredLocations: z.array(z.string().trim().min(1).max(80)).max(20).optional().default([]),
  availability: z.string().trim().max(300),
  mode: z.enum(MODES),
  classes: z.array(z.enum(CLASS_OPTIONS)).max(CLASS_OPTIONS.length),
  phone: z.string().trim().regex(/^$|^[6-9]\d{9}$/),
  isVisible: z.boolean().optional(),
  mediumIds: z.array(z.string().min(1).max(40)).max(6),
  subjects: z
    .array(
      z.object({
        subjectId: z.string().min(1).max(40),
        hourlyRupees: z.number().int().min(0).max(20000),
      })
    )
    .max(8),
});

const visibilitySchema = z.object({
  isVisible: z.boolean(),
});

export async function PUT(req) {
  const user = await getApiUser("teacher");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = await rateLimitAsync(`tprofile:${user.id}`, { limit: 30, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the form fields and try again." }, { status: 400 });
  }
  const d = parsed.data;

  if ([d.headline, d.bio, d.qualification, d.city, d.locality, d.availability].some(hasContactInfo)) {
    return NextResponse.json(
      { error: "Please don't include phone numbers, emails or links in your public profile text." },
      { status: 400 }
    );
  }

  if (d.subjects.some((s) => s.hourlyRupees !== 0 && s.hourlyRupees < 50)) {
    return NextResponse.json({ error: "Hourly rate must be at least ₹50." }, { status: 400 });
  }

  const existing = await prisma.teacherProfile.findUnique({ where: { userId: user.id } });
  if (existing?.status === "suspended") {
    return NextResponse.json(
      { error: "Your profile is suspended. Please contact support." },
      { status: 403 }
    );
  }
  if (existing?.status === "submitted") {
    return NextResponse.json(
      { error: "Your profile is currently under verification review." },
      { status: 409 }
    );
  }

  const subjectIds = [...new Set(d.subjects.map((s) => s.subjectId))];
  const mediumIds = [...new Set(d.mediumIds)];

  const [validSubjects, validMediums] = await Promise.all([
    prisma.subject.findMany({ where: { id: { in: subjectIds }, status: "approved" }, select: { id: true } }),
    prisma.subject.findMany({ where: { id: { in: mediumIds }, status: "approved", kind: "language" }, select: { id: true } }),
  ]);
  if (validSubjects.length !== subjectIds.length || validMediums.length !== mediumIds.length) {
    return NextResponse.json({ error: "Invalid subject selected. Please remove it and try again." }, { status: 400 });
  }

  const preferredLocations = [...new Set(d.preferredLocations.filter((l) => l.length <= 80))];
  const rates = d.subjects.map((s) => s.hourlyRupees).filter((r) => r >= 50);
  const expectedFeeMin = rates.length ? Math.min(...rates) * 100 : null;
  const expectedFeeMax = rates.length ? Math.max(...rates) * 100 : null;
  const nextStatus = existing?.status === "approved" ? "approved" : "draft";

  const common = {
    headline: d.headline,
    bio: d.bio,
    qualification: d.qualification,
    yearsExp: d.yearsExp,
    city: d.city,
    locality: d.locality,
    preferredLocations: preferredLocations.length
      ? preferredLocations
      : d.locality && ALL_ROHINI_LOCALITIES.includes(d.locality)
      ? [d.locality]
      : [],
    availability: d.availability,
    expectedFeeMin,
    expectedFeeMax,
    mode: d.mode,
    classes: d.classes,
    ...(typeof d.isVisible === "boolean" ? { isVisible: d.isVisible } : {}),
    status: nextStatus,
  };

  await prisma.$transaction([
    prisma.profile.update({
      where: { id: user.id },
      data: {
        phone: d.phone || null,
        ...(d.fullName ? { fullName: d.fullName } : {}),
      },
    }),
    prisma.teacherProfile.upsert({
      where: { userId: user.id },
      update: common,
      create: { userId: user.id, ...common },
    }),
    prisma.teacherSubject.deleteMany({ where: { teacherId: user.id } }),
    prisma.teacherSubject.createMany({
      data: subjectIds.map((id) => ({
        teacherId: user.id,
        subjectId: id,
        hourlyRate: d.subjects.find((s) => s.subjectId === id).hourlyRupees * 100,
      })),
    }),
    prisma.teacherLanguage.deleteMany({ where: { teacherId: user.id } }),
    prisma.teacherLanguage.createMany({
      data: mediumIds.map((id) => ({ teacherId: user.id, subjectId: id })),
    }),
  ]);

  return NextResponse.json({ ok: true });
}

export async function PATCH(req) {
  const user = await getApiUser("teacher");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = visibilitySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const existing = await prisma.teacherProfile.findUnique({ where: { userId: user.id }, select: { userId: true } });
  if (!existing) return NextResponse.json({ error: "Save your profile first." }, { status: 400 });

  await prisma.teacherProfile.update({
    where: { userId: user.id },
    data: { isVisible: parsed.data.isVisible },
  });
  return NextResponse.json({ ok: true, isVisible: parsed.data.isVisible });
}
