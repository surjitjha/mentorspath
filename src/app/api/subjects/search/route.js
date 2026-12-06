import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { rateLimit, getIp } from "@/lib/ratelimit";

const schema = z.object({
  q: z.string().trim().max(40).default(""),
  kind: z.enum(["subject", "language", "all"]).default("all"),
});

export async function GET(req) {
  const rl = rateLimit(`subsearch:${getIp(req)}`, { limit: 120, windowMs: 60 * 1000 });
  if (!rl.ok) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const parsed = schema.safeParse({
    q: searchParams.get("q") ?? "",
    kind: searchParams.get("kind") ?? "all",
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid search" }, { status: 400 });
  }
  const { q, kind } = parsed.data;

  const where = {
    status: "approved",
    ...(kind !== "all" ? { kind } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { category: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const rows = await prisma.subject.findMany({
    where,
    orderBy: { name: "asc" },
    take: 40,
    select: { id: true, name: true, category: true, kind: true },
  });

  // Jo naam search text se shuru ho wo upar
  const lq = q.toLowerCase();
  rows.sort(
    (a, b) =>
      (b.name.toLowerCase().startsWith(lq) ? 1 : 0) - (a.name.toLowerCase().startsWith(lq) ? 1 : 0)
  );

  return NextResponse.json({ subjects: rows.slice(0, 15) });
}