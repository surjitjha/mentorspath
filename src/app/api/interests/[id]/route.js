import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/guards";
import { rateLimit } from "@/lib/ratelimit";
import { decideRespond } from "@/lib/interest-rules";
import { notifyAccepted, notifyDeclined } from "@/lib/notify";

const schema = z.object({ action: z.enum(["accept", "decline", "withdraw"]) });

export async function PATCH(req, { params }) {
  const user = await getApiUser("teacher", "student");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = rateLimit(`interestpatch:${user.id}`, { limit: 60, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const id = String(params?.id || "");
  if (!id || id.length > 40) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  const { action } = parsed.data;

  const ctx = await prisma.interest.findUnique({
    where: { id },
    select: {
      id: true,
      teacherId: true,
      initiator: true,
      status: true,
      requirement: {
        select: { ownerId: true, status: true, className: true, subject: { select: { name: true } } },
      },
      teacher: { select: { profile: { select: { fullName: true } } } },
    },
  });

  const isTeacherParty = ctx && user.role === "teacher" && ctx.teacherId === user.id;
  const isParentParty = ctx && user.role === "student" && ctx.requirement.ownerId === user.id;
  // Teesre user ko "Not found" (existence leak nahi)
  if (!ctx || (!isTeacherParty && !isParentParty)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const myRole = isTeacherParty ? "teacher" : "parent";

  const rule = decideRespond(ctx.status, ctx.initiator, myRole, action);
  if (!rule.ok) return NextResponse.json({ error: rule.message }, { status: 409 });

  if (action === "accept" && ctx.requirement.status !== "open") {
    return NextResponse.json({ error: "This requirement is no longer open." }, { status: 409 });
  }

  // Race se bachav: sirf tab update jab abhi bhi pending ho
  const r = await prisma.interest.updateMany({
    where: { id: ctx.id, status: "pending" },
    data: { status: rule.to, respondedAt: new Date() },
  });
  if (r.count !== 1) {
    return NextResponse.json({ error: "This interest was already updated." }, { status: 409 });
  }

  const info = {
    initiator: ctx.initiator,
    teacherId: ctx.teacherId,
    ownerId: ctx.requirement.ownerId,
    label: `${ctx.requirement.className} · ${ctx.requirement.subject.name}`,
    teacherName: ctx.teacher.profile.fullName || "",
  };
  if (rule.to === "accepted") await notifyAccepted(info);
  if (rule.to === "declined") await notifyDeclined(info);

  return NextResponse.json({ ok: true, state: rule.to });
}