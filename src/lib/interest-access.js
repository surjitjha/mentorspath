import { prisma } from "@/lib/prisma";

// Kya ye user is interest ka hissa hai? Haan to doosri taraf (target) ka id bhi deta hai.
export async function getInterestForUser(user, id) {
  const ctx = await prisma.interest.findUnique({
    where: { id },
    select: {
      id: true,
      status: true,
      teacherId: true,
      requirement: { select: { ownerId: true } },
    },
  });
  if (!ctx) return null;

  const isTeacher = user.role === "teacher" && ctx.teacherId === user.id;
  const isParent = user.role === "student" && ctx.requirement.ownerId === user.id;
  if (!isTeacher && !isParent) return null; // teesra user: "not found"

  return { ctx, targetId: isTeacher ? ctx.requirement.ownerId : ctx.teacherId };
}