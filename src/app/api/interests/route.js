import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/guards";
import { rateLimit } from "@/lib/ratelimit";
import { decideExpress } from "@/lib/interest-rules";
import { notify, notifyAccepted } from "@/lib/notify";

const schema = z.object({
  requirementId: z.string().min(1).max(40),
  teacherId: z.string().uuid().optional(), // sirf parent ke liye
});

export async function POST(req) {
  const user = await getApiUser("teacher", "student");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = rateLimit(`interest:${user.id}`, { limit: 30, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) return NextResponse.json({ error: "Too many requests. Please try later." }, { status: 429 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const d = parsed.data;

  const requirement = await prisma.requirement.findUnique({
    where: { id: d.requirementId },
    select: {
      id: true,
      ownerId: true,
      status: true,
      className: true,
      subject: { select: { name: true } },
      owner: { select: { status: true } },
    },
  });
  if (!requirement || requirement.status !== "open" || requirement.owner.status !== "active") {
    return NextResponse.json({ error: "This requirement is not available." }, { status: 404 });
  }
  const label = `${requirement.className} · ${requirement.subject.name}`;

  let teacherId;
  let teacherName = "";
  let initiator;

  if (user.role === "teacher") {
    const tp = await prisma.teacherProfile.findUnique({ where: { userId: user.id }, select: { status: true } });
    if (tp?.status !== "approved") {
      return NextResponse.json({ error: "Your profile must be approved first." }, { status: 403 });
    }
    teacherId = user.id;
    teacherName = user.fullName || "";
    initiator = "teacher";
  } else {
    if (requirement.ownerId !== user.id) {
      return NextResponse.json({ error: "This requirement is not available." }, { status: 404 });
    }
    if (!d.teacherId) return NextResponse.json({ error: "Please select a teacher." }, { status: 400 });
    const tp = await prisma.teacherProfile.findFirst({
      where: { userId: d.teacherId, status: "approved", profile: { status: "active" } },
      select: { userId: true, profile: { select: { fullName: true } } },
    });
    if (!tp) return NextResponse.json({ error: "This teacher is not available." }, { status: 404 });
    teacherId = tp.userId;
    teacherName = tp.profile.fullName || "";
    initiator = "parent";
  }

  if (teacherId === requirement.ownerId) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const existing = await prisma.interest.findUnique({
    where: { teacherId_requirementId: { teacherId, requirementId: requirement.id } },
    select: { id: true, status: true, initiator: true },
  });

  const decision = decideExpress(existing, initiator);

  if (decision.type === "error") {
    return NextResponse.json({ error: decision.message }, { status: 409 });
  }
  if (decision.type === "noop") {
    return NextResponse.json({ ok: true, state: decision.state });
  }

  const notifyOther = () =>
    initiator === "teacher"
      ? notify(requirement.ownerId, {
          type: "interest_received",
          title: "A teacher is interested",
          body: `${teacherName || "A verified teacher"} is interested in your ${label} requirement.`,
          link: "/student/connections",
        })
      : notify(teacherId, {
          type: "interest_received",
          title: "A parent is interested",
          body: `A parent wants to connect with you for ${label}.`,
          link: "/teacher/connections",
        });

  if (decision.type === "create") {
    try {
      await prisma.interest.create({
        data: { teacherId, requirementId: requirement.id, initiator, status: "pending" },
      });
    } catch (e) {
      if (e.code === "P2002") return NextResponse.json({ ok: true, state: "pending" }); // double click
      throw e;
    }
    await notifyOther();
    return NextResponse.json({ ok: true, state: "pending" });
  }

  if (decision.type === "reset") {
    const r = await prisma.interest.updateMany({
      where: { id: existing.id, status: "withdrawn" },
      data: { initiator, status: "pending", respondedAt: null },
    });
    if (r.count === 1) await notifyOther();
    return NextResponse.json({ ok: true, state: "pending" });
  }

  // decision.type === "accept": doosri taraf ka pending interest, ab main bhi interested
  const r = await prisma.interest.updateMany({
    where: { id: existing.id, status: "pending" },
    data: { status: "accepted", respondedAt: new Date() },
  });
  if (r.count === 1) {
    await notifyAccepted({
      initiator: existing.initiator,
      teacherId,
      ownerId: requirement.ownerId,
      label,
      teacherName,
    });
  }
  return NextResponse.json({ ok: true, state: "accepted" });
}