import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminActor } from "@/lib/guards";
import { writeAuditLog } from "@/lib/audit";
import { getIp } from "@/lib/ratelimit";

const createSchema = z.object({
  name: z.string().trim().min(2).max(80),
  category: z.string().trim().min(2).max(60),
  kind: z.enum(["subject", "language"]).default("subject"),
});

const patchSchema = z.object({
  id: z.string().trim().min(1).max(40),
  status: z.enum(["approved", "archived", "rejected"]),
});

function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export async function POST(req) {
  const admin = await getAdminActor(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid subject details" }, { status: 400 });

  const { name, category, kind } = parsed.data;
  const slug = `${kind}-${slugify(name)}`;

  const subject = await prisma.subject.upsert({
    where: { slug },
    update: { name, category, kind, status: "approved" },
    create: { slug, name, category, kind, status: "approved" },
  });

  await writeAuditLog({
    actorId: admin.id,
    action: "subject.create",
    targetType: "Subject",
    targetId: subject.id,
    metadata: { slug },
    ipAddress: getIp(req),
  });

  return NextResponse.json({ ok: true, subject });
}

export async function PATCH(req) {
  const admin = await getAdminActor(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  await prisma.subject.update({
    where: { id: parsed.data.id },
    data: { status: parsed.data.status },
  });

  await writeAuditLog({
    actorId: admin.id,
    action: `subject.${parsed.data.status}`,
    targetType: "Subject",
    targetId: parsed.data.id,
    ipAddress: getIp(req),
  });

  return NextResponse.json({ ok: true });
}
