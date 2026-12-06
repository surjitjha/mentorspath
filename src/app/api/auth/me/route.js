import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/guards";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json(
    {
      user: user
        ? { id: user.id, fullName: user.fullName, role: user.role, accountType: user.accountType }
        : null,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
