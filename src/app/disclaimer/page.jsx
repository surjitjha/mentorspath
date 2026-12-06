import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Disclaimer — MentorsPath",
  description: "Platform disclaimer for MentorsPath home tuition marketplace and study resources.",
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <>
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap" style={{ maxWidth: 760 }}>
            <span className="eyebrow">Legal</span>
            <h1 style={{ marginTop: 10, marginBottom: 20, fontSize: "clamp(26px, 4vw, 34px)" }}>Disclaimer</h1>
            <div className="form-card" style={{ color: "var(--ink-soft)", lineHeight: 1.75, fontSize: 15 }}>
              <p style={{ marginBottom: 14 }}>
                MentorsPath operates as a home tuition discovery and lead-connection platform connecting students
                and parents with independent tutors. While we review teacher profiles and submitted documents
                before awarding verification badges, parents and guardians are advised to conduct an initial trial
                or demo session and confirm suitability independently before commencing regular home classes.
              </p>
              <p style={{ marginBottom: 14 }}>
                MentorsPath is an independent educational platform and is not affiliated with, endorsed by, or
                officially connected to CBSE, ICSE, IB, or IGNOU.
              </p>
              <p>
                Fee ranges displayed on tutor profiles are indicative hourly expectations set by the respective
                tutors and may vary based on class level, frequency, and location.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
