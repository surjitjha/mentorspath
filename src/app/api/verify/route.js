import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { signDownloadToken } from "@/lib/auth";
import { rateLimit, getIp } from "@/lib/ratelimit";

function signatureOk(orderId, paymentId, signature) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) throw new Error("RAZORPAY_KEY_SECRET not set");
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(String(signature), "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(req) {
  const rl = rateLimit(`verify:${getIp(req)}`, { limit: 20, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
    );
  }

  try {
    const body = await req.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body || {};

    if (
      typeof razorpay_order_id !== "string" ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string"
    ) {
      return NextResponse.json({ ok: false, error: "Missing payment details" }, { status: 400 });
    }

    // Signature galat ho to order ka status BADLO MAT (sirf reject karo)
    if (!signatureOk(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      console.warn("Signature mismatch for order", razorpay_order_id);
      return NextResponse.json({ ok: false, error: "Signature mismatch" }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { razorpayOrderId: razorpay_order_id },
    });
    if (!order) {
      return NextResponse.json({ ok: false, error: "Order not found" }, { status: 404 });
    }

    // Idempotent: dobara verify aaye to bhi theek
    if (order.status !== "paid") {
      await prisma.order.update({
        where: { id: order.id },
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