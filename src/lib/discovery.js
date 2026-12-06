import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { CLASS_OPTIONS } from "@/lib/constants";

const filterSchema = z.object({
  class: z.enum(CLASS_OPTIONS).optional(),
  subject: z.string().max(60).optional(),
  lang: z.string().max(40).optional(),
  mode: z.enum(["online", "offline"]).optional(),
  city: z.string().max(60).optional(),
  locality: z.string().max(80).optional(),
  q: z.string().max(80).optional(),
  rate: z.coerce.number().int().min(1).max(20000).optional(),
  page: z.coerce.number().int().min(1).max(100).default(1),
});

const first = (v) => (Array.isArray(v) ? v[0] : v);

function resolveAvatarUrl(raw) {
  const path = String(raw || "").trim();
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  const base = String(process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim().replace(/\/+$/, "");
  if (!base) return "";
  return `${base}/storage/v1/object/public/teacher-avatars/${path.replace(/^\/+/, "")}`;
}

export function parseFilters(searchParams = {}) {
  const raw = {};
  for (const k of ["class", "subject", "lang", "mode", "city", "locality", "q", "rate", "page"]) {
    const v = first(searchParams[k]);
    if (typeof v === "string" && v.trim()) raw[k] = v.trim();
  }
  const parsed = filterSchema.safeParse(raw);
  return parsed.success ? parsed.data : { page: 1 };
}

// Public & parent tutor discovery. NEVER selects phone, email, or private documents.
export async function findTeachers(f, { pageSize = 18 } = {}) {
  const page = f.page || 1;
  const ratePaise = f.rate ? f.rate * 100 : null;
  const subjectCond = {};
  if (f.subject) subjectCond.subjectId = f.subject;
  if (ratePaise) subjectCond.hourlyRate = { gt: 0, lte: ratePaise };

  const and = [];
  if (f.locality) {
    and.push({
      OR: [
        { locality: { contains: f.locality, mode: "insensitive" } },
        { preferredLocations: { has: f.locality } },
      ],
    });
  }
  if (f.q) {
    and.push({
      OR: [
        { headline: { contains: f.q, mode: "insensitive" } },
        { bio: { contains: f.q, mode: "insensitive" } },
        { qualification: { contains: f.q, mode: "insensitive" } },
        { locality: { contains: f.q, mode: "insensitive" } },
        { subjects: { some: { subject: { name: { contains: f.q, mode: "insensitive" } } } } },
      ],
    });
  }

  const where = {
    status: "approved",
    isVisible: true,
    profile: { status: "active", deletedAt: null },
    ...(f.class ? { classes: { has: f.class } } : {}),
    ...(f.mode ? { mode: { in: [f.mode, "both"] } } : {}),
    ...(f.city ? { city: { contains: f.city, mode: "insensitive" } } : {}),
    ...(f.lang ? { mediums: { some: { subjectId: f.lang } } } : {}),
    ...(Object.keys(subjectCond).length ? { subjects: { some: subjectCond } } : {}),
    ...(and.length ? { AND: and } : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.teacherProfile.findMany({
      where,
      orderBy: [{ verificationStatus: "desc" }, { updatedAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        userId: true,
        headline: true,
        bio: true,
        yearsExp: true,
        qualification: true,
        classes: true,
        mode: true,
        city: true,
        locality: true,
        preferredLocations: true,
        availability: true,
        photoUrl: true,
        verificationStatus: true,
        profile: { select: { fullName: true } },
        subjects: {
          where: { subject: { status: "approved" } },
          select: { hourlyRate: true, subject: { select: { id: true, name: true } } },
        },
        mediums: { select: { subject: { select: { name: true } } } },
      },
    }),
    prisma.teacherProfile.count({ where }),
  ]);

  return {
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    items: rows.map((t) => ({
      id: t.userId,
      name: t.profile.fullName,
      headline: t.headline,
      bio: t.bio,
      yearsExp: t.yearsExp,
      qualification: t.qualification,
      classes: t.classes,
      mode: t.mode,
      city: t.city,
      locality: t.locality,
      preferredLocations: t.preferredLocations || [],
      availability: t.availability,
      photoUrl: t.photoUrl || "",
      avatarUrl: resolveAvatarUrl(t.photoUrl),
      verified: t.verificationStatus === "verified",
      subjects: t.subjects.map((s) => ({
        id: s.subject.id,
        name: s.subject.name,
        rate: Math.round(s.hourlyRate / 100),
      })),
      mediums: t.mediums.map((m) => m.subject.name),
    })),
  };
}

// For approved teachers: open requirements. Owner phone, email, and landmark are NEVER selected.
export async function findRequirements(f, { pageSize = 20 } = {}) {
  const page = f.page || 1;
  const minPaise = f.rate ? f.rate * 100 : null;
  const and = [];
  if (f.lang) and.push({ OR: [{ languageId: f.lang }, { languageId: null }] });
  if (minPaise) and.push({ OR: [{ budgetPerHour: null }, { budgetPerHour: { gte: minPaise } }] });
  if (f.locality) and.push({ locality: { contains: f.locality, mode: "insensitive" } });

  const where = {
    status: "open",
    owner: { status: "active", deletedAt: null },
    ...(f.class ? { className: f.class } : {}),
    ...(f.subject ? { subjectId: f.subject } : {}),
    ...(f.mode ? { mode: { in: [f.mode, "both"] } } : {}),
    ...(f.city ? { city: { contains: f.city, mode: "insensitive" } } : {}),
    ...(and.length ? { AND: and } : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.requirement.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        className: true,
        board: true,
        tuitionType: true,
        mode: true,
        city: true,
        locality: true,
        preferredDays: true,
        preferredTiming: true,
        budgetPerHour: true,
        description: true,
        createdAt: true,
        subject: { select: { name: true } },
        language: { select: { name: true } },
      },
    }),
    prisma.requirement.count({ where }),
  ]);

  return {
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    items: rows.map((r) => ({
      id: r.id,
      className: r.className,
      board: r.board || "CBSE",
      tuitionType: r.tuitionType || "home",
      subjectName: r.subject.name,
      languageName: r.language?.name || "",
      mode: r.mode,
      city: r.city,
      locality: r.locality,
      preferredDays: r.preferredDays || "",
      preferredTiming: r.preferredTiming || "",
      budgetRupees: r.budgetPerHour ? Math.round(r.budgetPerHour / 100) : null,
      description: r.description,
      postedAt: r.createdAt.toISOString(),
    })),
  };
}
