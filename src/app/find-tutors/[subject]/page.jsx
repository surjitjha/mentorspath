import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import TeacherCard from "@/components/TeacherCard";
import LeadRequirementForm from "@/components/LeadRequirementForm";
import { findTeachers } from "@/lib/discovery";
import { SUBJECT_PAGES } from "@/lib/seo-pages";
import { buildMetadata, breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";

export const revalidate = 300;

export function generateStaticParams() {
  return Object.keys(SUBJECT_PAGES).map((subject) => ({ subject }));
}

export function generateMetadata({ params }) {
  const cfg = SUBJECT_PAGES[params.subject];
  if (!cfg) return buildMetadata({ title: "Not Found", description: "", path: "/find-tutors", noindex: true });
  return buildMetadata({
    title: cfg.title,
    description: cfg.description,
    path: `/find-tutors/${cfg.slug}`,
  });
}

export default async function SubjectTutorsPage({ params }) {
  const cfg = SUBJECT_PAGES[params.subject];
  if (!cfg) notFound();

  let teachers = [];
  try {
    const res = await findTeachers({ q: cfg.searchTerm, page: 1 }, { pageSize: 10 });
    teachers = res.items;
  } catch {
    teachers = [];
  }

  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Find Tutors", path: "/find-tutors" },
    { name: cfg.name, path: `/find-tutors/${cfg.slug}` },
  ]);
  const svc = serviceJsonLd({
    name: `${cfg.name} Home Tuition in Rohini, Delhi`,
    description: cfg.description,
    path: `/find-tutors/${cfg.slug}`,
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(svc) }} />
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap" style={{ maxWidth: 1020 }}>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a> <span aria-hidden="true">/</span>
              <a href="/find-tutors">Find Tutors</a> <span aria-hidden="true">/</span>
              <span>{cfg.name}</span>
            </nav>

            <div className="sec-head">
              <span className="eyebrow">{cfg.name} Tuition · Rohini &amp; Online</span>
              <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", marginTop: 8 }}>{cfg.headline}</h1>
              <p>{cfg.intro}</p>
            </div>

            <div className="grid-2" style={{ alignItems: "start", gap: 28 }}>
              <div>
                <h2 style={{ fontSize: 21, marginBottom: 12 }}>Key {cfg.name} areas covered</h2>
                <div className="form-card" style={{ marginBottom: 20 }}>
                  <ul style={{ paddingLeft: 18, lineHeight: 1.8, color: "var(--ink-soft)", fontSize: 14.5 }}>
                    {cfg.topics.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>

                <h2 style={{ fontSize: 21, marginBottom: 12 }}>
                  Available {cfg.name} Tutors ({teachers.length})
                </h2>
                {teachers.length === 0 ? (
                  <div className="form-card">
                    <p style={{ fontSize: 14.5, color: "var(--ink-soft)" }}>
                      Approved {cfg.name} tutors matching this category will appear here as profiles are verified.
                      Submit your requirement on the right to get matched promptly.
                    </p>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {teachers.map((t) => (
                      <TeacherCard key={t.id} t={t}>
                        <a href="/student/teachers" className="btn btn-primary btn-sm">Connect via Dashboard</a>
                      </TeacherCard>
                    ))}
                  </div>
                )}

                <div style={{ marginTop: 20, display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {Object.values(SUBJECT_PAGES)
                    .filter((s) => s.slug !== cfg.slug)
                    .map((s) => (
                      <a key={s.slug} href={`/find-tutors/${s.slug}`} className="btn btn-ghost btn-sm">
                        {s.name} Tutors
                      </a>
                    ))}
                </div>
              </div>

              <div>
                <h2 style={{ fontSize: 21, marginBottom: 12 }}>Request a {cfg.name} Tutor</h2>
                <LeadRequirementForm defaultSubject={cfg.name} compact />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav active="tutor" />
    </>
  );
}
