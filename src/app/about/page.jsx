import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "About MentorsPath — Home Tuition Marketplace in Rohini, Delhi",
  description:
    "Learn about MentorsPath — connecting parents and students in Rohini, Delhi with verified home and online tutors.",
  path: "/about",
});

export default function AboutPage() {
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about" },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap" style={{ maxWidth: 800 }}>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a> <span aria-hidden="true">/</span> <span>About Us</span>
            </nav>
            <span className="eyebrow">About Us</span>
            <h1 style={{ marginTop: 10, marginBottom: 22, fontSize: "clamp(26px, 4vw, 36px)" }}>
              About MentorsPath
            </h1>

            <div className="post-card" style={{ marginBottom: 28 }}>
              <div style={{ color: "var(--ink-soft)", lineHeight: 1.75, fontSize: 15.5 }}>
                <p style={{ marginBottom: 16 }}>
                  MentorsPath is a two-sided home tuition discovery and lead generation platform built with a
                  focused starting market in <strong>Rohini, Delhi</strong>, and designed to support live online
                  classes and expansion across Delhi NCR.
                </p>
                <p style={{ marginBottom: 16 }}>
                  Our mission is straightforward: help parents and students find qualified, trustworthy tutors
                  without exposing private phone numbers or home addresses on public classifieds, while giving
                  committed educators a transparent way to discover genuine local tuition opportunities.
                </p>
                <p>
                  Every tutor profile on MentorsPath goes through administrator review before becoming searchable,
                  and verification badges are awarded only after profile and credential checks.
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <a href="/post-tuition-requirement" className="btn btn-primary btn-sm">Post Tuition Requirement</a>
              <a href="/find-tutors" className="btn btn-ghost btn-sm">Browse Tutors</a>
              <a href="/become-a-tutor" className="btn btn-secondary btn-sm">Become a Tutor</a>
              <a href="/contact" className="btn btn-ghost btn-sm">Contact Support</a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav active="home" />
    </>
  );
}
