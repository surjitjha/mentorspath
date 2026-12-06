import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminActor } from "@/lib/guards";
import { writeAuditLog } from "@/lib/audit";
import { getIp } from "@/lib/ratelimit";

const createSchema = z.object({
  title: z.string().trim().min(3).max(180),
  excerpt: z.string().trim().max(400).optional().default(""),
  content: z.string().trim().min(20).max(50000),
  published: z.boolean().optional(),
});

const updateSchema = createSchema.extend({
  id: z.string().trim().min(1).max(40),
});

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/(^-|-$)/g, "") || "post";
}

export async function GET(req) {
  const admin = await getAdminActor(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const posts = await prisma.post.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ posts });
}

export async function POST(req) {
  const admin = await getAdminActor(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Title (min 3 chars) and content (min 20 chars) are required" }, { status: 400 });
  }

  const { title, excerpt, content, published } = parsed.data;

  try {
    const baseSlug = slugify(title);
    let slug = baseSlug;
    let counter = 2;
    while (await prisma.post.findUnique({ where: { slug }, select: { id: true } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    const post = await prisma.post.create({
      data: {
        slug,
        title,
        excerpt,
        content,
        published: published !== false,
      },
    });

    await writeAuditLog({
      actorId: admin.id,
      action: "post.create",
      targetType: "Post",
      targetId: post.id,
      metadata: { slug },
      ipAddress: getIp(req),
    });

    return NextResponse.json({ ok: true, post });
  } catch (err) {
    console.error("Admin post create error:", err);
    return NextResponse.json({ error: "Could not create post" }, { status: 500 });
  }
}

export async function DELETE(req) {
  const admin = await getAdminActor(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing post id" }, { status: 400 });

    const existing = await prisma.post.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    await prisma.post.delete({ where: { id } });
    await writeAuditLog({
      actorId: admin.id,
      action: "post.delete",
      targetType: "Post",
      targetId: id,
      ipAddress: getIp(req),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Admin post delete error:", err);
    return NextResponse.json({ error: "Could not delete post" }, { status: 500 });
  }
}

export async function PUT(req) {
  const admin = await getAdminActor(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Missing or invalid fields" }, { status: 400 });
  }

  const { id, title, excerpt, content, published } = parsed.data;

  try {
    const existing = await prisma.post.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    const post = await prisma.post.update({
      where: { id },
      data: {
        title,
        excerpt,
        content,
        published: published !== false,
      },
    });

    await writeAuditLog({
      actorId: admin.id,
      action: "post.update",
      targetType: "Post",
      targetId: id,
      ipAddress: getIp(req),
    });

    return NextResponse.json({ ok: true, post });
  } catch (err) {
    console.error("Admin post update error:", err);
    return NextResponse.json({ error: "Could not update post" }, { status: 500 });
  }
}
