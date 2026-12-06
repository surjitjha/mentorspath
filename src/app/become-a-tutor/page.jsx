import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Become a Home Tutor in Rohini, Delhi | Teach on MentorsPath",
  description:
    "Register as a home or online tutor on MentorsPath. Create your teaching profile, verify credentials, and connect with students in Rohini, Delhi.",
  path: "/become-a-tutor",
});

export default function BecomeATutorPage() {
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Become a Tutor", path: "/become-a-tutor" },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap" style={{ maxWidth: 960 }}>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a> <span aria-hidden="true">/</span> <span>Become a Tutor</span>
            </nav>

            <div className="sec-head">
              <span className="eyebrow">For Educators · Rohini &amp; Online</span>
              <h1 style={{ fontSize: "clamp(28px, 4.2vw, 40px)", marginTop: 8 }}>
                Teach Home Tuition &amp; Online Classes with MentorsPath
              </h1>
              <p>
                Build a verified tutor profile, choose your preferred Rohini sectors, set your hourly fees, and
                connect with genuine student enquiries.
              </p>
              <div style={{ display: "flex", gap: 12, marginTop: 20, flexWrap: "wrap" }}>
                <a href="/signup?role=teacher" className="btn btn-primary">Register as a Tutor</a>
                <a href="/login" className="btn btn-ghost">Tutor Log in</a>
              </div>
            </div>

            <div className="grid-3" style={{ marginBottom: 32 }}>
              <div className="info-card">
                <h3>1. Create your profile</h3>
                <p>
                  Add your qualifications, teaching experience, subjects, classes, hourly fee expectations, and
                  preferred Rohini sectors.
                </p>
              </div>
              <div className="info-card">
                <h3>2. Verification review</h3>
                <p>
                  Upload optional credentials and submit your profile. Verified badges are granted after
                  administrator review to build parent trust.
                </p>
              </div>
              <div className="info-card">
                <h3>3. Apply &amp; connect</h3>
                <p>
                  Browse open student requirements, save opportunities, express interest, and receive admin-assigned
                  local leads.
                </p>
              </div>
            </div>

            <div className="form-card">
              <h2 style={{ fontSize: 20, marginBottom: 8 }}>Teacher Guidelines</h2>
              <ul style={{ paddingLeft: 18, lineHeight: 1.8, color: "var(--ink-soft)", fontSize: 14.5 }}>
                <li>Keep profile descriptions accurate and honest — do not include phone numbers or external links in bio text.</li>
                <li>Only list subjects and classes you are qualified and available to teach.</li>
                <li>Respect student and parent privacy for every unlocked or assigned enquiry.</li>
              </ul>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav active="account" />
    </>
  );
}
