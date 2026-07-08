import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { signDownloadToken } from "@/lib/auth";

export async function POST(req) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ ok: false, error: "Missing payment details" }, { status: 400 });
    }

    // This is the step that actually proves the payment is genuine —
    // never trust the browser's "success" callback alone.
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      await prisma.order.updateMany({
        where: { razorpayOrderId: razorpay_order_id },
        data: { status: "failed" },
      });
      return NextResponse.json({ ok: false, error: "Signature mismatch" }, { status: 400 });
    }

    const order = await prisma.order.update({
      where: { razorpayOrderId: razorpay_order_id },
      data: { status: "paid", razorpayPaymentId: razorpay_payment_id },
    });

    const token = signDownloadToken(order.id);
    return NextResponse.json({ ok: true, orderId: order.id, token });
  } catch (err) {
    console.error("Verify error:", err);
    return NextResponse.json({ ok: false, error: "Could not verify payment" }, { status: 500 });
  }
}
