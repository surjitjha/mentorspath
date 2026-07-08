import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { prisma } from "@/lib/prisma";
import { verifyDownloadToken } from "@/lib/auth";

const PDF_DIR = path.join(process.cwd(), "storage", "pdfs");

export async function GET(req, { params }) {
  const orderId = verifyDownloadToken(params.token);
  if (!orderId) {
    return NextResponse.json({ error: "This download link has expired. Go back to your order confirmation to get a fresh link." }, { status: 401 });
  }

  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { product: true } });
  if (!order || order.status !== "paid") {
    return NextResponse.json({ error: "Payment not confirmed for this order." }, { status: 403 });
  }

  const filePath = path.join(PDF_DIR, order.product.pdfPath);
  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "File missing on server. Contact support." }, { status: 404 });
  }

  const fileBuffer = fs.readFileSync(filePath);
  return new NextResponse(fileBuffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${order.product.code}.pdf"`,
    },
  });
}
