import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSupabaseServer } from "./supabase-server";
import { verifyAdminSession } from "./auth";
import { prisma } from "./prisma";

export async function getCurrentUser() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return null;
  }
  try {
    const supabase = getSupabaseServer();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const profile = await prisma.profile.findUnique({ where: { id: user.id } });
    if (!profile || profile.status !== "active" || profile.deletedAt) return null;

    return {
      id: user.id,
      email: profile.email,
      role: profile.role,
      accountType: profile.accountType || profile.role,
      fullName: profile.fullName,
      phone: profile.phone || "",
    };
  } catch {
    return null;
  }
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireRole(...roles) {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect("/dashboard");
  return user;
}

// For API routes: returns null instead of redirecting
export async function getApiUser(...roles) {
  const user = await getCurrentUser();
  if (!user) return null;
  if (roles.length && !roles.includes(user.role)) return null;
  return user;
}

// Supports both legacy ADMIN_PASSWORD cookie (mp_admin_session) and DB-assigned Profile.role === "admin"
export async function getAdminActor(req) {
  const token = req ? req.cookies.get("mp_admin_session")?.value : cookies().get("mp_admin_session")?.value;
  if (token) {
    try {
      if (verifyAdminSession(token)) {
        return { id: "admin_password", role: "admin" };
      }
    } catch {
      // ignore invalid/expired token and check Supabase admin session
    }
  }

  const user = await getCurrentUser();
  if (user && user.role === "admin") {
    return { id: user.id, role: "admin", email: user.email };
  }
  return null;
}

export async function requireAdminPage() {
  const admin = await getAdminActor();
  if (!admin) redirect("/admin");
  return admin;
}
