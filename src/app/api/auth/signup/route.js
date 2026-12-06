import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServer } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";
import { rateLimitAsync, getIp } from "@/lib/ratelimit";

const schema = z.object({
  fullName: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(120),
  phone: z
    .string()
    .trim()
    .regex(/^$|^[6-9]\d{9}$/)
    .optional()
    .default(""),
  password: z.string().min(10).max(72),
  role: z.enum(["student", "parent", "teacher"]), // admin can NEVER be created via public signup
  acceptedTerms: z.boolean().optional(),
});

export async function POST(req) {
  const rl = await rateLimitAsync(`signup:${getIp(req)}`, { limit: 6, windowMs: 60 * 60 * 1000 });
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Please try later." },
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
      { error: "Enter your name, a valid email, a valid 10-digit mobile number, and a password of at least 10 characters." },
      { status: 400 }
    );
  }

  if (parsed.data.acceptedTerms === false) {
    return NextResponse.json(
      { error: "Please accept the Terms & Conditions and Privacy Policy to continue." },
      { status: 400 }
    );
  }

  const { fullName, email, phone, password, role: rawRole } = parsed.data;
  const dbRole = rawRole === "teacher" ? "teacher" : "student";
  const accountType = rawRole; // "student" | "parent" | "teacher"

  const supabase = getSupabaseServer();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://mentorspath.studymats.com").replace(/\/+$/, "");

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${siteUrl}/auth/callback`, data: { full_name: fullName } },
  });

  if (error) {
    console.error("Signup error:", error.message);
    return NextResponse.json(
      { error: "Could not create account. Try a different email or a stronger password." },
      { status: 400 }
    );
  }

  const user = data?.user;
  const alreadyExists = user && Array.isArray(user.identities) && user.identities.length === 0;

  if (user && !alreadyExists) {
    try {
      await prisma.profile.upsert({
        where: { id: user.id },
        update: {}, // never overwrite existing role
        create: {
          id: user.id,
          email,
          fullName,
          role: dbRole,
          accountType,
          phone: phone || null,
          emailVerified: Boolean(user.email_confirmed_at),
        },
      });
    } catch (err) {
      if (err.code !== "P2002") console.error("Profile create error:", err);
    }
  }

  return NextResponse.json({
    ok: true,
    message: "Check your email to confirm your account, then log in.",
  });
}
