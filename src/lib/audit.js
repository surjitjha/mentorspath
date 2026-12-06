import { prisma } from "@/lib/prisma";

export async function writeAuditLog({
  actorId,
  actorRole = "admin",
  action,
  targetType,
  targetId,
  metadata = null,
  ipAddress = "",
}) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: String(actorId || "system"),
        actorRole: String(actorRole || "admin"),
        action: String(action),
        targetType: String(targetType),
        targetId: String(targetId),
        metadata: metadata ?? undefined,
        ipAddress: String(ipAddress || "").slice(0, 64),
      },
    });
  } catch (err) {
    console.error("AuditLog write failed:", err);
  }
}
