import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { clearUiAuthCookie } from "@/lib/ui-auth";

/**
 * Signs out the active Supabase session and clears both Supabase (`sb-*`)
 * and legacy admin (`mp_admin_session`) cookies directly on the response.
 */
export async function performLogout(req) {
  const res = NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseKey) {
    try {
      const supabase = createServerClient(supabaseUrl, supabaseKey, {
        cookies: {
          getAll() {
            return req.cookies.getAll();
          },
          setAll(list) {
            list.forEach(({ name, value, options }) => {
              res.cookies.set(name, value, options);
            });
          },
        },
      });
      await supabase.auth.signOut({ scope: "local" });
    } catch (err) {
      console.error("Supabase signOut error:", err);
    }
  }

  // Guarantee removal of any chunked Supabase cookies + legacy admin cookie
  for (const cookie of req.cookies.getAll()) {
    if (cookie.name.startsWith("sb-")) {
      res.cookies.set(cookie.name, "", { maxAge: 0, path: "/" });
    }
  }

  res.cookies.set("mp_admin_session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 0,
    path: "/",
  });
  clearUiAuthCookie(res);

  return res;
}
