import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata = { title: "Terms & Conditions — MentorsPath" };

export default function TermsPage() {
  return (
    <>
      <Header />
      <main>
        <section>
          <div className="wrap" style={{ maxWidth: 720 }}>
            <span className="eyebrow">Legal</span>
            <h2 style={{ marginTop: 10, marginBottom: 20 }}>Terms &amp; Conditions</h2>
            <div style={{ color: "var(--ink-soft)", lineHeight: 1.7, fontSize: 15 }}>
              <p style={{ marginBottom: 16 }}>
                By using MentorsPath, you agree to use solved assignments and
                notes purchased here strictly as reference material for your
                own study and submission. Redistribution or resale of any
                purchased file is not permitted.
              </p>
              <p style={{ marginBottom: 16 }}>
                All content is prepared independently by MentorsPath and is
                not affiliated with, endorsed by, or issued by IGNOU or CBSE.
                Course codes are referenced only to help you find the right
                material.
              </p>
              <p style={{ marginBottom: 16 }}>
                1-on-1 tuition bookings are subject to tutor availability.
                Payments are processed securely through Razorpay; MentorsPath
                does not store your card or bank details.
              </p>
              <p>
                We may update these terms from time to time; continued use of
                the site means you accept the current version.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
