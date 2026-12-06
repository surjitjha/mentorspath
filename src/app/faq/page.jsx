import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import Faq from "@/components/Faq";
import { DEFAULT_FAQS } from "@/lib/faqs";
import { buildMetadata, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Frequently Asked Questions — MentorsPath",
  description:
    "Answers to common questions about home tuition in Rohini, tutor verification, privacy, and requirements on MentorsPath.",
  path: "/faq",
});

const ALL_FAQS = [
  ...DEFAULT_FAQS,
  {
    q: "How do teachers register and get verified?",
    a: "Teachers sign up at /become-a-tutor, complete their qualifications, subjects, fees, and Rohini locality preferences, and submit for admin review. A Verified badge appears only after admin approval.",
  },
  {
    q: "Can I pause or close my tuition requirement once I find a tutor?",
    a: "Yes. Logged-in students and parents can pause, resume, edit, or close any requirement anytime from their dashboard.",
  },
];

export default function FaqPage() {
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "FAQ", path: "/faq" },
  ]);
  const faqLd = faqJsonLd(ALL_FAQS);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap" style={{ maxWidth: 820 }}>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a> <span aria-hidden="true">/</span> <span>FAQ</span>
            </nav>
            <span className="eyebrow">Help Center</span>
            <h1 style={{ fontSize: "clamp(26px, 4vw, 36px)", margin: "10px 0 22px" }}>
              Frequently Asked Questions
            </h1>
            <Faq items={ALL_FAQS} />
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav active="home" />
    </>
  );
}
