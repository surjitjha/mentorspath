import { NextResponse } from "next/server";
import crypto from "crypto";
import { signAdminSession } from "@/lib/auth";
import { rateLimit, getIp } from "@/lib/ratelimit";
import { setUiAuthCookie } from "@/lib/ui-auth";

function safeEqual(a, b) {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function POST(req) {
  const ip = getIp(req);

  const perIp = rateLimit(`admin-login:ip:${ip}`, { limit: 5, windowMs: 10 * 60 * 1000 });
  const global = rateLimit("admin-login:global", { limit: 40, windowMs: 10 * 60 * 1000 });
  if (!perIp.ok || !global.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(perIp.retryAfter || global.retryAfter || 600) } }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || expected.length < 12) {
    console.error("ADMIN_PASSWORD missing or shorter than 12 chars");
    return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });
  }

  const password = typeof body?.password === "string" ? body.password : "";
  if (!password || !safeEqual(password, expected)) {
    await sleep(500); // brute-force ko slow karta hai
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }

  const token = signAdminSession();
  const res = NextResponse.json({ ok: true });
  res.cookies.set("mp_admin_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 60 * 60 * 12,
    path: "/",
  });
  setUiAuthCookie(res, "admin");
  return res;
}