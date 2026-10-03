import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import SiteScripts from "@/components/SiteScripts";
import ProductCard from "@/components/ProductCard";
import Faq from "@/components/Faq";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function getProducts() {
  try {
    return await prisma.product.findMany({
      where: { active: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 4,
    });
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const products = await getProducts();

  return (
    <>
      <Header />
      <main>
        {/* ===== HERO ===== */}
        <section className="hero">
          <div
            className="glow"
            style={{ width: 420, height: 420, top: -140, left: -120, background: "radial-gradient(circle,rgba(227,166,61,0.28),transparent 70%)" }}
          />
          <div
            className="glow"
            style={{ width: 380, height: 380, bottom: -160, right: -100, background: "radial-gradient(circle,rgba(194,59,50,0.16),transparent 70%)" }}
          />
          <div className="wrap hero-grid">
            <div className="hero-copy reveal in">
              <span className="eyebrow">IGNOU · TERM 2025–26</span>
              <h1>
                Solved assignments &amp; notes, <em>verified</em> and ready in minutes.
              </h1>
              <p className="lede">
                Skip the last-minute scramble. Download exam-ready IGNOU solved
                assignments and study notes, checked line by line — plus book
                1-on-1 CBSE Maths tuition with a real teacher.
              </p>
              <div className="hero-ctas">
                <a href="/products" className="btn btn-primary">Browse Solved Assignments</a>
                <a href="/tutor" className="btn btn-ghost">Book a Maths Demo Class</a>
              </div>
              <div className="trust-row">
                <span><Tick />Secure payments via Razorpay</span>
                <span><Tick />Instant PDF download</span>
                <span><Tick />500+ learners helped</span>
              </div>
            </div>

            <div className="hero-visual reveal in">
              <div className="doc-behind d2" />
              <div className="doc-behind d1" />
              <div className="hero-doc">
                <div className="doc-head">
                  <div>
                    <div className="code">BEGC-132 / TEE 2026</div>
                    <h3>British Poetry — Solved Assignment</h3>
                  </div>
                  <div className="stamp">
                    <span className="s1">Checked</span>
                    <span className="s2">VERIFIED</span>
                    <span className="s3">★ solved</span>
                  </div>
                </div>
                <div className="doc-lines">
                  <div className="ln" style={{ width: "92%" }} />
                  <div className="ln" style={{ width: "78%" }} />
                  <div className="ln" style={{ width: "85%" }} />
                  <div className="ln" style={{ width: "60%" }} />
                </div>
                <div className="doc-foot">
                  <span className="verified-mini">✓ Handwritten-ready format</span>
                  <span className="doc-price">₹149<sup>/PDF</sup></span>
                </div>
              </div>
              <div className="float-chip fc1"><Tick />Payment confirmed</div>
              <div className="float-chip fc2">📥 Ready to download</div>
            </div>
          </div>
          <div className="wrap" style={{ marginTop: 44 }}>
            <div className="stat-strip reveal-stagger in">
              <div className="st"><b>500+</b><span>Students Helped</span></div>
              <div className="st"><b>50+</b><span>IGNOU Subjects</span></div>
              <div className="st"><b>4.9★</b><span>Average Rating</span></div>
            </div>
          </div>
        </section>

        {/* ===== CATEGORIES ===== */}
        <section id="courses">
          <div className="wrap">
            <div className="sec-head reveal">
              <span className="eyebrow">What's on MentorsPath</span>
              <h2>Everything you need this term.</h2>
              <p>From assignment submission week to board exam prep — pick what you need.</p>
            </div>
            <div className="chips reveal-stagger">
              <a href="/products?cat=assignment" className="chip">
                <div className="ico" style={{ background: "#FBE7E5" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C23B32" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><path d="M14 2v6h6" /></svg>
                </div>
                <h4>Solved Assignments</h4>
                <p>IGNOU, subject &amp; term-wise, TEE ready</p>
              </a>
              <a href="/products?cat=notes" className="chip">
                <div className="ico" style={{ background: "#FDF1DE" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B67A1E" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 016.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" /></svg>
                </div>
                <h4>Study Notes</h4>
                <p>Crisp, exam-focused summaries</p>
              </a>
              <a href="/tutor" className="chip">
                <div className="ico" style={{ background: "#E7F1EC" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3C7A5A" strokeWidth="2"><circle cx="12" cy="8" r="4" /><path d="M4 21v-1a8 8 0 0116 0v1" /></svg>
                </div>
                <h4>1-on-1 CBSE Maths</h4>
                <p>Live tuition, Class 9–12</p>
              </a>
              <a href="/products?cat=course" className="chip">
                <div className="ico" style={{ background: "#E7EAF3" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1D2B45" strokeWidth="2"><path d="M23 7l-9 5 9 5V7z" /><rect x="1" y="5" width="15" height="14" rx="2" /></svg>
                </div>
                <h4>Recorded Courses</h4>
                <p>Self-paced video lessons</p>
                <span className="badge-soon">Launching soon</span>
              </a>
            </div>
          </div>
        </section>

        {/* ===== PRODUCTS ===== */}
        <section id="products">
          <div className="wrap" id="notes">
            <div className="sec-head reveal">
              <span className="eyebrow">Bestsellers this term</span>
              <h2>Latest solved assignments &amp; notes</h2>
              <p>Every file is solved, cross-checked and formatted to IGNOU submission guidelines.</p>
            </div>
            {products.length === 0 ? (
              <div className="empty-state">
                <div className="ico">📄</div>
                <p>No products yet. Add your first one from <a href="/admin" style={{ color: "var(--red)", fontWeight: 600 }}>/admin</a>.</p>
              </div>
            ) : (
              <div className="grid-products reveal-stagger">
                {products.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
            <div style={{ textAlign: "center", marginTop: 28 }}>
              <a href="/products" className="btn btn-ghost">View All Products</a>
            </div>
          </div>
        </section>

        {/* ===== HOW IT WORKS ===== */}
        <section>
          <div className="wrap">
            <div className="sec-head reveal">
              <span className="eyebrow">The process</span>
              <h2>From search to submission — three steps.</h2>
            </div>
            <div className="steps reveal-stagger">
              <div className="step">
                <span className="num">01</span>
                <div><h4>Find your subject code</h4><p>Search by course code (like BEGC-132) or subject name to find the right assignment or notes.</p></div>
              </div>
              <div className="step">
                <span className="num">02</span>
                <div><h4>Pay securely with Razorpay</h4><p>UPI, cards, netbanking — all supported. You'll get an instant order confirmation.</p></div>
              </div>
              <div className="step">
                <span className="num">03</span>
                <div><h4>Download &amp; submit</h4><p>Your PDF unlocks immediately. Copy it out or print it, and you're ready for submission.</p></div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== TUTOR TEASER ===== */}
        <section id="tutor">
          <div className="wrap">
            <div className="sec-head reveal">
              <span className="eyebrow">Meet your mentor</span>
              <h2>1-on-1 CBSE Maths tuition that actually clicks.</h2>
            </div>
            <div className="tutor-card reveal">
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
                  syllabus and weak areas, with weekly practice sheets.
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
                <a href="/tutor" className="btn btn-primary btn-block" style={{ marginTop: 16 }}>Book a Free Demo Class</a>
              </div>
            </div>
          </div>
        </section>

        {/* ===== TESTIMONIALS ===== */}
        <section>
          <div className="wrap">
            <div className="sec-head reveal">
              <span className="eyebrow">Student feedback</span>
              <h2>What learners are saying</h2>
            </div>
            <div className="testi-scroll reveal-stagger">
              <div className="t-card">
                <div className="stars">★★★★★</div>
                <p>Got my BEGC-132 assignment the same evening, formatted exactly how IGNOU wants it. Submitted next day without stress.</p>
                <div className="t-who"><div className="t-avatar">RK</div><div><b>Ritika K.</b><span>IGNOU · BAG</span></div></div>
              </div>
              <div className="t-card">
                <div className="stars">★★★★★</div>
                <p>My son's Maths marks went from 62 to 88 in two terms. The weekly practice sheets made the real difference.</p>
                <div className="t-who"><div className="t-avatar">SP</div><div><b>Sunita P.</b><span>Parent · Class 10</span></div></div>
              </div>
              <div className="t-card">
                <div className="stars">★★★★★</div>
                <p>Notes were short and to the point — exactly what I needed two days before my TEE. Will buy again next term.</p>
                <div className="t-who"><div className="t-avatar">AV</div><div><b>Ankit V.</b><span>IGNOU · BCA</span></div></div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== FAQ ===== */}
        <section id="faq">
          <div className="wrap">
            <div className="sec-head reveal">
              <span className="eyebrow">Good to know</span>
              <h2>Frequently asked questions</h2>
            </div>
            <Faq />
          </div>
        </section>

        {/* ===== FINAL CTA ===== */}
        <section>
          <div className="wrap">
            <div className="final-cta reveal">
              <span className="eyebrow" style={{ color: "var(--marigold)" }}>Ready when you are</span>
              <h2>Your next assignment is one download away.</h2>
              <p>Verified solved assignments, honest notes, and a Maths mentor who actually explains things.</p>
              <a href="/products" className="btn btn-primary">Browse Solved Assignments</a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav active="home" />
      <SiteScripts />
    </>
  );
}

function Tick() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}
