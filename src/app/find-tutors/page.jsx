import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import TeacherCard from "@/components/TeacherCard";
import { prisma } from "@/lib/prisma";
import { parseFilters, findTeachers } from "@/lib/discovery";
import { ALL_ROHINI_LOCALITIES, CLASS_OPTIONS } from "@/lib/constants";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ searchParams }) {
  const hasFilters = Object.keys(searchParams || {}).some((k) => Boolean(searchParams[k]));
  return buildMetadata({
    title: "Find Home Tutors in Rohini, Delhi | Verified Tutors — MentorsPath",
    description:
      "Search approved home tutors and online teachers in Rohini, Delhi by subject, class level, Rohini sector, and teaching mode.",
    path: "/find-tutors",
    noindex: hasFilters, // Prevent indexing thin parameterized search URLs
  });
}

export default async function FindTutorsPage({ searchParams }) {
  const filters = parseFilters(searchParams);
  const [{ items: teachers, total, page, totalPages }, subjects] = await Promise.all([
    findTeachers(filters),
    prisma.subject
      .findMany({ where: { status: "approved", kind: "subject" }, orderBy: { name: "asc" }, take: 50, select: { id: true, name: true } })
      .catch(() => []),
  ]);

  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Find Tutors", path: "/find-tutors" },
  ]);

  const pageHref = (p) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(filters)) {
      if (v && k !== "page") sp.set(k, String(v));
    }
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return `/find-tutors${qs ? `?${qs}` : ""}`;
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <Header />
      <main id="main-content">
        <section style={{ paddingBottom: 60 }}>
          <div className="wrap" style={{ maxWidth: 960 }}>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a> <span aria-hidden="true">/</span> <span>Find Tutors</span>
            </nav>

            <div className="sec-head" style={{ marginBottom: 20 }}>
              <span className="eyebrow">Tutor Directory</span>
              <h1 style={{ fontSize: "clamp(26px, 4.2vw, 36px)", marginTop: 8 }}>
                Find Home &amp; Online Tutors
              </h1>
              <p>
                Filter approved tutors by Rohini sector, subject, class, mode, and fee range. Phone numbers stay
                private until mutual interest or admin matching.
              </p>
            </div>

            <form className="form-card" method="GET" action="/find-tutors" style={{ marginBottom: 22 }}>
              <div className="grid-3">
                <div className="field" style={{ margin: 0 }}>
                  <label htmlFor="ft-q">Keyword / Subject</label>
                  <input id="ft-q" name="q" defaultValue={filters.q || ""} placeholder="e.g. Maths, Physics, CBSE" />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label htmlFor="ft-loc">Rohini Sector / Locality</label>
                  <select id="ft-loc" name="locality" defaultValue={filters.locality || ""}>
                    <option value="">All localities</option>
                    {ALL_ROHINI_LOCALITIES.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label htmlFor="ft-cls">Class / Level</label>
                  <select id="ft-cls" name="class" defaultValue={filters.class || ""}>
                    <option value="">Any class</option>
                    {CLASS_OPTIONS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label htmlFor="ft-sub">Subject Filter</label>
                  <select id="ft-sub" name="subject" defaultValue={filters.subject || ""}>
                    <option value="">All subjects</option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label htmlFor="ft-mode">Mode</label>
                  <select id="ft-mode" name="mode" defaultValue={filters.mode || ""}>
                    <option value="">Home or Online</option>
                    <option value="offline">Home Tuition (Offline)</option>
                    <option value="online">Online Tuition</option>
                  </select>
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label htmlFor="ft-rate">Max Fee (₹/hr)</label>
                  <input id="ft-rate" name="rate" inputMode="numeric" defaultValue={filters.rate || ""} placeholder="e.g. 600" />
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
                <button type="submit" className="btn btn-primary btn-sm">Apply Filters</button>
                <a href="/find-tutors" className="btn btn-ghost btn-sm">Clear</a>
                <a href="/post-tuition-requirement" className="btn btn-secondary btn-sm" style={{ marginLeft: "auto" }}>
                  Post Requirement Free
                </a>
              </div>
            </form>

            <p style={{ fontSize: 14, color: "var(--ink-soft)", marginBottom: 14 }}>
              Showing <strong>{teachers.length}</strong> of <strong>{total}</strong> approved tutor{total === 1 ? "" : "s"}.
            </p>

            {teachers.length === 0 ? (
              <div className="form-card">
                <h2 style={{ fontSize: 19, marginBottom: 8 }}>No tutors matched these filters yet</h2>
                <p style={{ fontSize: 14.5, color: "var(--ink-soft)", marginBottom: 14 }}>
                  Post your tuition requirement for free and our team will help match you with incoming and
                  local Rohini educators.
                </p>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <a href="/post-tuition-requirement" className="btn btn-primary btn-sm">Post Tuition Requirement Free</a>
                  <a href="/find-tutors" className="btn btn-ghost btn-sm">Reset Filters</a>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {teachers.map((t) => (
                  <TeacherCard key={t.id} t={t}>
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                      <a href="/student/teachers" className="btn btn-primary btn-sm">
                        Connect / Show Interest
                      </a>
                      <a href="/post-tuition-requirement" className="btn btn-ghost btn-sm">
                        Request Demo / Match
                      </a>
                    </div>
                  </TeacherCard>
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <nav aria-label="Pagination" style={{ display: "flex", gap: 10, marginTop: 22, alignItems: "center" }}>
                {page > 1 && <a href={pageHref(page - 1)} className="btn btn-ghost btn-sm">← Previous</a>}
                <span style={{ fontSize: 13.5, color: "var(--ink-soft)" }}>Page {page} of {totalPages}</span>
                {page < totalPages && <a href={pageHref(page + 1)} className="btn btn-ghost btn-sm">Next →</a>}
              </nav>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav active="tutor" />
    </>
  );
}
