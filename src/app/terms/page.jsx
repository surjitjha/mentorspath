import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Terms & Conditions — MentorsPath",
  description: "Terms of use for parents, students, and tutors on the MentorsPath home tuition marketplace.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <>
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap" style={{ maxWidth: 760 }}>
            <span className="eyebrow">Legal</span>
            <h1 style={{ marginTop: 10, marginBottom: 20, fontSize: "clamp(26px, 4vw, 34px)" }}>
              Terms &amp; Conditions
            </h1>
            <div className="form-card" style={{ color: "var(--ink-soft)", lineHeight: 1.75, fontSize: 15 }}>
              <p style={{ marginBottom: 14 }}>
                <strong>1. Marketplace Role:</strong> MentorsPath connects students and parents with independent
                home and online tutors. Tutors are independent educators, not employees of MentorsPath.
              </p>
              <p style={{ marginBottom: 14 }}>
                <strong>2. Accurate Information &amp; Verification:</strong> Users must provide truthful details.
                Teachers must not upload forged documents or publish contact details in public profile fields.
                MentorsPath may suspend accounts that violate platform guidelines.
              </p>
              <p style={{ marginBottom: 14 }}>
                <strong>3. Respecting Privacy:</strong> Contact numbers unlocked or assigned through MentorsPath
                must be used strictly for the relevant tuition enquiry and never shared with third parties or used
                for spam.
              </p>
              <p style={{ marginBottom: 14 }}>
                <strong>4. Digital Study Materials:</strong> Reference assignments and notes available under Study
                Materials are for personal study only and may not be resold or redistributed. MentorsPath is not
                affiliated with IGNOU, CBSE, ICSE, or IB.
              </p>
              <p>
                Continued use of MentorsPath constitutes acceptance of these terms and our{" "}
                <a href="/privacy" style={{ color: "var(--red)" }}>Privacy Policy</a>.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
