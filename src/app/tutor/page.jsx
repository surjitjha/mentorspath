import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import LeadRequirementForm from "@/components/LeadRequirementForm";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Book a 1-on-1 Tuition Demo — Rohini & Online | MentorsPath",
  description:
    "Request a 1-on-1 home or online tuition demo class in Rohini, Delhi for CBSE/ICSE Maths, Science, Accountancy, and more.",
  path: "/tutor",
});

export default function TutorPage() {
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Book a Tuition Demo", path: "/tutor" },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap" style={{ maxWidth: 920 }}>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a> <span aria-hidden="true">/</span> <span>Book a Demo</span>
            </nav>

            <div className="sec-head">
              <span className="eyebrow">1-on-1 Home &amp; Online Tuition</span>
              <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", marginTop: 8 }}>
                Request a 1-on-1 Tuition Demo in Rohini
              </h1>
              <p>
                Tell us your class, subject, and preferred schedule. We match your requirement with reviewed home
                or online tutors so you can evaluate fit before committing.
              </p>
            </div>

            <LeadRequirementForm defaultSubject="Mathematics" />
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav active="tutor" />
    </>
  );
}
