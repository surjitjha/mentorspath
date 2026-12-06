import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import TeacherCard from "@/components/TeacherCard";
import { findTeachers } from "@/lib/discovery";
import { ROHINI_SECTORS } from "@/lib/constants";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const revalidate = 300;

export const metadata = buildMetadata({
  title: "Home Tutors in Rohini, Delhi | Verified Private Tutors — MentorsPath",
  description:
    "Explore approved and verified home tutors in Rohini, Delhi for CBSE, ICSE, Maths, Science, English, and Accountancy.",
  path: "/home-tutors-in-rohini",
});

export default async function HomeTutorsInRohiniPage() {
  let teachers = [];
  try {
    const res = await findTeachers({ city: "Delhi", page: 1 }, { pageSize: 12 });
    teachers = res.items;
  } catch {
    teachers = [];
  }

  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Home Tutors in Rohini", path: "/home-tutors-in-rohini" },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap" style={{ maxWidth: 980 }}>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a> <span aria-hidden="true">/</span> <span>Home Tutors in Rohini</span>
            </nav>

            <div className="sec-head">
              <span className="eyebrow">Rohini Tutor Directory</span>
              <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", marginTop: 8 }}>
                Verified Home Tutors in Rohini, Delhi
              </h1>
              <p>
                Review qualifications, subjects, fees, and availability before connecting. Looking for a specific
                Rohini sector? Post your requirement free for faster matching.
              </p>
              <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
                <a href="/post-tuition-requirement" className="btn btn-primary btn-sm">Post Requirement Free</a>
                <a href="/find-tutors" className="btn btn-ghost btn-sm">Advanced Tutor Search</a>
                <a href="/become-a-tutor" className="btn btn-secondary btn-sm">Apply as a Rohini Tutor</a>
              </div>
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
              {ROHINI_SECTORS.map((s) => (
                <a key={s.slug} href={`/locations/rohini/${s.slug}`} className="btn btn-ghost btn-sm">
                  {s.name}
                </a>
              ))}
            </div>

            {teachers.length === 0 ? (
              <div className="form-card">
                <h2 style={{ fontSize: 19, marginBottom: 8 }}>Submit a requirement to get matched</h2>
                <p style={{ color: "var(--ink-soft)", fontSize: 14.5, marginBottom: 14 }}>
                  Our Rohini tutor roster is actively reviewed and onboarded. Post your tuition need free and we
                  will match your sector and subject requirements.
                </p>
                <a href="/post-tuition-requirement" className="btn btn-primary btn-sm">Post Tuition Requirement Free</a>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {teachers.map((t) => (
                  <TeacherCard key={t.id} t={t}>
                    <a href="/student/teachers" className="btn btn-primary btn-sm">Connect via Parent Dashboard</a>
                  </TeacherCard>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav active="tutor" />
    </>
  );
}
