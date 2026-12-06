import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { fulfillPurchase } from "@/lib/credits";

function validSignature(rawBody, signature, secret) {
  if (!signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(req) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature");
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!secret) {
    console.error("RAZORPAY_WEBHOOK_SECRET not set");
    return NextResponse.json({ ok: false, error: "Webhook not configured" }, { status: 500 });
  }

  if (!validSignature(rawBody, signature, secret)) {
    return NextResponse.json({ ok: false, error: "Invalid signature" }, { status: 400 });
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ ok: false, error: "Bad payload" }, { status: 400 });
  }

  if (payload.event !== "payment.captured") {
    return NextResponse.json({ ok: true, ignored: payload.event });
  }

  const entity = payload?.payload?.payment?.entity;
  if (!entity?.order_id) {
    return NextResponse.json({ ok: false, error: "Missing payment data" }, { status: 400 });
  }

  // 1) Credit purchase? (backup: user ne payment ke baad tab band kar diya ho to bhi credits mil jayein)
  const creditPurchase = await prisma.creditPurchase.findUnique({ where: { razorpayOrderId: entity.order_id } });
  if (creditPurchase) {
    if (entity.amount !== creditPurchase.amountPaise || entity.currency !== "INR") {
      console.error("Webhook credit amount mismatch", { id: creditPurchase.id });
      return NextResponse.json({ ok: false, error: "Amount mismatch" }, { status: 400 });
    }
    const r = await fulfillPurchase(entity.order_id, entity.id);
    if (!r.ok) return NextResponse.json({ ok: false }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  // 2) Store ka order (PDF notes)
  const order = await prisma.order.findUnique({
    where: { razorpayOrderId: entity.order_id },
  });
  if (!order) {
    return NextResponse.json({ ok: true, note: "Unknown order" });
  }

  // Amount aur currency match karna zaroori hai
  if (entity.amount !== order.amount || entity.currency !== "INR") {
    console.error("Webhook amount mismatch", { orderId: order.id, got: entity.amount, want: order.amount });
    return NextResponse.json({ ok: false, error: "Amount mismatch" }, { status: 400 });
  }

  const eventId = req.headers.get("x-razorpay-event-id") || `${entity.id}:${payload.event}`;

  try {
    await prisma.$transaction([
      prisma.webhookEvent.create({ data: { eventId, type: payload.event } }),
      prisma.order.updateMany({
        where: { razorpayOrderId: entity.order_id, status: { not: "paid" } },
        data: { status: "paid", razorpayPaymentId: entity.id },
      }),
    ]);
  } catch (err) {
    if (err.code === "P2002") {
      return NextResponse.json({ ok: true, duplicate: true }); // replay ignore
    }
    console.error("Webhook error:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}