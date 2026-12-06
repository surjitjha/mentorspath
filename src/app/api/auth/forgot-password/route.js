import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServer } from "@/lib/supabase-server";
import { rateLimitAsync, getIp } from "@/lib/ratelimit";

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(120),
});

export async function POST(req) {
  const rl = await rateLimitAsync(`forgotpw:${getIp(req)}`, { limit: 5, windowMs: 15 * 60 * 1000 });
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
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
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://mentorspath.studymats.com").replace(/\/+$/, "");
  const supabase = getSupabaseServer();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl}/auth/callback?type=recovery&next=/reset-password`,
  });

  if (error) {
    console.error("Forgot password error:", error.message);
  }

  // Always return generic message to prevent email enumeration
  return NextResponse.json({
    ok: true,
    message: "If an account exists for that email, a password reset link has been sent.",
  });
}
