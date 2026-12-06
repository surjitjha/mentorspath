import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import { ROHINI_SECTORS } from "@/lib/constants";
import { SUBJECT_PAGES } from "@/lib/seo-pages";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Home Tuition Locations in Rohini, Delhi | MentorsPath",
  description:
    "Explore sector-wise home tuition in Rohini, Delhi (Sector 7, 15, 16, 24, 25, 31 and nearby areas) for Classes 1–12 and college subjects.",
  path: "/locations/rohini",
});

export default function RohiniLocationsPage() {
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Rohini Locations", path: "/locations/rohini" },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap" style={{ maxWidth: 980 }}>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a> <span aria-hidden="true">/</span> <span>Rohini Locations</span>
            </nav>

            <div className="sec-head">
              <span className="eyebrow">Localities · Delhi</span>
              <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", marginTop: 8 }}>
                Home Tuition Across Rohini, Delhi
              </h1>
              <p>
                Select your Rohini sector to explore subject options, view verified tutors serving your area, or
                post a free home tuition requirement.
              </p>
            </div>

            <div className="grid-3" style={{ marginBottom: 32 }}>
              {ROHINI_SECTORS.map((s) => (
                <a key={s.slug} href={`/locations/rohini/${s.slug}`} className="info-card">
                  <span className="mono" style={{ fontSize: 12, color: "var(--ink-muted)" }}>PIN {s.pincode}</span>
                  <h2>{s.name}</h2>
                  <p>Home &amp; online tutors serving {s.label} across CBSE, ICSE, and college levels.</p>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: "var(--red)", marginTop: "auto" }}>
                    Explore {s.name} →
                  </span>
                </a>
              ))}
            </div>

            <div className="form-card">
              <h2 style={{ fontSize: 21, marginBottom: 8 }}>Looking for another Rohini sector or Delhi NCR area?</h2>
              <p style={{ color: "var(--ink-soft)", fontSize: 14.5, marginBottom: 14 }}>
                We also support Sector 3, 5, 6, 8, 9, 11, 13, 14, 17, 18, 22, Prashant Vihar, Pitampura, and live
                online tuition across India.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <a href="/post-tuition-requirement" className="btn btn-primary btn-sm">Post Tuition Requirement</a>
                {Object.values(SUBJECT_PAGES).slice(0, 3).map((sub) => (
                  <a key={sub.slug} href={`/find-tutors/${sub.slug}`} className="btn btn-ghost btn-sm">
                    {sub.name} Tutors
                  </a>
                ))}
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
