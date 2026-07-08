import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import SiteScripts from "@/components/SiteScripts";
import TutorForm from "@/components/TutorForm";

export default function TutorPage() {
  return (
    <>
      <Header />
      <main>
        <section>
          <div className="wrap">
            <div className="sec-head reveal in">
              <span className="eyebrow">Meet your mentor</span>
              <h2>1-on-1 CBSE Maths tuition that actually clicks.</h2>
              <p>Book a free demo class — no commitment, just a chance to see if the teaching style fits.</p>
            </div>

            <div className="tutor-card reveal in" style={{ marginBottom: 40 }}>
              <div>
                <div className="tutor-top">
                  <div className="avatar-wrap"><div className="avatar">MP</div></div>
                  <div>
                    <h3>Your Name Here</h3>
                    <div className="role">B.Sc. Mathematics · B.Ed · 8+ years teaching CBSE Maths</div>
                  </div>
                </div>
                <p className="bio" style={{ marginTop: 16 }}>
                  Maths ka dar khatam — one concept at a time. Live 1-on-1
                  online classes for Class 9 to 12, built around your school
                  syllabus and weak areas, with weekly practice sheets and
                  doubt-clearing sessions.
                </p>
                <div className="subj-tags" style={{ marginTop: 16 }}>
                  <span>Class 9–10 Maths</span><span>Class 11–12 Maths</span><span>Board Exam Prep</span><span>Doubt Clearing</span>
                </div>
              </div>
              <div className="tutor-right">
                <div className="tutor-stats">
                  <div className="tstat"><b>8+</b><span>Years</span></div>
                  <div className="tstat"><b>200+</b><span>Students</span></div>
                  <div className="tstat"><b>4.9★</b><span>Rating</span></div>
                </div>
              </div>
            </div>

            <div style={{ maxWidth: 480, margin: "0 auto" }}>
              <h3 style={{ textAlign: "center", marginBottom: 18, fontSize: 20 }}>Book your free demo class</h3>
              <TutorForm />
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav active="tutor" />
      <SiteScripts />
    </>
  );
}
