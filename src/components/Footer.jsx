export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <a href="/" className="logo">
              <span className="logo-mark">MP</span>MentorsPath
            </a>
            <p>
              Verified IGNOU solved assignments, exam notes and 1-on-1 CBSE
              Maths tuition — built for students who submit on time and score
              well.
            </p>
          </div>
          <div className="foot-col">
            <h5>Shop</h5>
            <a href="/products?cat=assignment">Solved Assignments</a>
            <a href="/products?cat=notes">Study Notes</a>
            <a href="/products?cat=course">Recorded Courses</a>
          </div>
          <div className="foot-col">
            <h5>Tuition</h5>
            <a href="/tutor">CBSE Maths 9–10</a>
            <a href="/tutor">CBSE Maths 11–12</a>
            <a href="/tutor">Book Demo Class</a>
          </div>
         <div className="foot-col">
            <h5>Support</h5>
            <a href="/about">About / Contact</a>
            <a href="https://wa.me/918750478735" target="_blank" rel="noreferrer">
              WhatsApp Us
            </a>
            <a href="/refund-policy">Refund Policy</a>
            <a href="/#faq">FAQ</a>
          </div>
        </div>
        <div className="foot-bottom">
          <span>© {new Date().getFullYear()} MentorsPath. All rights reserved.</span>
          <span>Payments secured by Razorpay</span>
        </div>
      </div>
    </footer>
  );
}
