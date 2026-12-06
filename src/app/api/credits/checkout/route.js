import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/guards";
import { getRazorpayInstance } from "@/lib/razorpay";
import { rateLimit } from "@/lib/ratelimit";
import { creditTypeForRole, creditLabel } from "@/lib/credits";

const schema = z.object({ packageCode: z.string().trim().min(1).max(40) });

export async function POST(req) {
  const user = await getApiUser("student", "teacher");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = rateLimit(`creditcheckout:${user.id}`, { limit: 10, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) return NextResponse.json({ error: "Too many attempts. Please try later." }, { status: 429 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  // Price aur credits hamesha database se (client par bharosa nahi)
  const pkg = await prisma.creditPackage.findFirst({ where: { code: parsed.data.packageCode, active: true } });
  if (!pkg || pkg.creditType !== creditTypeForRole(user.role)) {
    return NextResponse.json({ error: "This package is not available." }, { status: 404 });
  }

  try {
    const razorpay = getRazorpayInstance();
    const order = await razorpay.orders.create({
      amount: pkg.pricePaise,
      currency: "INR",
      receipt: `cr_${Date.now()}`,
      notes: { package: pkg.code, user_id: user.id },
    });

    await prisma.creditPurchase.create({
      data: {
        userId: user.id,
        packageId: pkg.id,
        creditType: pkg.creditType,
        credits: pkg.credits,
        amountPaise: pkg.pricePaise,
        razorpayOrderId: order.id,
      },
    });

    return NextResponse.json({
      razorpayOrderId: order.id,
      amount: order.amount,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      description: `${pkg.credits} ${creditLabel(pkg.creditType)}`,
    });
  } catch (err) {
    console.error("Credit checkout error:", err);
    return NextResponse.json({ error: "Could not start payment. Please try again." }, { status: 500 });
  }
}