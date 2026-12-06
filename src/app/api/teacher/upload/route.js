import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiUser } from "@/lib/guards";
import { getSupabaseAdmin } from "@/lib/supabase";
import { rateLimitAsync } from "@/lib/ratelimit";

const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_CERT_BYTES = 5 * 1024 * 1024; // 5 MB

function detectType(buf) {
  if (buf.length >= 4 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: "png", mime: "image/png" };
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", mime: "image/webp" };
  }
  if (buf.length >= 5 && buf.subarray(0, 5).toString("ascii") === "%PDF-") {
    return { ext: "pdf", mime: "application/pdf" };
  }
  return null;
}

export async function POST(req) {
  const user = await getApiUser("teacher");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = await rateLimitAsync(`tupload:${user.id}`, { limit: 15, windowMs: 30 * 60 * 1000 });
  if (!rl.ok) return NextResponse.json({ error: "Too many uploads. Try later." }, { status: 429 });

  const existing = await prisma.teacherProfile.findUnique({
    where: { userId: user.id },
    select: { status: true, certificatePaths: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Please save your profile draft before uploading files." }, { status: 400 });
  }
  if (existing.status === "suspended") {
    return NextResponse.json({ error: "Account suspended." }, { status: 403 });
  }

  let form;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload payload" }, { status: 400 });
  }

  const kind = String(form.get("kind") || "");
  const file = form.get("file");
  if (!["photo", "certificate"].includes(kind) || !file || typeof file === "string") {
    return NextResponse.json({ error: "Missing file or invalid kind" }, { status: 400 });
  }

  const maxBytes = kind === "photo" ? MAX_PHOTO_BYTES : MAX_CERT_BYTES;
  if (file.size <= 0 || file.size > maxBytes) {
    return NextResponse.json(
      { error: `File must be under ${kind === "photo" ? "2 MB" : "5 MB"}.` },
      { status: 400 }
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const detected = detectType(bytes);
  if (!detected) {
    return NextResponse.json({ error: "Unsupported file content." }, { status: 400 });
  }
  if (kind === "photo" && detected.ext === "pdf") {
    return NextResponse.json({ error: "Profile photo must be JPG, PNG, or WEBP." }, { status: 400 });
  }

  const bucket = kind === "photo" ? "teacher-avatars" : "teacher-docs";
  const path = `${user.id}/${kind}-${Date.now()}.${detected.ext}`;

  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.storage
      .from(bucket)
      .upload(path, bytes, { contentType: detected.mime, upsert: true });

    if (error) {
      console.error("Storage upload error:", error);
      return NextResponse.json(
        { error: `Storage bucket "${bucket}" is not configured or rejected the upload.` },
        { status: 500 }
      );
    }

    if (kind === "photo") {
      await prisma.teacherProfile.update({
        where: { userId: user.id },
        data: { photoUrl: path },
      });
    } else {
      const nextPaths = [...(existing.certificatePaths || []), path].slice(-5);
      await prisma.teacherProfile.update({
        where: { userId: user.id },
        data: { certificatePaths: nextPaths },
      });
    }

    return NextResponse.json({ ok: true, path, kind });
  } catch (err) {
    console.error("Upload handler failed:", err);
    return NextResponse.json({ error: "File upload is temporarily unavailable." }, { status: 500 });
  }
}
