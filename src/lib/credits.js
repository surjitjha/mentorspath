import { prisma } from "@/lib/prisma";
import { notify } from "@/lib/notify";

// Parent credits parent (student account) kharidta hai, teacher credits teacher
export function creditTypeForRole(role) {
  return role === "teacher" ? "TEACHER" : "PARENT";
}

export function creditLabel(creditType) {
  return creditType === "TEACHER" ? "Teacher Contact Credits" : "Parent Contact Credits";
}

export async function getBalance(userId, creditType) {
  const w = await prisma.creditWallet.findUnique({
    where: { userId_creditType: { userId, creditType } },
    select: { balance: true },
  });
  return w?.balance ?? 0;
}

// Payment verify hone ke baad credits jodta hai. Idempotent: dobara chalane par dobara credit nahi judta.
export async function fulfillPurchase(razorpayOrderId, paymentId) {
  let result;
  try {
    result = await prisma.$transaction(async (tx) => {
      const purchase = await tx.creditPurchase.findUnique({ where: { razorpayOrderId } });
      if (!purchase) return { ok: false, reason: "not_found" };
      if (purchase.status === "paid") return { ok: true, already: true, purchase };

      // Sirf ek request is guard ko jeet sakti hai
      const upd = await tx.creditPurchase.updateMany({
        where: { id: purchase.id, status: "created" },
        data: { status: "paid", paidAt: new Date(), razorpayPaymentId: paymentId },
      });
      if (upd.count !== 1) return { ok: true, already: true, purchase };

      const wallet = await tx.creditWallet.upsert({
        where: { userId_creditType: { userId: purchase.userId, creditType: purchase.creditType } },
        update: { balance: { increment: purchase.credits } },
        create: { userId: purchase.userId, creditType: purchase.creditType, balance: purchase.credits },
      });

      await tx.creditTransaction.create({
        data: {
          walletId: wallet.id,
          userId: purchase.userId,
          creditType: purchase.creditType,
          kind: "PURCHASE",
          delta: purchase.credits,
          balanceAfter: wallet.balance,
          purchaseId: purchase.id,
          note: `Purchased ${purchase.credits} ${creditLabel(purchase.creditType)}`,
        },
      });

      return { ok: true, already: false, purchase, balance: wallet.balance };
    });
  } catch (e) {
    console.error("fulfillPurchase failed:", e);
    return { ok: false, reason: "error" };
  }

  if (result.ok && !result.already) {
    await notify(result.purchase.userId, {
      type: "credits_added",
      title: "Credits added",
      body: `${result.purchase.credits} ${creditLabel(result.purchase.creditType)} were added to your wallet.`,
      link: "/credits",
    });
  }
  return result;
}

// Contact unlock: sirf 1 credit, sirf ek baar. Double click / refresh / retry par dobara charge nahi.
// Poora kaam ek transaction mein: credit ghatao (balance >= 1 ho tabhi), unlock record, ledger entry.
export async function unlockContact({ interestId, unlockerId, targetId, creditType }) {
  try {
    return await prisma.$transaction(async (tx) => {
      const existing = await tx.contactUnlock.findUnique({
        where: { unlockerId_interestId: { unlockerId, interestId } },
        select: { id: true },
      });
      if (existing) return { ok: true, already: true };

      // Guarded decrement: balance 1 se kam ho to kuch nahi badlega, negative kabhi nahi
      const dec = await tx.creditWallet.updateMany({
        where: { userId: unlockerId, creditType, balance: { gte: 1 } },
        data: { balance: { decrement: 1 } },
      });
      if (dec.count !== 1) return { ok: false, insufficient: true };

      const unlock = await tx.contactUnlock.create({
        data: { interestId, unlockerId, targetId, creditType, credits: 1 },
      });

      const wallet = await tx.creditWallet.findUnique({
        where: { userId_creditType: { userId: unlockerId, creditType } },
      });

      await tx.creditTransaction.create({
        data: {
          walletId: wallet.id,
          userId: unlockerId,
          creditType,
          kind: "UNLOCK",
          delta: -1,
          balanceAfter: wallet.balance,
          unlockId: unlock.id,
          note: "Unlocked a contact",
        },
      });

      return { ok: true, already: false, balance: wallet.balance };
    });
  } catch (e) {
    // Dusri request ne pehle hi unlock kar diya: ye transaction rollback ho gaya, charge nahi hua
    if (e.code === "P2002") return { ok: true, already: true };
    console.error("unlockContact failed:", e);
    return { ok: false, error: true };
  }
}