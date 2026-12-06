import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/guards";
import { rateLimit } from "@/lib/ratelimit";
import { getInterestForUser } from "@/lib/interest-access";
import { creditTypeForRole, creditLabel, unlockContact } from "@/lib/credits";
import { notify } from "@/lib/notify";

export async function POST(_req, { params }) {
  const user = await getApiUser("teacher", "student");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = rateLimit(`unlock:${user.id}`, { limit: 20, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) return NextResponse.json({ error: "Too many requests. Please try later." }, { status: 429 });

  const id = String(params?.id || "");
  if (!id || id.length > 40) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const found = await getInterestForUser(user, id);
  if (!found) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (found.ctx.status !== "accepted") {
    return NextResponse.json({ error: "Contact can be unlocked only after mutual interest." }, { status: 409 });
  }

  // Doosri taraf ka number maujood aur account active hona chahiye, warna charge nahi
  const target = await prisma.profile.findUnique({
    where: { id: found.targetId },
    select: { status: true, phone: true },
  });
  if (!target || target.status !== "active" || !target.phone) {
    return NextResponse.json(
      { error: "This contact is not available right now. You have not been charged." },
      { status: 409 }
    );
  }

  const creditType = creditTypeForRole(user.role);
  const result = await unlockContact({
    interestId: found.ctx.id,
    unlockerId: user.id,
    targetId: found.targetId,
    creditType,
  });

  if (result.insufficient) {
    return NextResponse.json(
      { error: "You don't have enough Contact Credits.", needCredits: true },
      { status: 402 }
    );
  }
  if (!result.ok) {
    return NextResponse.json({ error: "Could not unlock right now. You have not been charged." }, { status: 500 });
  }

  if (!result.already) {
    await notify(found.targetId, {
      type: "contact_unlocked",
      title: "Your contact was unlocked",
      body:
        user.role === "teacher"
          ? "A teacher you are mutually interested in unlocked your contact and may call you."
          : "A parent you are mutually interested in unlocked your contact and may call you.",
      link: user.role === "teacher" ? "/student/connections" : "/teacher/connections",
    });
  }

  return NextResponse.json({ ok: true, already: Boolean(result.already), creditLabel: creditLabel(creditType) });
}