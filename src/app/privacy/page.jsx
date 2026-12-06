import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Privacy Policy — MentorsPath",
  description: "How MentorsPath collects, uses, and protects parent, student, and tutor information.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap" style={{ maxWidth: 760 }}>
            <span className="eyebrow">Legal</span>
            <h1 style={{ marginTop: 10, marginBottom: 20, fontSize: "clamp(26px, 4vw, 34px)" }}>Privacy Policy</h1>
            <div className="form-card" style={{ color: "var(--ink-soft)", lineHeight: 1.75, fontSize: 15 }}>
              <p style={{ marginBottom: 14 }}>
                <strong>1. Information We Collect:</strong> When you post a tuition requirement, register as a
                parent/student or tutor, or purchase study materials, we collect only the information necessary to
                deliver the service — such as your name, email address, mobile number, class/subject preferences,
                broad locality (e.g., Rohini Sector), and optional teacher credentials.
              </p>
              <p style={{ marginBottom: 14 }}>
                <strong>2. Protection of Private Contact Details:</strong> Mobile numbers, email addresses, exact
                landmarks/addresses, and teacher verification documents are never published on public directory
                pages. Contact details are shared only through authorized matching or mutual-interest unlocks.
              </p>
              <p style={{ marginBottom: 14 }}>
                <strong>3. Payments:</strong> Any credit or study material payments are processed securely by
                Razorpay. MentorsPath does not store card numbers, UPI PINs, or bank credentials.
              </p>
              <p>
                <strong>4. Data Requests:</strong> To update or delete your account data, contact us via the{" "}
                <a href="/contact" style={{ color: "var(--red)" }}>Contact page</a>.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
