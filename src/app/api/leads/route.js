import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/guards";
import { rateLimitAsync, getIp } from "@/lib/ratelimit";
import { notifyAdmins } from "@/lib/notify";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, "").replace(/^\+91/, ""))
    .pipe(z.string().regex(/^[6-9]\d{9}$/, "Invalid mobile number")),
  email: z.string().trim().toLowerCase().email().max(120).optional().or(z.literal("")),
  studentClass: z.string().trim().min(1).max(40).optional().default("General"),
  subjectName: z.string().trim().max(80).optional().default(""),
  board: z.string().trim().max(40).optional().default(""),
  tuitionType: z.enum(["home", "online", "one_to_one", "group"]).optional().default("home"),
  mode: z.enum(["offline", "online", "both"]).optional().default("offline"),
  city: z.string().trim().max(60).optional().default("Delhi"),
  locality: z.string().trim().max(100).optional().default(""),
  landmark: z.string().trim().max(120).optional().default(""),
  preferredDays: z.string().trim().max(80).optional().default(""),
  preferredTiming: z.string().trim().max(80).optional().default(""),
  budgetText: z.string().trim().max(60).optional().default(""),
  message: z.string().trim().max(800).optional().default(""),
  landingPage: z.string().trim().max(200).optional().default(""),
  referrer: z.string().trim().max(300).optional().default(""),
  utmSource: z.string().trim().max(80).optional().default(""),
  utmMedium: z.string().trim().max(80).optional().default(""),
  utmCampaign: z.string().trim().max(80).optional().default(""),
});

function makeLeadCode() {
  const now = new Date();
  const y = String(now.getUTCFullYear()).slice(-2);
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `MP-${y}${m}${d}-${rand}`;
}

export async function POST(req) {
  const rl = await rateLimitAsync(`leads:${getIp(req)}`, { limit: 6, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter your name, a valid 10-digit Indian mobile number, and class/subject details." },
      { status: 400 }
    );
  }
  const d = parsed.data;

  try {
    // 10-minute duplicate protection for exact phone + subject
    const recent = await prisma.lead.findFirst({
      where: {
        phone: d.phone,
        subjectName: d.subjectName,
        createdAt: { gt: new Date(Date.now() - 10 * 60 * 1000) },
      },
      select: { id: true, leadCode: true },
    });
    if (recent) {
      return NextResponse.json({ ok: true, id: recent.id, leadCode: recent.leadCode || recent.id, duplicate: true });
    }

    // Flag older repeat enquiries within 14 days for admin review
    const prior = await prisma.lead.findFirst({
      where: {
        phone: d.phone,
        createdAt: { gt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) },
      },
      select: { id: true },
    });

    const user = await getCurrentUser().catch(() => null);
    const leadCode = makeLeadCode();

    const lead = await prisma.lead.create({
      data: {
        leadCode,
        userId: user?.id || null,
        name: d.name,
        phone: d.phone,
        email: d.email || "",
        studentClass: d.studentClass,
        subjectName: d.subjectName,
        board: d.board,
        tuitionType: d.tuitionType,
        mode: d.mode,
        city: d.city || "Delhi",
        locality: d.locality,
        landmark: d.landmark,
        preferredDays: d.preferredDays,
        preferredTiming: d.preferredTiming,
        budgetText: d.budgetText,
        message: d.message,
        isDuplicate: Boolean(prior),
        landingPage: d.landingPage,
        referrer: d.referrer,
        utmSource: d.utmSource,
        utmMedium: d.utmMedium,
        utmCampaign: d.utmCampaign,
      },
      select: { id: true, leadCode: true },
    });

    await notifyAdmins({
      type: "new_lead",
      title: `New tuition enquiry (${lead.leadCode})`,
      body: `${d.studentClass}${d.subjectName ? ` · ${d.subjectName}` : ""}${d.locality ? ` in ${d.locality}` : ""}`,
      link: "/admin/dashboard",
      email: {
        subject: `[MentorsPath] New Tuition Lead ${lead.leadCode} — ${d.studentClass}${d.subjectName ? ` (${d.subjectName})` : ""}`,
        badge: prior ? "Repeat Lead Alert" : "New Tuition Lead",
        heading: `New Tuition Enquiry (${lead.leadCode})`,
        summary: "A parent/student submitted a new tuition requirement on MentorsPath.",
        details: [
          { label: "Lead ID", value: lead.leadCode },
          { label: "Parent / Student", value: d.name },
          { label: "Mobile", value: d.phone },
          { label: "Email", value: d.email },
          { label: "Class & Subject", value: `${d.studentClass}${d.subjectName ? ` · ${d.subjectName}` : ""}` },
          { label: "Board & Type", value: `${d.board || "CBSE"} · ${d.tuitionType} (${d.mode})` },
          { label: "Location", value: [d.locality, d.landmark, d.city].filter(Boolean).join(", ") },
          { label: "Timing / Budget", value: [d.preferredDays, d.preferredTiming, d.budgetText].filter(Boolean).join(" · ") },
          { label: "Message", value: d.message },
          { label: "Page Source", value: d.landingPage || "/post-tuition-requirement" },
        ],
        ctaLabel: "Login & Review Lead",
      },
    });

    return NextResponse.json({ ok: true, id: lead.id, leadCode: lead.leadCode });
  } catch (err) {
    console.error("Lead error:", err);
    return NextResponse.json({ error: "Could not submit your enquiry. Please try again." }, { status: 500 });
  }
}
