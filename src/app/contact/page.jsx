import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import LeadRequirementForm from "@/components/LeadRequirementForm";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Contact Us — MentorsPath Rohini Home Tuition",
  description:
    "Contact MentorsPath for home tuition enquiries in Rohini, Delhi, tutor onboarding support, or account assistance.",
  path: "/contact",
});

export default function ContactPage() {
  const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Contact Us", path: "/contact" },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap" style={{ maxWidth: 960 }}>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a> <span aria-hidden="true">/</span> <span>Contact Us</span>
            </nav>

            <div className="grid-2" style={{ alignItems: "start", gap: 32 }}>
              <div>
                <span className="eyebrow">Support &amp; Enquiries</span>
                <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", margin: "10px 0 14px" }}>
                  Contact MentorsPath
                </h1>
                <p style={{ color: "var(--ink-soft)", fontSize: 15.5, lineHeight: 1.7, marginBottom: 20 }}>
                  Have a question about finding a home tutor in Rohini, tutor verification, or an existing enquiry?
                  Submit the form or reach us using the support channels below.
                </p>

                <div className="info-card" style={{ marginBottom: 14 }}>
                  <h3>Email Support</h3>
                  <p>
                    <a href="mailto:jhasurjeet7@gmail.com" style={{ color: "var(--red)", fontWeight: 600 }}>
                      jhasurjeet7@gmail.com
                    </a>
                  </p>
                </div>

                {wa && (
                  <div className="info-card" style={{ marginBottom: 14 }}>
                    <h3>WhatsApp Support</h3>
                    <p>
                      <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--green)", fontWeight: 600 }}>
                        Chat on WhatsApp →
                      </a>
                    </p>
                  </div>
                )}

                <div className="info-card">
                  <h3>Service Area</h3>
                  <p>Rohini, Delhi (Primary market) &amp; Live Online Tuition across India.</p>
                </div>
              </div>

              <div>
                <h2 style={{ fontSize: 21, marginBottom: 12 }}>Send a Tuition or General Enquiry</h2>
                <LeadRequirementForm compact />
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
