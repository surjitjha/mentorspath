import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

// Configure this exact URL in Razorpay Dashboard → Settings → Webhooks:
//   https://yourdomain.com/api/webhook
// Subscribe to the "payment.captured" event and set RAZORPAY_WEBHOOK_SECRET
// in your .env to the secret you choose there.
export async function POST(req) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature");
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!secret) {
    // Webhook not configured yet — safe to ignore during local dev.
    return NextResponse.json({ ok: true, note: "Webhook secret not configured" });
  }

  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  if (expected !== signature) {
    return NextResponse.json({ ok: false, error: "Invalid signature" }, { status: 400 });
  }

  const payload = JSON.parse(rawBody);
  if (payload.event === "payment.captured") {
    const orderId = payload.payload.payment.entity.order_id;
    await prisma.order.updateMany({
      where: { razorpayOrderId: orderId, status: { not: "paid" } },
      data: { status: "paid", razorpayPaymentId: payload.payload.payment.entity.id },
    });
  }

  return NextResponse.json({ ok: true });
}
