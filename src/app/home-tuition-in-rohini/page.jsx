import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import LeadRequirementForm from "@/components/LeadRequirementForm";
import Faq from "@/components/Faq";
import { ROHINI_SECTORS } from "@/lib/constants";
import { SUBJECT_PAGES } from "@/lib/seo-pages";
import { buildMetadata, breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Home Tuition in Rohini, Delhi | Verified Home Tutors — MentorsPath",
  description:
    "Find home tuition in Rohini, Delhi across Sector 7, 15, 16, 24, 25, and 31 for CBSE, ICSE, Maths, Science, and Accountancy. Post your requirement free.",
  path: "/home-tuition-in-rohini",
});

const ROHINI_FAQS = [
  {
    q: "Which sectors of Rohini does MentorsPath cover for home tuition?",
    a: "Parents can request home tutors across all Rohini sectors including Sector 3, 5, 6, 7, 8, 9, 11, 13, 14, 15, 16, 17, 18, 22, 24, 25, 31, Prashant Vihar, and Pitampura.",
  },
  {
    q: "Can I choose between home visits and live online tuition?",
    a: "Yes. While posting your requirement, you can select Home Tuition (offline), Online Tuition, or Open to Both.",
  },
  {
    q: "How quickly are tutors matched in Rohini?",
    a: "Once you submit your class, subject, and preferred timings, our team reviews your enquiry and coordinates with verified tutors available in your sector.",
  },
];

export default function HomeTuitionRohiniPage() {
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Home Tuition in Rohini", path: "/home-tuition-in-rohini" },
  ]);
  const svc = serviceJsonLd({
    name: "Home Tuition in Rohini, Delhi",
    description: "Two-sided home tuition discovery and verified tutor matching in Rohini, Delhi.",
    path: "/home-tuition-in-rohini",
  });
  const faqLd = faqJsonLd(ROHINI_FAQS);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(svc) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap" style={{ maxWidth: 1080 }}>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a> <span aria-hidden="true">/</span> <span>Home Tuition in Rohini</span>
            </nav>

            <div className="grid-2" style={{ alignItems: "start", gap: 32 }}>
              <div>
                <span className="eyebrow">Rohini, North West Delhi</span>
                <h1 style={{ fontSize: "clamp(28px, 4.2vw, 40px)", margin: "10px 0 16px" }}>
                  Home Tuition in Rohini, Delhi
                </h1>
                <p style={{ color: "var(--ink-soft)", fontSize: 16, lineHeight: 1.7, marginBottom: 18 }}>
                  Finding a dependable, subject-qualified home tutor in Rohini shouldn&apos;t mean sharing your
                  phone number on dozens of public classifieds. MentorsPath lets parents and students submit a
                  structured tuition requirement free and connect with verified tutors near their sector.
                </p>

                <h2 style={{ fontSize: 22, marginBottom: 12 }}>Popular Rohini Sectors</h2>
                <div className="grid-2" style={{ marginBottom: 24 }}>
                  {ROHINI_SECTORS.map((s) => (
                    <a key={s.slug} href={`/locations/rohini/${s.slug}`} className="info-card">
                      <h3>{s.name}</h3>
                      <p>PIN {s.pincode} · Home &amp; Online Tutors</p>
                    </a>
                  ))}
                </div>

                <h2 style={{ fontSize: 22, marginBottom: 12 }}>Browse by Subject</h2>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
                  {Object.values(SUBJECT_PAGES).map((sub) => (
                    <a key={sub.slug} href={`/find-tutors/${sub.slug}`} className="btn btn-ghost btn-sm">
                      {sub.name} in Rohini
                    </a>
                  ))}
                </div>

                <h2 style={{ fontSize: 22, marginBottom: 10 }}>FAQs about Rohini Home Tuition</h2>
                <Faq items={ROHINI_FAQS} />
              </div>

              <div>
                <h2 style={{ fontSize: 22, marginBottom: 12 }}>Post Your Rohini Tuition Requirement</h2>
                <LeadRequirementForm defaultLocality="Rohini Sector 15" />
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
