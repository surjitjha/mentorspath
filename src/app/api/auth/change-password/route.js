import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServer } from "@/lib/supabase-server";
import { getApiUser } from "@/lib/guards";
import { rateLimitAsync } from "@/lib/ratelimit";

const schema = z.object({
  password: z.string().min(10).max(72),
});

export async function POST(req) {
  const user = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = await rateLimitAsync(`changepw:${user.id}`, { limit: 5, windowMs: 15 * 60 * 1000 });
  if (!rl.ok) {
    return NextResponse.json({ error: "Too many attempts. Please try later." }, { status: 429 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Password must be at least 10 characters." }, { status: 400 });
  }

  const supabase = getSupabaseServer();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    console.error("Password update error:", error.message);
    return NextResponse.json({ error: "Could not update password. Please log in again and retry." }, { status: 400 });
  }

  return NextResponse.json({ ok: true, message: "Password updated successfully." });
}
