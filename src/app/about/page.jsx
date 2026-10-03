import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";

export const metadata = {
  title: "About Us — MentorsPath",
  description: "Learn about MentorsPath — verified IGNOU solved assignments, study notes, and 1-on-1 CBSE Maths tuition.",
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <main>
        <section>
          <div className="wrap" style={{ maxWidth: 760 }}>
            <span className="eyebrow">About Us</span>
            <h2 style={{ marginTop: 10, marginBottom: 24 }}>About MentorsPath</h2>

            <div className="post-card" style={{ marginBottom: 32 }}>
              <div style={{ color: "var(--ink-soft)", lineHeight: 1.75, fontSize: 15.5 }}>
                <p style={{ marginBottom: 16 }}>
                  MentorsPath was built to solve a simple problem: IGNOU
                  students needed reliable, correctly formatted solved
                  assignments and notes, and CBSE students needed real 1-on-1
                  attention in Maths, not just another recorded video course.
                </p>
                <p style={{ marginBottom: 16 }}>
                  Every solved assignment and note on this site is prepared
                  and checked against the current term's guidelines before it
                  goes up for sale, so you get material you can actually
                  trust as a study reference.
                </p>
                <p>
                  We are actively expanding into recorded courses, so if
                  there is a subject or topic you would like us to cover, we
                  would love to hear from you.
                </p>
              </div>

              <div className="stat-strip" style={{ marginTop: 28 }}>
                <div className="st"><b>500+</b><span>Students Helped</span></div>
                <div className="st"><b>50+</b><span>IGNOU Subjects</span></div>
                <div className="st"><b>4.9★</b><span>Average Rating</span></div>
              </div>
            </div>

            <span className="eyebrow">Get in Touch</span>
            <h2 style={{ marginTop: 10, marginBottom: 20, fontSize: 24 }}>Contact Us</h2>

            <div className="chips" style={{ overflow: "visible", flexWrap: "wrap" }}>
              <a href="mailto:jhasurjeet7@gmail.com" className="chip" style={{ minWidth: 220, flex: "1 1 220px" }}>
                <div className="ico" style={{ background: "#FBE7E5" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C23B32" strokeWidth="2">
                    <path d="M4 4h16v16H4z" />
                    <path d="M22 6l-10 7L2 6" />
                  </svg>
                </div>
                <h4>Email Us</h4>
                <p>jhasurjeet7@gmail.com</p>
              </a>

              <a href="https://wa.me/918750478735" target="_blank" rel="noreferrer" className="chip" style={{ minWidth: 220, flex: "1 1 220px" }}>
                <div className="ico" style={{ background: "#E7F1EC" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3C7A5A" strokeWidth="2">
                    <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
                  </svg>
                </div>
                <h4>WhatsApp</h4>
                <p>Chat with us directly</p>
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav active="home" />
    </>
  );
}