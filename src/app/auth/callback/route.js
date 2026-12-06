import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";

function safePath(raw, fallback = "/dashboard") {
  if (typeof raw === "string" && raw.startsWith("/") && !raw.startsWith("//")) {
    return raw;
  }
  return fallback;
}

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const base = (process.env.NEXT_PUBLIC_SITE_URL || origin).replace(/\/+$/, "");
  const code = searchParams.get("code");
  const type = searchParams.get("type");
  const next = safePath(searchParams.get("next"), type === "recovery" ? "/reset-password" : "/dashboard");

  if (code) {
    const supabase = getSupabaseServer();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      if (data?.user?.id) {
        await prisma.profile
          .updateMany({ where: { id: data.user.id }, data: { emailVerified: true } })
          .catch(() => {});
      }
      return NextResponse.redirect(`${base}${next}`);
    }
  }
  return NextResponse.redirect(`${base}/login?error=confirm`);
}
