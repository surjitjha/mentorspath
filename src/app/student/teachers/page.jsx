import { requireRole } from "@/lib/guards";
import { prisma } from "@/lib/prisma";
import { parseFilters, findTeachers } from "@/lib/discovery";
import { buildMetadata } from "@/lib/seo";
import Header from "@/components/Header";
import DiscoveryFilters from "@/components/DiscoveryFilters";
import TeacherCard from "@/components/TeacherCard";
import { ParentInterestAction } from "@/components/InterestActions";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({
  title: "Find Verified Tutors — MentorsPath",
  description: "Search and connect with verified home tutors.",
  path: "/student/teachers",
  noindex: true,
});

export default async function FindTeachersPage({ searchParams }) {
  const user = await requireRole("student");
  const filters = parseFilters(searchParams);

  const pick = { id: true, name: true, category: true };
  const [{ items: teachers, total, page, totalPages }, subject, lang, openReqs] = await Promise.all([
    findTeachers(filters),
    filters.subject ? prisma.subject.findFirst({ where: { id: filters.subject, status: "approved" }, select: pick }) : null,
    filters.lang ? prisma.subject.findFirst({ where: { id: filters.lang, status: "approved", kind: "language" }, select: pick }) : null,
    prisma.requirement.findMany({
      where: { ownerId: user.id, status: "open" },
      orderBy: { createdAt: "desc" },
      select: { id: true, className: true, subject: { select: { name: true } } },
    }),
  ]);

  const requirements = openReqs.map((r) => ({ id: r.id, label: `${r.className} · ${r.subject.name}` }));

  const interestRows = teachers.length
    ? await prisma.interest.findMany({
        where: { teacherId: { in: teachers.map((t) => t.id) }, requirement: { ownerId: user.id } },
        select: {
          id: true,
          teacherId: true,
          requirementId: true,
          status: true,
          initiator: true,
          requirement: { select: { className: true, subject: { select: { name: true } } } },
        },
      })
    : [];

  return (
    <>
      <Header />
      <main id="main-content" className="wrap" style={{ padding: "24px 20px 60px", maxWidth: 820 }}>
        <a href="/student" style={{ fontSize: 13.5, color: "var(--red)" }}>← Back to dashboard</a>
        <h1 style={{ fontSize: 24, margin: "10px 0 14px" }}>Find a teacher</h1>

        <DiscoveryFilters variant="teachers" initial={filters} initialSubject={subject} initialLang={lang} />

        <p style={{ color: "var(--ink-soft)", fontSize: 13.5, marginBottom: 12 }}>
          Showing {teachers.length} of {total} approved teacher{total === 1 ? "" : "s"}. Contact details stay private
          until mutual interest and unlock. Showing interest is free.
        </p>

        {teachers.length === 0 ? (
          <div className="form-card">
            <p style={{ fontSize: 14, color: "var(--ink-soft)" }}>
              No teachers match these filters yet. Try clearing a filter or post your requirement so matching tutors
              can reach out.
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {teachers.map((t) => (
              <TeacherCard key={t.id} t={t}>
                <ParentInterestAction
                  teacherId={t.id}
                  requirements={requirements}
                  interests={interestRows
                    .filter((i) => i.teacherId === t.id)
                    .map((i) => ({
                      id: i.id,
                      requirementId: i.requirementId,
                      status: i.status,
                      initiator: i.initiator,
                      label: `${i.requirement.className} · ${i.requirement.subject.name}`,
                    }))}
                />
              </TeacherCard>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div style={{ display: "flex", gap: 10, marginTop: 18, alignItems: "center" }}>
            {page > 1 && <a href={`/student/teachers?page=${page - 1}`} className="btn btn-ghost btn-sm">← Previous</a>}
            <span style={{ fontSize: 13.5, color: "var(--ink-soft)" }}>Page {page} of {totalPages}</span>
            {page < totalPages && <a href={`/student/teachers?page=${page + 1}`} className="btn btn-ghost btn-sm">Next →</a>}
          </div>
        )}
      </main>
    </>
  );
}
