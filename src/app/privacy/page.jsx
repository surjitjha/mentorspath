import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata = { title: "Privacy Policy — MentorsPath" };

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main>
        <section>
          <div className="wrap" style={{ maxWidth: 720 }}>
            <span className="eyebrow">Legal</span>
            <h2 style={{ marginTop: 10, marginBottom: 20 }}>Privacy Policy</h2>
            <div style={{ color: "var(--ink-soft)", lineHeight: 1.7, fontSize: 15 }}>
              <p style={{ marginBottom: 16 }}>
                We collect only what's needed to process your order: your
                email (for receipts and download links) and, if you book a
                demo class, your name, phone number and class/grade.
              </p>
              <p style={{ marginBottom: 16 }}>
                Payments are handled entirely by Razorpay — we never see or
                store your card, UPI, or bank details on our servers.
              </p>
              <p>
                We don't sell or share your information with third parties,
                except as required to process payments (Razorpay) or if
                legally required to do so.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
