import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/guards";
import { rateLimit } from "@/lib/ratelimit";
import { getInterestForUser } from "@/lib/interest-access";

// Number sirf tab milta hai jab: login ho + is interest ka hissa ho + mutual ho + unlock ho chuka ho
export async function GET(_req, { params }) {
  const user = await getApiUser("teacher", "student");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = rateLimit(`contactview:${user.id}`, { limit: 60, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const id = String(params?.id || "");
  if (!id || id.length > 40) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const found = await getInterestForUser(user, id);
  if (!found) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (found.ctx.status !== "accepted") {
    return NextResponse.json({ error: "Contact is locked." }, { status: 403 });
  }

  const unlock = await prisma.contactUnlock.findUnique({
    where: { unlockerId_interestId: { unlockerId: user.id, interestId: id } },
    select: { id: true },
  });
  if (!unlock) return NextResponse.json({ error: "Contact is locked." }, { status: 403 });

  const target = await prisma.profile.findUnique({
    where: { id: found.targetId },
    select: { fullName: true, phone: true, status: true },
  });
  if (!target || target.status !== "active" || !target.phone) {
    return NextResponse.json({ error: "Contact is not available right now." }, { status: 409 });
  }

  return NextResponse.json(
    { name: target.fullName || "", phone: target.phone },
    { headers: { "Cache-Control": "no-store" } }
  );
}