import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "How It Works — MentorsPath Home Tuition Marketplace",
  description:
    "Learn how parents find verified home tutors in Rohini and how teachers receive tuition opportunities on MentorsPath.",
  path: "/how-it-works",
});

export default function HowItWorksPage() {
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "How It Works", path: "/how-it-works" },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap" style={{ maxWidth: 920 }}>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a> <span aria-hidden="true">/</span> <span>How It Works</span>
            </nav>
            <span className="eyebrow">Step-by-step</span>
            <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", margin: "10px 0 22px" }}>
              How MentorsPath Works
            </h1>

            <div className="grid-2" style={{ gap: 24 }}>
              <div className="form-card">
                <h2 style={{ fontSize: 21, marginBottom: 12 }}>For Parents &amp; Students</h2>
                <div className="steps">
                  <div className="step">
                    <span className="num">01</span>
                    <div><h3>Post your requirement free</h3><p>Specify class, subject, board, Rohini sector, timings, and budget on <a href="/post-tuition-requirement" style={{ color: "var(--red)" }}>Post Requirement</a> or in your dashboard.</p></div>
                  </div>
                  <div className="step">
                    <span className="num">02</span>
                    <div><h3>Explore verified tutors</h3><p>Filter tutors on <a href="/find-tutors" style={{ color: "var(--red)" }}>Find Tutors</a> by locality, mode, and fee range.</p></div>
                  </div>
                  <div className="step">
                    <span className="num">03</span>
                    <div><h3>Connect safely</h3><p>Phone numbers and residential landmarks stay private until an authorized match or mutual interest unlock.</p></div>
                  </div>
                </div>
              </div>

              <div className="form-card">
                <h2 style={{ fontSize: 21, marginBottom: 12 }}>For Home &amp; Online Tutors</h2>
                <div className="steps">
                  <div className="step">
                    <span className="num">01</span>
                    <div><h3>Register &amp; complete profile</h3><p>Sign up on <a href="/become-a-tutor" style={{ color: "var(--red)" }}>Become a Tutor</a> and list subjects, classes, fees, and Rohini sectors.</p></div>
                  </div>
                  <div className="step">
                    <span className="num">02</span>
                    <div><h3>Admin profile verification</h3><p>Our team reviews your profile and credentials before marking it Active/Verified.</p></div>
                  </div>
                  <div className="step">
                    <span className="num">03</span>
                    <div><h3>Apply &amp; receive leads</h3><p>Express interest in open student requirements or receive admin-assigned tuition opportunities.</p></div>
                  </div>
                </div>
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
