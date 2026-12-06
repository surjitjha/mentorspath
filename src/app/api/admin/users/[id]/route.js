import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminActor } from "@/lib/guards";
import { writeAuditLog } from "@/lib/audit";
import { getIp } from "@/lib/ratelimit";

const schema = z.object({
  status: z.enum(["active", "suspended"]),
});

export async function PATCH(req, { params }) {
  const admin = await getAdminActor(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = String(params?.id || "");
  if (!id) return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  const profile = await prisma.profile.findUnique({ where: { id }, select: { id: true, role: true } });
  if (!profile) return NextResponse.json({ error: "User not found" }, { status: 404 });
  if (profile.role === "admin") {
    return NextResponse.json({ error: "Cannot suspend an admin account here" }, { status: 403 });
  }

  await prisma.profile.update({ where: { id }, data: { status: parsed.data.status } });

  await writeAuditLog({
    actorId: admin.id,
    action: `user.${parsed.data.status}`,
    targetType: "Profile",
    targetId: id,
    ipAddress: getIp(req),
  });

  return NextResponse.json({ ok: true });
}
