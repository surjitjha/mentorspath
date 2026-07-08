import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req) {
  try {
    const { name, phone, studentClass, message } = await req.json();
    if (!name || !phone) {
      return NextResponse.json({ error: "Name and phone are required" }, { status: 400 });
    }
    const lead = await prisma.lead.create({
      data: { name, phone, studentClass: studentClass || "", message: message || "" },
    });
    return NextResponse.json({ ok: true, id: lead.id });
  } catch (err) {
    console.error("Lead error:", err);
    return NextResponse.json({ error: "Could not submit. Please try again." }, { status: 500 });
  }
}
