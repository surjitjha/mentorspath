import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { prisma } from "@/lib/prisma";
import { verifyAdminSession } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

const PDF_DIR = path.join(process.cwd(), "storage", "pdfs");

function isAuthed(req) {
  const token = req.cookies.get("mp_admin_session")?.value;
  return token && verifyAdminSession(token);
}

export async function GET(req) {
  if (!isAuthed(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ products });
}

export async function POST(req) {
  if (!isAuthed(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const form = await req.formData();
    const code = form.get("code");
    const title = form.get("title");
    const category = form.get("category");
    const price = Math.round(parseFloat(form.get("price")) * 100);
    const mrpRaw = form.get("mrp");
    const mrp = mrpRaw ? Math.round(parseFloat(mrpRaw) * 100) : null;
    const featured = form.get("featured") === "on";
    const file = form.get("pdf");

    if (!code || !title || !category || !price || !file || typeof file === "string") {
      return NextResponse.json({ error: "Missing required fields or PDF file" }, { status: 400 });
    }

  const safeName = `${code.toLowerCase().replace(/[^a-z0-9-]/g, "")}-${Date.now()}.pdf`;
    const bytes = Buffer.from(await file.arrayBuffer());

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

    return NextResponse.json({ ok: true, product });
  } catch (err) {
    console.error("Admin product create error:", err);
    return NextResponse.json({ error: "Could not create product" }, { status: 500 });
  }
}
