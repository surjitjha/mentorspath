import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/guards";

const schema = z.object({
  requirementId: z.string().trim().min(1).max(40),
  save: z.boolean(),
});

export async function POST(req) {
  const user = await getApiUser("teacher");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const { requirementId, save } = parsed.data;
  if (save) {
    const reqRow = await prisma.requirement.findUnique({ where: { id: requirementId }, select: { id: true } });
    if (!reqRow) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await prisma.savedOpportunity.upsert({
      where: { teacherId_requirementId: { teacherId: user.id, requirementId } },
      update: {},
      create: { teacherId: user.id, requirementId },
    });
  } else {
    await prisma.savedOpportunity.deleteMany({
      where: { teacherId: user.id, requirementId },
    });
  }
  return NextResponse.json({ ok: true, saved: save });
}
