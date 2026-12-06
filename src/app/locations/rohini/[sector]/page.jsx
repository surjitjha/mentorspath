import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import TeacherCard from "@/components/TeacherCard";
import LeadRequirementForm from "@/components/LeadRequirementForm";
import { findTeachers } from "@/lib/discovery";
import { ROHINI_SECTOR_PAGES, SUBJECT_PAGES } from "@/lib/seo-pages";
import { buildMetadata, breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";

export const revalidate = 300;

export function generateStaticParams() {
  return Object.keys(ROHINI_SECTOR_PAGES).map((sector) => ({ sector }));
}

export function generateMetadata({ params }) {
  const cfg = ROHINI_SECTOR_PAGES[params.sector];
  if (!cfg) return buildMetadata({ title: "Not Found", description: "", path: "/locations/rohini", noindex: true });
  return buildMetadata({
    title: cfg.title,
    description: cfg.description,
    path: `/locations/rohini/${cfg.slug}`,
  });
}

export default async function RohiniSectorPage({ params }) {
  const cfg = ROHINI_SECTOR_PAGES[params.sector];
  if (!cfg) notFound();

  let teachers = [];
  try {
    const res = await findTeachers({ locality: cfg.sectorName, page: 1 }, { pageSize: 8 });
    teachers = res.items;
  } catch {
    teachers = [];
  }

  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Rohini", path: "/locations/rohini" },
    { name: cfg.sectorName, path: `/locations/rohini/${cfg.slug}` },
  ]);
  const svc = serviceJsonLd({
    name: `Home Tuition in ${cfg.sectorName}`,
    description: cfg.description,
    area: `${cfg.sectorName}, Delhi ${cfg.pincode}`,
    path: `/locations/rohini/${cfg.slug}`,
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(svc) }} />
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap" style={{ maxWidth: 1080 }}>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a> <span aria-hidden="true">/</span>
              <a href="/locations/rohini">Rohini</a> <span aria-hidden="true">/</span>
              <span>{cfg.sectorName}</span>
            </nav>

            <div className="grid-2" style={{ alignItems: "start", gap: 32 }}>
              <div>
                <span className="eyebrow">{cfg.sectorName} · PIN {cfg.pincode}</span>
                <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", margin: "10px 0 14px" }}>
                  Home Tuition in {cfg.sectorName}, Delhi
                </h1>
                <p style={{ color: "var(--ink-soft)", fontSize: 15.5, lineHeight: 1.7, marginBottom: 16 }}>
                  {cfg.intro}
                </p>

                <div className="form-card" style={{ marginBottom: 22 }}>
                  <h2 style={{ fontSize: 18, marginBottom: 8 }}>Coverage &amp; Subjects in {cfg.sectorName}</h2>
                  <p style={{ fontSize: 14, color: "var(--ink-soft)", marginBottom: 10 }}>
                    <strong>Serving areas around:</strong> {cfg.landmarks}.
                  </p>
                  <p style={{ fontSize: 14, color: "var(--ink-soft)" }}>
                    Available for Classes 1–12 (CBSE, ICSE, IB), Mathematics, Science, Physics, Chemistry,
                    Accountancy, Economics, English, and live online 1-on-1 classes.
                  </p>
                </div>

                <h2 style={{ fontSize: 20, marginBottom: 12 }}>
                  Tutors Listing {cfg.sectorName} ({teachers.length})
                </h2>
                {teachers.length === 0 ? (
                  <div className="form-card" style={{ marginBottom: 22 }}>
                    <p style={{ fontSize: 14.5, color: "var(--ink-soft)" }}>
                      Submit your requirement on this page and our team will match you with verified home and
                      online tutors covering {cfg.sectorName}.
                    </p>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 22 }}>
                    {teachers.map((t) => (
                      <TeacherCard key={t.id} t={t}>
                        <a href="/student/teachers" className="btn btn-primary btn-sm">Connect via Dashboard</a>
                      </TeacherCard>
                    ))}
                  </div>
                )}

                <h2 style={{ fontSize: 18, marginBottom: 10 }}>Subjects &amp; Nearby Rohini Sectors</h2>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                  {Object.values(SUBJECT_PAGES).slice(0, 4).map((sub) => (
                    <a key={sub.slug} href={`/find-tutors/${sub.slug}`} className="btn btn-ghost btn-sm">
                      {sub.name} Tutors
                    </a>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {cfg.nearby.map((slug) => {
                    const n = ROHINI_SECTOR_PAGES[slug];
                    return n ? (
                      <a key={slug} href={`/locations/rohini/${slug}`} className="btn btn-ghost btn-sm">
                        {n.sectorName}
                      </a>
                    ) : null;
                  })}
                </div>
              </div>

              <div>
                <h2 style={{ fontSize: 21, marginBottom: 12 }}>Post a Tuition Requirement in {cfg.sectorName}</h2>
                <LeadRequirementForm defaultLocality={cfg.sectorName} />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav active="rohini" />
    </>
  );
}
