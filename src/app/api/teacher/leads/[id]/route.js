import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/guards";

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

  const assignment = await prisma.leadAssignment.findUnique({ where: { id }, select: { teacherId: true, leadId: true } });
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

  return NextResponse.json({ ok: true });
}
