import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";
import { setUiAuthCookie } from "@/lib/ui-auth";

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
      let role = null;
      if (data?.user?.id) {
        await prisma.profile
          .updateMany({ where: { id: data.user.id }, data: { emailVerified: true } })
          .catch(() => {});
        const profile = await prisma.profile
          .findUnique({ where: { id: data.user.id }, select: { role: true } })
          .catch(() => null);
        role = profile?.role || null;
      }
      const res = NextResponse.redirect(`${base}${next}`);
      if (role) setUiAuthCookie(res, role);
      return res;
    }
  }
  return NextResponse.redirect(`${base}/login?error=confirm`);
}
