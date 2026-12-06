import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { signDownloadToken } from "@/lib/auth";
import { getRazorpayInstance } from "@/lib/razorpay";
import { verifyCheckoutSignature } from "@/lib/razorpay-sig";
import { rateLimitAsync, getIp } from "@/lib/ratelimit";

const schema = z.object({
  razorpay_order_id: z.string().min(5).max(60),
  razorpay_payment_id: z.string().min(5).max(60),
  razorpay_signature: z.string().min(10).max(200),
});

export async function POST(req) {
  const rl = await rateLimitAsync(`verify:${getIp(req)}`, { limit: 20, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
    );
  }

  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "Missing payment details" }, { status: 400 });
    }
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;

    if (!verifyCheckoutSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature, process.env.RAZORPAY_KEY_SECRET)) {
      console.warn("Signature mismatch for order", razorpay_order_id);
      return NextResponse.json({ ok: false, error: "Signature mismatch" }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { razorpayOrderId: razorpay_order_id },
    });
    if (!order) {
      return NextResponse.json({ ok: false, error: "Order not found" }, { status: 404 });
    }

    if (order.status !== "paid") {
      // Confirm payment status & amount directly with Razorpay API before fulfilling
      const razorpay = getRazorpayInstance();
      let payment = await razorpay.payments.fetch(razorpay_payment_id);
      if (payment.order_id !== order.razorpayOrderId || payment.amount !== order.amount || payment.currency !== "INR") {
        console.error("Verify: payment mismatch", { orderId: order.id, razorpay_payment_id });
        return NextResponse.json({ ok: false, error: "Payment details do not match." }, { status: 400 });
      }
      if (payment.status === "authorized") {
        payment = await razorpay.payments.capture(razorpay_payment_id, order.amount, "INR");
      }
      if (payment.status !== "captured") {
        return NextResponse.json({ ok: false, error: "Payment not captured yet." }, { status: 402 });
      }

      await prisma.order.updateMany({
        where: { id: order.id, status: { not: "paid" } },
        data: { status: "paid", razorpayPaymentId: razorpay_payment_id },
      });
    }

    const token = signDownloadToken(order.id);
    return NextResponse.json({ ok: true, orderId: order.id, token });
  } catch (err) {
    console.error("Verify error:", err);
    return NextResponse.json({ ok: false, error: "Could not verify payment" }, { status: 500 });
  }
}
