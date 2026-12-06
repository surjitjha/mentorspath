import { prisma } from "@/lib/prisma";

const reqSelect = {
  className: true,
  mode: true,
  city: true,
  locality: true,
  budgetPerHour: true,
  description: true,
  subject: { select: { name: true } },
  language: { select: { name: true } },
};

// Is user ne kin interests ka contact unlock kiya hai (sirf true/false, number nahi)
async function getUnlockedSet(userId, interestIds) {
  if (interestIds.length === 0) return new Set();
  const rows = await prisma.contactUnlock.findMany({
    where: { unlockerId: userId, interestId: { in: interestIds } },
    select: { interestId: true },
  });
  return new Set(rows.map((r) => r.interestId));
}

export async function getTeacherConnections(userId) {
  const rows = await prisma.interest.findMany({
    where: { teacherId: userId },
    orderBy: { updatedAt: "desc" },
    take: 100,
    select: { id: true, initiator: true, status: true, updatedAt: true, requirement: { select: reqSelect } },
  });
  const unlocked = await getUnlockedSet(userId, rows.map((r) => r.id));
  return rows.map((r) => ({
    id: r.id,
    initiator: r.initiator,
    status: r.status,
    unlocked: unlocked.has(r.id),
    updatedAt: r.updatedAt.toISOString(),
    title: `${r.requirement.className} · ${r.requirement.subject.name}`,
    lines: [
      `Language: ${r.requirement.language?.name || "Any"} · Mode: ${r.requirement.mode}`,
      `Location: ${[r.requirement.locality, r.requirement.city].filter(Boolean).join(", ")}`,
      r.requirement.budgetPerHour ? `Budget: ₹${Math.round(r.requirement.budgetPerHour / 100)}/hr` : "Budget open",
    ],
    description: r.requirement.description,
  }));
}

export async function getParentConnections(userId) {
  const rows = await prisma.interest.findMany({
    where: { requirement: { ownerId: userId } },
    orderBy: { updatedAt: "desc" },
    take: 100,
    select: {
      id: true,
      initiator: true,
      status: true,
      updatedAt: true,
      requirement: { select: { className: true, subject: { select: { name: true } } } },
      teacher: {
        select: {
          headline: true,
          city: true,
          locality: true,
          qualification: true,
          profile: { select: { fullName: true } },
        },
      },
    },
  });
  const unlocked = await getUnlockedSet(userId, rows.map((r) => r.id));
  return rows.map((r) => ({
    id: r.id,
    initiator: r.initiator,
    status: r.status,
    unlocked: unlocked.has(r.id),
    updatedAt: r.updatedAt.toISOString(),
    title: `${r.teacher.profile.fullName || "Teacher"} · for ${r.requirement.className} ${r.requirement.subject.name}`,
    lines: [
      r.teacher.headline,
      r.teacher.qualification,
      `Location: ${[r.teacher.locality, r.teacher.city].filter(Boolean).join(", ")}`,
    ].filter(Boolean),
    description: "",
  }));
}

// Interests ko sections mein baantta hai. myRole: "teacher" ya "parent"
export function buildSections(rows, myRole) {
  const incoming = rows.filter((r) => r.status === "pending" && r.initiator !== myRole);
  const sent = rows.filter((r) => r.status === "pending" && r.initiator === myRole);
  const mutual = rows.filter((r) => r.status === "accepted");
  const closed = rows.filter((r) => r.status === "declined" || r.status === "withdrawn");
  return [
    { key: "incoming", title: "Incoming interests", note: "Someone is interested in you. Accept to create a mutual connection.", items: incoming },
    { key: "sent", title: "Sent interests", note: "Waiting for the other side to respond.", items: sent },
    { key: "mutual", title: "Mutual connections", items: mutual },
    { key: "closed", title: "Declined / withdrawn", items: closed },
  ];
}