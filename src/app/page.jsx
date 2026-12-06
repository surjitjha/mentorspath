import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import HeroSearchBox from "@/components/HeroSearchBox";
import ProductCard from "@/components/ProductCard";
import Faq from "@/components/Faq";
import { prisma } from "@/lib/prisma";
import { DEFAULT_FAQS } from "@/lib/faqs";
import { ROHINI_SECTORS } from "@/lib/constants";
import { buildMetadata, faqJsonLd, organizationJsonLd, websiteJsonLd } from "@/lib/seo";

export const revalidate = 60;

export const metadata = buildMetadata({
  title: "MentorsPath — Home Tuition & Verified Tutors in Rohini, Delhi",
  description:
    "Find verified home tutors and online tuition in Rohini, Delhi. Search by Rohini sector, subject, and class, or post your tuition requirement free on MentorsPath.",
  path: "/",
});

const CATEGORIES = [
  { href: "/find-tutors/maths", title: "Mathematics Tuition", desc: "Classes 1–12 (CBSE, ICSE, IB) & Applied Maths" },
  { href: "/find-tutors/science", title: "Science, Physics & Chemistry", desc: "Middle school Science & Class 11–12 PCM/PCB" },
  { href: "/find-tutors/accountancy", title: "Accountancy & Commerce", desc: "Class 11–12 Accountancy, Economics & B.Com" },
  { href: "/find-tutors/english", title: "English & Languages", desc: "Grammar, Literature, Writing & Spoken English" },
];

