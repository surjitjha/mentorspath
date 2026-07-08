import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getRazorpayInstance } from "@/lib/razorpay";

export async function POST(req) {
  try {
    const { productId, email } = await req.json();
    if (!productId || !email) {
      return NextResponse.json({ error: "Missing productId or email" }, { status: 400 });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || !product.active) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const razorpay = getRazorpayInstance();
    const razorpayOrder = await razorpay.orders.create({
      amount: product.price, // in paise
      currency: "INR",
      receipt: `mp_${Date.now()}`,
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
