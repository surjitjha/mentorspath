import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/guards";
import { rateLimitAsync } from "@/lib/ratelimit";

const schema = z.object({
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Invalid phone"),
  fullName: z.string().trim().min(2).max(80).optional(),
  accountType: z.enum(["student", "parent"]).optional(),
});

export async function PUT(req) {
  const user = await getApiUser("student");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = await rateLimitAsync(`sprofile:${user.id}`, { limit: 20, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid 10-digit mobile number." }, { status: 400 });
  }

  const data = { phone: parsed.data.phone };
  if (parsed.data.fullName) data.fullName = parsed.data.fullName;
  if (parsed.data.accountType) data.accountType = parsed.data.accountType;

  await prisma.profile.update({ where: { id: user.id }, data });
  return NextResponse.json({ ok: true });
}
