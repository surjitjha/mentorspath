import { NextResponse } from "next/server";
import { getCurrentUser, getAdminActor } from "@/lib/guards";
import { setUiAuthCookie, clearUiAuthCookie } from "@/lib/ui-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (user) {
    const res = NextResponse.json(
      { user: { id: user.id, fullName: user.fullName, role: user.role, accountType: user.accountType } },
      { headers: { "Cache-Control": "no-store" } }
    );
    setUiAuthCookie(res, user.role);
    return res;
  }

  const admin = await getAdminActor();
  if (admin) {
    const res = NextResponse.json(
      { user: { id: admin.id, fullName: "Admin", role: "admin", accountType: "admin" } },
      { headers: { "Cache-Control": "no-store" } }
    );
    setUiAuthCookie(res, "admin");
    return res;
  }

  const res = NextResponse.json(
    { user: null },
    { headers: { "Cache-Control": "no-store" } }
  );
  clearUiAuthCookie(res);
  return res;
}
