import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { rateLimit, getIp } from "@/lib/ratelimit";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .trim()
    .regex(/^(\+91[\s-]?)?[6-9]\d{9}$/, "Invalid phone"),
  studentClass: z.string().trim().max(30).optional().default(""),
  message: z.string().trim().max(500).optional().default(""),
});

export async function POST(req) {
  const rl = rateLimit(`leads:${getIp(req)}`, { limit: 5, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again later." },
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
      { error: "Please enter a valid name and 10-digit mobile number." },
      { status: 400 }
    );
  }
  const { name, phone, studentClass, message } = parsed.data;

  try {
    // Same number se 10 min mein dobara lead nahi banegi (duplicate/spam)
    const recent = await prisma.lead.findFirst({
      where: { phone, createdAt: { gt: new Date(Date.now() - 10 * 60 * 1000) } },
      select: { id: true },
    });
    if (recent) return NextResponse.json({ ok: true, id: recent.id });

    const lead = await prisma.lead.create({
      data: { name, phone, studentClass, message },
    });
    return NextResponse.json({ ok: true, id: lead.id });
  } catch (err) {
    console.error("Lead error:", err);
    return NextResponse.json({ error: "Could not submit. Please try again." }, { status: 500 });
  }
}