import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getRazorpayInstance } from "@/lib/razorpay";
import { rateLimit, getIp } from "@/lib/ratelimit";

const schema = z.object({
  productId: z.string().trim().min(1).max(40),
  email: z.string().trim().toLowerCase().email().max(120),
});

export async function POST(req) {
  const rl = rateLimit(`checkout:${getIp(req)}`, { limit: 10, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }
  const { productId, email } = parsed.data;

  try {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || !product.active) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const razorpay = getRazorpayInstance();
    const razorpayOrder = await razorpay.orders.create({
      amount: product.price, // paise, hamesha DB se
      currency: "INR",
      receipt: `mp_${Date.now()}`,
      notes: { product_id: product.id },
    });

    await prisma.order.create({
      data: {
        productId: product.id,
        email,
        amount: product.price,
        status: "created",
        razorpayOrderId: razorpayOrder.id,
      },
    });

    return NextResponse.json({
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      productTitle: product.title,
    });
  } catch (err) {
    console.error("Checkout error:", err);
    return NextResponse.json({ error: "Could not start checkout. Please try again." }, { status: 500 });
  }
}