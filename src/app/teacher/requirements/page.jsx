import { requireRole } from "@/lib/guards";
import { prisma } from "@/lib/prisma";
import { parseFilters, findRequirements } from "@/lib/discovery";
import { buildMetadata } from "@/lib/seo";
import Header from "@/components/Header";
import DiscoveryFilters from "@/components/DiscoveryFilters";
import RequirementCard from "@/components/RequirementCard";
import SaveOpportunityButton from "@/components/SaveOpportunityButton";
import { TeacherInterestAction } from "@/components/InterestActions";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({
  title: "Tuition Opportunities — MentorsPath",
  description: "Browse matching student tuition requirements.",
  path: "/teacher/requirements",
  noindex: true,
});

export default async function BrowseRequirementsPage({ searchParams }) {
  const user = await requireRole("teacher");
  const savedOnly = searchParams?.saved === "1";

  const tp = await prisma.teacherProfile.findUnique({ where: { userId: user.id }, select: { status: true } });
  if (tp?.status !== "approved") {
    return (
      <>
        <Header />
        <main id="main-content" className="wrap" style={{ padding: "24px 20px 60px", maxWidth: 760 }}>
          <a href="/teacher" style={{ fontSize: 13.5, color: "var(--red)" }}>← Back to dashboard</a>
          <div className="form-card" style={{ marginTop: 14 }}>
            <h1 style={{ fontSize: 22, marginBottom: 8 }}>Verification pending</h1>
            <p style={{ fontSize: 14.5, color: "var(--ink-soft)" }}>
              You can browse and apply for student tuition opportunities once an administrator approves your profile.
            </p>
          </div>
        </main>
      </>
    );
  }

  const filters = parseFilters(searchParams);
  const pick = { id: true, name: true, category: true };
  const [{ items: rawItems, total, page, totalPages }, subject, lang, savedRows] = await Promise.all([
    findRequirements(filters),
    filters.subject ? prisma.subject.findFirst({ where: { id: filters.subject, status: "approved" }, select: pick }) : null,
    filters.lang ? prisma.subject.findFirst({ where: { id: filters.lang, status: "approved", kind: "language" }, select: pick }) : null,
    prisma.savedOpportunity.findMany({ where: { teacherId: user.id }, select: { requirementId: true } }),
  ]);

  const savedSet = new Set(savedRows.map((s) => s.requirementId));
  const items = savedOnly ? rawItems.filter((r) => savedSet.has(r.id)) : rawItems;

  const interestRows = items.length
    ? await prisma.interest.findMany({
        where: { teacherId: user.id, requirementId: { in: items.map((r) => r.id) } },
        select: { id: true, requirementId: true, status: true, initiator: true },
      })
    : [];
  const interestOf = new Map(interestRows.map((i) => [i.requirementId, i]));

  return (
    <>
      <Header />
      <main id="main-content" className="wrap" style={{ padding: "24px 20px 60px", maxWidth: 820 }}>
        <a href="/teacher" style={{ fontSize: 13.5, color: "var(--red)" }}>← Back to dashboard</a>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, margin: "10px 0 14px", flexWrap: "wrap" }}>
          <h1 style={{ fontSize: 24 }}>Tuition opportunities</h1>
          <div style={{ display: "flex", gap: 8 }}>
            <a href="/teacher/requirements" className={`btn btn-sm ${!savedOnly ? "btn-primary" : "btn-ghost"}`}>All Open</a>
            <a href="/teacher/requirements?saved=1" className={`btn btn-sm ${savedOnly ? "btn-primary" : "btn-ghost"}`}>
              Saved ({savedSet.size})
            </a>
          </div>
        </div>

        <DiscoveryFilters variant="requirements" initial={filters} initialSubject={subject} initialLang={lang} />

        <p style={{ color: "var(--ink-soft)", fontSize: 13.5, marginBottom: 12 }}>
          Showing {items.length} of {savedOnly ? items.length : total} open requirement{total === 1 ? "" : "s"}. Parent
          contact details stay private until mutual interest and unlock.
        </p>

        {items.length === 0 ? (
          <div className="form-card">
            <p style={{ fontSize: 14, color: "var(--ink-soft)" }}>
              {savedOnly ? "No saved tuition opportunities yet." : "No requirements match these filters yet."}
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {items.map((r) => {
              const i = interestOf.get(r.id);
              return (
                <RequirementCard key={r.id} r={r}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                    <TeacherInterestAction
                      requirementId={r.id}
                      interest={i ? { id: i.id, status: i.status, initiator: i.initiator } : null}
                    />
                    <SaveOpportunityButton requirementId={r.id} initialSaved={savedSet.has(r.id)} />
                  </div>
                </RequirementCard>
              );
            })}
          </div>
        )}

        {!savedOnly && totalPages > 1 && (
          <div style={{ display: "flex", gap: 10, marginTop: 18, alignItems: "center" }}>
            {page > 1 && <a href={`/teacher/requirements?page=${page - 1}`} className="btn btn-ghost btn-sm">← Previous</a>}
            <span style={{ fontSize: 13.5, color: "var(--ink-soft)" }}>Page {page} of {totalPages}</span>
            {page < totalPages && <a href={`/teacher/requirements?page=${page + 1}`} className="btn btn-ghost btn-sm">Next →</a>}
          </div>
        )}
      </main>
    </>
  );
}
