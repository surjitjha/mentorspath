import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/guards";
import { getRazorpayInstance } from "@/lib/razorpay";
import { rateLimit } from "@/lib/ratelimit";
import { verifyCheckoutSignature } from "@/lib/razorpay-sig";
import { fulfillPurchase, getBalance } from "@/lib/credits";

const schema = z.object({
  razorpay_order_id: z.string().min(5).max(60),
  razorpay_payment_id: z.string().min(5).max(60),
  razorpay_signature: z.string().min(10).max(200),
});

export async function POST(req) {
  const user = await getApiUser("student", "teacher");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = rateLimit(`creditverify:${user.id}`, { limit: 20, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid payment details" }, { status: 400 });
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = parsed.data;

  // 1) Signature: sirf Razorpay hi sahi signature bana sakta hai
  if (!verifyCheckoutSignature(orderId, paymentId, signature, process.env.RAZORPAY_KEY_SECRET)) {
    console.warn("Credit verify: bad signature for", orderId);
    return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });
  }

  // 2) Ye order isi user ka hona chahiye
  const purchase = await prisma.creditPurchase.findUnique({ where: { razorpayOrderId: orderId } });
  if (!purchase || purchase.userId !== user.id) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  if (purchase.status === "paid") {
    const balance = await getBalance(user.id, purchase.creditType);
    return NextResponse.json({ ok: true, already: true, credits: purchase.credits, balance });
  }

  // 3) Razorpay se payment ki asli state confirm karo (amount, order, captured)
  try {
    const razorpay = getRazorpayInstance();
    let payment = await razorpay.payments.fetch(paymentId);

    if (payment.order_id !== purchase.razorpayOrderId || payment.amount !== purchase.amountPaise || payment.currency !== "INR") {
      console.error("Credit verify: payment mismatch", { orderId, paymentId });
      return NextResponse.json({ error: "Payment details do not match." }, { status: 400 });
    }
    if (payment.status === "authorized") {
      payment = await razorpay.payments.capture(paymentId, purchase.amountPaise, "INR");
    }
    if (payment.status !== "captured") {
      return NextResponse.json({ error: "Payment is not completed yet. Please check again in a minute." }, { status: 402 });
    }
  } catch (err) {
    console.error("Credit verify: razorpay check failed", err);
    return NextResponse.json(
      { error: "We could not confirm the payment right now. If money was deducted, credits will be added shortly." },
      { status: 502 }
    );
  }

  // 4) Credits jodo (idempotent)
  const result = await fulfillPurchase(orderId, paymentId);
  if (!result.ok) {
    return NextResponse.json(
      { error: "Payment received but credits could not be added yet. Please contact support with your payment ID." },
      { status: 500 }
    );
  }

  const balance = await getBalance(user.id, purchase.creditType);
  return NextResponse.json({ ok: true, credits: purchase.credits, balance });
}