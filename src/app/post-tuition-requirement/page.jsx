import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import LeadRequirementForm from "@/components/LeadRequirementForm";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Post a Tuition Requirement Free | Home Tutors in Rohini — MentorsPath",
  description:
    "Submit your home or online tuition requirement in Rohini, Delhi for free. Specify class, subject, board, Rohini sector, and preferred timings.",
  path: "/post-tuition-requirement",
});

export default function PostTuitionRequirementPage() {
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Post Tuition Requirement", path: "/post-tuition-requirement" },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap" style={{ maxWidth: 960 }}>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a> <span aria-hidden="true">/</span> <span>Post Tuition Requirement</span>
            </nav>

            <div className="grid-2" style={{ alignItems: "start", gap: 32 }}>
              <div>
                <span className="eyebrow">Free Parent &amp; Student Enquiry</span>
                <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", margin: "10px 0 14px" }}>
                  Post Your Tuition Requirement
                </h1>
                <p style={{ color: "var(--ink-soft)", fontSize: 15.5, lineHeight: 1.7, marginBottom: 20 }}>
                  Tell us your class, subject, Rohini sector, and schedule. You receive an instant Lead Reference ID,
                  and your mobile number and landmark remain completely private.
                </p>

                <div className="info-card" style={{ marginBottom: 14 }}>
                  <h3>What happens next?</h3>
                  <p>1. Your enquiry is saved with a unique Lead ID.</p>
                  <p>2. Our coordinator reviews suitable verified teachers in your Rohini sector or online.</p>
                  <p>3. You can also <a href="/signup?role=parent" style={{ color: "var(--red)", fontWeight: 600 }}>create a free Parent account</a> to browse and shortlist tutors directly.</p>
                </div>
              </div>

              <LeadRequirementForm />
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav active="home" />
    </>
  );
}
