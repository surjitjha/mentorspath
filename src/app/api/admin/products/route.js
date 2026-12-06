import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminActor } from "@/lib/guards";
import { getSupabaseAdmin } from "@/lib/supabase";
import { writeAuditLog } from "@/lib/audit";
import { getIp } from "@/lib/ratelimit";

const MAX_PDF_BYTES = 20 * 1024 * 1024; // 20 MB

function isPdfBuffer(buf) {
  return buf.length >= 5 && buf.subarray(0, 5).toString("ascii") === "%PDF-";
}

export async function GET(req) {
  const admin = await getAdminActor(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ products });
}

export async function POST(req) {
  const admin = await getAdminActor(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const form = await req.formData();
    const code = String(form.get("code") || "").trim().slice(0, 40);
    const title = String(form.get("title") || "").trim().slice(0, 140);
    const category = String(form.get("category") || "").trim();
    const price = Math.round(parseFloat(String(form.get("price") || "0")) * 100);
    const mrpRaw = form.get("mrp");
    const mrp = mrpRaw ? Math.round(parseFloat(String(mrpRaw)) * 100) : null;
    const featured = form.get("featured") === "on";
    const file = form.get("pdf");

    if (!code || !title || !["assignment", "notes", "course"].includes(category) || !Number.isFinite(price) || price <= 0 || !file || typeof file === "string") {
      return NextResponse.json({ error: "Missing or invalid fields or PDF file" }, { status: 400 });
    }

    if (file.size > MAX_PDF_BYTES) {
      return NextResponse.json({ error: "PDF exceeds 20 MB limit" }, { status: 400 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    if (!isPdfBuffer(bytes)) {
      return NextResponse.json({ error: "Uploaded file is not a valid PDF" }, { status: 400 });
    }

    const safeBase = code.toLowerCase().replace(/[^a-z0-9-]/g, "") || "file";
    const safeName = `${safeBase}-${Date.now()}.pdf`;

    const supabase = getSupabaseAdmin();
    const { error: uploadError } = await supabase.storage
      .from("pdfs")
      .upload(safeName, bytes, { contentType: "application/pdf" });

    if (uploadError) {
      console.error("Supabase upload error:", uploadError);
      return NextResponse.json({ error: "Could not upload PDF to storage" }, { status: 500 });
    }

    const product = await prisma.product.create({
      data: { code, title, category, price, mrp, pdfPath: safeName, featured },
    });

    await writeAuditLog({
      actorId: admin.id,
      action: "product.create",
      targetType: "Product",
      targetId: product.id,
      metadata: { code, price },
      ipAddress: getIp(req),
    });

    return NextResponse.json({ ok: true, product });
  } catch (err) {
    console.error("Admin product create error:", err);
    return NextResponse.json({ error: "Could not create product" }, { status: 500 });
  }
}
