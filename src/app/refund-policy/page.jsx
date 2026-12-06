import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Refund & Cancellation Policy — MentorsPath",
  description: "Refund and cancellation policy for contact credits, tuition bookings, and digital study files.",
  path: "/refund-policy",
});

export default function RefundPolicyPage() {
  return (
    <>
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap" style={{ maxWidth: 760 }}>
            <span className="eyebrow">Policy</span>
            <h1 style={{ marginTop: 10, marginBottom: 20, fontSize: "clamp(26px, 4vw, 34px)" }}>
              Refund &amp; Cancellation Policy
            </h1>
            <div className="form-card" style={{ color: "var(--ink-soft)", lineHeight: 1.75, fontSize: 15 }}>
              <p style={{ marginBottom: 14 }}>
                <strong>Posting Tuition Enquiries:</strong> Submitting a tuition requirement on MentorsPath is free
                for parents and students.
              </p>
              <p style={{ marginBottom: 14 }}>
                <strong>Contact Credits (if purchased):</strong> Unused Contact Credits do not expire. Credits
                consumed to unlock a confirmed mutual contact are non-refundable unless the target contact number
                is demonstrably invalid or unreachable due to a platform error.
              </p>
              <p style={{ marginBottom: 14 }}>
                <strong>Digital Study Materials:</strong> Once a PDF file has been downloaded, it cannot be
                refunded or exchanged. If you encounter a technical download error within 24 hours of purchase,
                contact support for resolution or a refund.
              </p>
              <p>
                For billing support, reach us via the <a href="/contact" style={{ color: "var(--red)" }}>Contact page</a>{" "}
                with your payment ID and registered email.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
