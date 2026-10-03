import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyDownloadToken } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET(req, { params }) {
  const orderId = verifyDownloadToken(params.token);
  if (!orderId) {
    return NextResponse.json(
      { error: "This download link has expired. Go back to your order confirmation to get a fresh link." },
      { status: 401 }
    );
  }

  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { product: true } });
  if (!order || order.status !== "paid") {
    return NextResponse.json({ error: "Payment not confirmed for this order." }, { status: 403 });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.storage
      .from("pdfs")
      .createSignedUrl(order.product.pdfPath, 60); // link valid for 60 seconds

    if (error || !data) {
      console.error("Supabase signed URL error:", error);
      return NextResponse.json({ error: "File missing on server. Contact support." }, { status: 404 });
    }

    return NextResponse.redirect(data.signedUrl);
  } catch (err) {
    console.error("Download error:", err);
    return NextResponse.json({ error: "Could not generate download link." }, { status: 500 });
  }
}