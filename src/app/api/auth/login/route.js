import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServer } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";
import { rateLimit, getIp } from "@/lib/ratelimit";
import { setUiAuthCookie } from "@/lib/ui-auth";

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(120),
  password: z.string().min(1).max(72),
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 400 });
  }
  const { email, password } = parsed.data;

  const byIp = rateLimit(`login:ip:${getIp(req)}`, { limit: 10, windowMs: 10 * 60 * 1000 });
  const byEmail = rateLimit(`login:email:${email}`, { limit: 10, windowMs: 10 * 60 * 1000 });
  if (!byIp.ok || !byEmail.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(byIp.retryAfter || byEmail.retryAfter || 600) } }
    );
  }

  const supabase = getSupabaseServer();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data?.user) {
    await sleep(400);
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  const profile = await prisma.profile.findUnique({ where: { id: data.user.id } });
  if (!profile || profile.status !== "active") {
    await supabase.auth.signOut();
    return NextResponse.json({ error: "Account not available" }, { status: 403 });
  }

  const res = NextResponse.json({ ok: true, role: profile.role });
  setUiAuthCookie(res, profile.role);
  return res;
}