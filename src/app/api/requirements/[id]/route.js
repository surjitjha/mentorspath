import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/guards";
import { rateLimitAsync } from "@/lib/ratelimit";
import { hasContactInfo } from "@/lib/contact-filter";
import { BOARDS, MODES } from "@/lib/constants";

const patchSchema = z.object({ status: z.enum(["open", "paused", "closed"]) });

const editSchema = z.object({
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

export async function PATCH(req, { params }) {
  const user = await getApiUser("student");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = await rateLimitAsync(`reqpatch:${user.id}`, { limit: 60, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const id = String(params?.id || "");
  if (!id || id.length > 40) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  const row = await prisma.requirement.findUnique({ where: { id }, select: { ownerId: true, status: true } });
  if (!row || row.ownerId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (row.status === "closed") {
    return NextResponse.json({ error: "A closed requirement cannot be reopened." }, { status: 409 });
  }

  await prisma.requirement.update({ where: { id }, data: { status: parsed.data.status } });
  return NextResponse.json({ ok: true });
}

export async function PUT(req, { params }) {
  const user = await getApiUser("student");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = await rateLimitAsync(`reqedit:${user.id}`, { limit: 30, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const id = String(params?.id || "");
  if (!id || id.length > 40) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = editSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Please check the fields and try again." }, { status: 400 });

  const d = parsed.data;
  if ([d.city, d.locality, d.preferredDays, d.preferredTiming, d.description].some(hasContactInfo)) {
    return NextResponse.json(
      { error: "Please don't include phone numbers, emails or links." },
      { status: 400 }
    );
  }

  const row = await prisma.requirement.findUnique({ where: { id }, select: { ownerId: true, status: true } });
  if (!row || row.ownerId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (row.status === "closed") {
    return NextResponse.json({ error: "A closed requirement cannot be edited." }, { status: 409 });
  }

  await prisma.requirement.update({
    where: { id },
    data: {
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
  });

  return NextResponse.json({ ok: true });
}
