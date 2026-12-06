import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/guards";
import { rateLimitAsync } from "@/lib/ratelimit";
import { hasContactInfo } from "@/lib/contact-filter";
import { BOARDS, CLASS_OPTIONS, MODES } from "@/lib/constants";
import { notifyAdmins } from "@/lib/notify";

const MAX_ACTIVE = 5;

const schema = z.object({
  className: z.enum(CLASS_OPTIONS),
  subjectId: z.string().min(1).max(40),
  languageId: z.string().min(1).max(40).nullable(),
  board: z.enum(BOARDS).optional().default("CBSE"),
  tuitionType: z.enum(["home", "online", "one_to_one", "group"]).optional().default("home"),
  mode: z.enum(MODES),
  city: z.string().trim().min(2).max(60),
  locality: z.string().trim().min(2).max(80),
  landmark: z.string().trim().max(120).optional().default(""),
  preferredDays: z.string().trim().max(80).optional().default(""),
  preferredTiming: z.string().trim().max(80).optional().default(""),
  budgetRupees: z.number().int().min(50).max(20000).nullable(),
  description: z.string().trim().max(500),
});

export async function POST(req) {
  const user = await getApiUser("student");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = await rateLimitAsync(`reqcreate:${user.id}`, { limit: 12, windowMs: 60 * 60 * 1000 });
  if (!rl.ok) return NextResponse.json({ error: "Too many requests. Please try later." }, { status: 429 });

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

  if ([d.city, d.locality, d.preferredDays, d.preferredTiming, d.description].some(hasContactInfo)) {
    return NextResponse.json(
      { error: "Please don't include phone numbers, emails or links. Contact is shared securely after mutual interest." },
      { status: 400 }
    );
  }

  const account = await prisma.profile.findUnique({ where: { id: user.id }, select: { phone: true } });
  if (!account?.phone) {
    return NextResponse.json({ error: "Please add your mobile number first." }, { status: 400 });
  }

  const [subject, language, activeCount, duplicate] = await Promise.all([
    prisma.subject.findFirst({ where: { id: d.subjectId, status: "approved" }, select: { id: true, name: true } }),
    d.languageId
      ? prisma.subject.findFirst({ where: { id: d.languageId, status: "approved", kind: "language" }, select: { id: true } })
      : Promise.resolve({ id: null }),
    prisma.requirement.count({ where: { ownerId: user.id, status: { in: ["open", "paused"] } } }),
    prisma.requirement.findFirst({
      where: { ownerId: user.id, className: d.className, subjectId: d.subjectId, status: { in: ["open", "paused"] } },
      select: { id: true },
    }),
  ]);

  if (!subject || !language) {
    return NextResponse.json({ error: "Invalid subject or language selected." }, { status: 400 });
  }
  if (activeCount >= MAX_ACTIVE) {
    return NextResponse.json(
      { error: `You can have up to ${MAX_ACTIVE} active requirements. Please close one first.` },
      { status: 409 }
    );
  }
  if (duplicate) {
    return NextResponse.json({ error: "You already have this class and subject requirement." }, { status: 409 });
  }

  const created = await prisma.requirement.create({
    data: {
      ownerId: user.id,
      className: d.className,
      subjectId: d.subjectId,
      languageId: d.languageId,
      board: d.board,
      tuitionType: d.tuitionType,
      mode: d.mode,
      city: d.city,
      locality: d.locality,
      landmark: d.landmark,
      preferredDays: d.preferredDays,
      preferredTiming: d.preferredTiming,
      budgetPerHour: d.budgetRupees ? d.budgetRupees * 100 : null,
      description: d.description,
    },
    select: { id: true },
  });

  await notifyAdmins({
    type: "new_requirement",
    title: `New student requirement (${d.className} · ${subject.name})`,
    body: `${user.fullName || user.email} posted a requirement in ${d.locality}, ${d.city}.`,
    link: "/admin/dashboard",
    email: {
      subject: `[MentorsPath] New Student Requirement — ${d.className} (${subject.name})`,
      badge: "Student Requirement",
      heading: `New Registered Requirement (${d.className})`,
      summary: "A logged-in parent/student posted a tuition requirement on their dashboard.",
      details: [
        { label: "Requirement ID", value: created.id },
        { label: "Parent / Student", value: user.fullName || user.email },
        { label: "Email", value: user.email },
        { label: "Phone", value: account.phone },
        { label: "Class & Subject", value: `${d.className} · ${subject.name}` },
        { label: "Board & Type", value: `${d.board} · ${d.tuitionType} (${d.mode})` },
        { label: "Location", value: [d.locality, d.landmark, d.city].filter(Boolean).join(", ") },
        { label: "Budget", value: d.budgetRupees ? `₹${d.budgetRupees}/hr` : "Flexible" },
        { label: "Timing", value: [d.preferredDays, d.preferredTiming].filter(Boolean).join(" · ") },
      ],
      ctaLabel: "Login & View Dashboard",
    },
  });

  return NextResponse.json({ ok: true, id: created.id });
}