export default async function HomePage() {
  const orgLd = organizationJsonLd();
  const webLd = websiteJsonLd();
  const faqLd = faqJsonLd(DEFAULT_FAQS);

  let featuredProducts = [];
  try {
    featuredProducts = await prisma.product.findMany({
      where: { active: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 4,
    });
  } catch {
    featuredProducts = [];
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <Header />
      <main id="main-content">
        {/* 1. HERO + SEARCH WIDGET + PRIMARY CTAs */}
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <span className="eyebrow">ROHINI, DELHI · HOME &amp; ONLINE TUITION</span>
              <h1>
                Find trusted <em>home tutors</em> in Rohini, tailored to your child.
              </h1>
              <p className="lede">
                Connect with admin-verified home tutors and live online teachers across Rohini sectors for
                CBSE, ICSE, and college subjects. Post your tuition requirement free or apply as a tutor.
              </p>

              <div className="hero-ctas">
                <a href="/post-tuition-requirement" className="btn btn-primary">
                  Post Tuition Requirement
                </a>
                <a href="/find-tutors" className="btn btn-secondary">
                  Find a Suitable Tutor
                </a>
                <a href="/become-a-tutor" className="btn btn-ghost">
                  Become a Tutor
                </a>
              </div>

              <div className="trust-row">
                <span><Tick />Free requirement posting</span>
                <span><Tick />Manual teacher profile review</span>
                <span><Tick />Private phone &amp; address protection</span>
              </div>
            </div>

            <HeroSearchBox />
          </div>
        </section>

        {/* 2. HOW MENTORSPATH WORKS */}
        <section style={{ background: "var(--card)", borderTop: "1px solid var(--rule)", borderBottom: "1px solid var(--rule)" }}>
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Simple process</span>
              <h2>How MentorsPath works</h2>
              <p>A transparent process designed for Rohini parents, students, and qualified educators.</p>
            </div>

            <div className="grid-3">
              <div className="info-card">
                <span className="mono" style={{ color: "var(--red)", fontWeight: 700 }}>01 · POST OR SEARCH</span>
                <h3>Share your tuition need</h3>
                <p>
                  Enter your Rohini sector, class, board, subject, preferred timings, and budget — or browse
                  listed tutor profiles directly.
                </p>
              </div>
              <div className="info-card">
                <span className="mono" style={{ color: "var(--red)", fontWeight: 700 }}>02 · MATCH &amp; REVIEW</span>
                <h3>Connect with reviewed tutors</h3>
                <p>
                  Qualified tutors apply or get matched by our team. Verification badges are shown only after
                  administrator review.
                </p>
              </div>
              <div className="info-card">
                <span className="mono" style={{ color: "var(--red)", fontWeight: 700 }}>03 · TRIAL &amp; START</span>
                <h3>Schedule a trial &amp; begin</h3>
                <p>
                  Your phone number and home landmark stay private until an authorized match or mutual interest
                  connection is confirmed.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. POPULAR TUITION CATEGORIES */}
        <section>
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Subjects &amp; levels</span>
              <h2>Popular tuition categories</h2>
              <p>Browse tutors across school boards (CBSE, ICSE, IB), college programmes, and foundational skills.</p>
            </div>

            <div className="grid-4">
              {CATEGORIES.map((c) => (
                <a key={c.href} href={c.href} className="info-card">
                  <h3>{c.title}</h3>
                  <p>{c.desc}</p>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: "var(--red)", marginTop: "auto" }}>
                    Explore tutors →
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 4. POPULAR ROHINI LOCALITIES */}
        <section style={{ background: "var(--paper-deep)" }}>
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Hyper-local coverage</span>
              <h2>Home tuition across Rohini localities</h2>
              <p>
                Explore sector-specific home tuition pages for Rohini, Delhi. Built to support additional Delhi NCR
                localities as we expand.
              </p>
            </div>

            <div className="grid-3">
              {ROHINI_SECTORS.map((s) => (
                <a key={s.slug} href={`/locations/rohini/${s.slug}`} className="info-card">
                  <span className="mono" style={{ fontSize: 12, color: "var(--ink-muted)" }}>PIN {s.pincode}</span>
                  <h3>Home Tuition in {s.name}</h3>
                  <p>Post a free enquiry or view matching home &amp; online tutors for {s.label}.</p>
                </a>
              ))}
            </div>

            <div style={{ marginTop: 22, display: "flex", gap: 12, flexWrap: "wrap" }}>
              <a href="/home-tuition-in-rohini" className="btn btn-primary btn-sm">
                Rohini Home Tuition Guide
              </a>
              <a href="/locations/rohini" className="btn btn-ghost btn-sm">
                View All Rohini Sectors
              </a>
            </div>
          </div>
        </section>

        {/* 5. WHY CHOOSE MENTORSPATH */}
        <section>
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Built on trust</span>
              <h2>Why parents and tutors choose MentorsPath</h2>
            </div>
            <div className="grid-3">
              <div className="info-card">
                <h3>Privacy-first contact sharing</h3>
                <p>
                  Mobile numbers and residential landmarks are never displayed publicly on search pages or open
                  listings.
                </p>
              </div>
              <div className="info-card">
                <h3>Honest profile verification</h3>
                <p>
                  Every teacher profile undergoes administrator review before appearing in search results, with
                  verification badges strictly tied to completed checks.
                </p>
              </div>
              <div className="info-card">
                <h3>Two-sided marketplace + support</h3>
                <p>
                  Parents can post requirements free or express interest directly, while tutors can discover local
                  opportunities without middleman clutter.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. STUDY MATERIALS & SOLVED ASSIGNMENTS */}
        <section style={{ background: "var(--paper-deep)" }}>
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Digital Store · IGNOU &amp; Exam Prep</span>
              <h2>Solved assignments &amp; study materials</h2>
              <p>
                Download verified IGNOU solved assignments, handwritten exam notes, and study resources with instant
                Razorpay checkout.
              </p>
            </div>

            {featuredProducts.length > 0 ? (
              <div className="grid-products">
                {featuredProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            ) : (
              <div className="grid-3">
                <a href="/products?cat=assignment" className="info-card">
                  <span className="mono" style={{ fontSize: 12, color: "var(--red)", fontWeight: 700 }}>SOLVED ASSIGNMENTS</span>
                  <h3>IGNOU Solved Assignments</h3>
                  <p>Subject-wise neat solved assignment PDFs with instant download after checkout.</p>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: "var(--red)", marginTop: "auto" }}>
                    Browse assignments →
                  </span>
                </a>
                <a href="/products?cat=notes" className="info-card">
                  <span className="mono" style={{ fontSize: 12, color: "var(--red)", fontWeight: 700 }}>STUDY NOTES</span>
                  <h3>Exam Revision Notes</h3>
                  <p>Concise chapter notes and important question banks prepared by subject educators.</p>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: "var(--red)", marginTop: "auto" }}>
                    View notes →
                  </span>
                </a>
                <a href="/products" className="info-card">
                  <span className="mono" style={{ fontSize: 12, color: "var(--red)", fontWeight: 700 }}>ALL MATERIALS</span>
                  <h3>Visit Study Store</h3>
                  <p>Explore all active PDFs, courses, and downloadable materials in one place.</p>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: "var(--red)", marginTop: "auto" }}>
                    Open store →
                  </span>
                </a>
              </div>
            )}

            <div style={{ marginTop: 22 }}>
              <a href="/products" className="btn btn-primary btn-sm">
                Explore All Study Materials
              </a>
            </div>
          </div>
        </section>

        {/* 7. FAQ */}
        <section id="faq" style={{ background: "var(--card)", borderTop: "1px solid var(--rule)", borderBottom: "1px solid var(--rule)" }}>
          <div className="wrap" style={{ maxWidth: 820 }}>
            <div className="sec-head">
              <span className="eyebrow">Answers</span>
              <h2>Frequently asked questions</h2>
            </div>
            <Faq items={DEFAULT_FAQS} />
          </div>
        </section>

        {/* 7. FINAL LEAD GENERATION CTA */}
        <section>
          <div className="wrap">
            <div className="final-cta">
              <span className="eyebrow" style={{ color: "var(--marigold)" }}>Get started free</span>
              <h2>Need a reliable home tutor in Rohini?</h2>
              <p>
                Submit your class, subject, and preferred Rohini sector in two minutes, or join our verified
                educator network.
              </p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <a href="/post-tuition-requirement" className="btn btn-primary">
                  Post Tuition Requirement
                </a>
                <a href="/become-a-tutor" className="btn btn-ghost" style={{ background: "transparent", color: "#fff", borderColor: "rgba(255,255,255,0.35)" }}>
                  Register as a Tutor
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav active="home" />
    </>
  );
}

function Tick() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}
