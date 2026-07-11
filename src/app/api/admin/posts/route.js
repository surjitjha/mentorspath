import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminSession } from "@/lib/auth";

function isAuthed(req) {
  const token = req.cookies.get("mp_admin_session")?.value;
  return token && verifyAdminSession(token);
}

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function GET(req) {
  if (!isAuthed(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const posts = await prisma.post.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ posts });
}

export async function POST(req) {
  if (!isAuthed(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { title, excerpt, content, published } = body;

    if (!title || !content) {
      return NextResponse.json({ error: "Title and content are required" }, { status: 400 });
    }

    let baseSlug = slugify(title);
    let slug = baseSlug;
    let counter = 2;
    // Keep trying until we find a slug that isn't already taken
    while (await prisma.post.findUnique({ where: { slug } })) {
      slug = baseSlug + "-" + counter;
      counter++;
    }

    const post = await prisma.post.create({
      data: {
        slug,
        title,
        excerpt: excerpt || "",
        content,
        published: published !== false,
      },
    });

    return NextResponse.json({ ok: true, post });
  } catch (err) {
    console.error("Admin post create error:", err);
    return NextResponse.json({ error: "Could not create post" }, { status: 500 });
  }
}

export async function DELETE(req) {
  if (!isAuthed(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing post id" }, { status: 400 });

    await prisma.post.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Admin post delete error:", err);
    return NextResponse.json({ error: "Could not delete post" }, { status: 500 });
  }
}
export async function PUT(req) {
  if (!isAuthed(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { id, title, excerpt, content, published } = body;

    if (!id || !title || !content) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const post = await prisma.post.update({
      where: { id },
      data: {
        title,
        excerpt: excerpt || "",
        content,
        published: published !== false,
      },
    });

    return NextResponse.json({ ok: true, post });
  } catch (err) {
    console.error("Admin post update error:", err);
    return NextResponse.json({ error: "Could not update post" }, { status: 500 });
  }
}