import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata = { title: "Refund & Cancellation Policy — MentorsPath" };

export default function RefundPolicyPage() {
  return (
    <>
      <Header />
      <main>
        <section>
          <div className="wrap" style={{ maxWidth: 720 }}>
            <span className="eyebrow">Policy</span>
            <h2 style={{ marginTop: 10, marginBottom: 20 }}>Refund &amp; Cancellation Policy</h2>
            <div style={{ color: "var(--ink-soft)", lineHeight: 1.7, fontSize: 15 }}>
              <p style={{ marginBottom: 16 }}>
                <strong>Digital products (solved assignments, notes, courses):</strong>{" "}
                Once a PDF or course file has been downloaded, it cannot be
                refunded, exchanged, or cancelled — this is standard practice
                for digital goods. If you face a technical issue downloading
                your file within 24 hours of purchase, contact support and
                we'll resolve it or issue a full refund.
              </p>
              <p style={{ marginBottom: 16 }}>
                <strong>1-on-1 tuition:</strong> Cancellations made before your
                first paid class are fully refunded. No refunds are issued
                once a class has been conducted, but you may reschedule
                individual sessions with 12 hours' notice.
              </p>
              <p>
                For any refund request, write to us with your payment ID and
                registered email/phone, and we'll respond within 2 business
                days.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
