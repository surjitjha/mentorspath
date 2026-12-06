export default function Footer() {
  const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;

  return (
    <footer>
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <a href="/" className="logo">
              <span className="logo-mark" aria-hidden="true">MP</span>
              <span>MentorsPath</span>
            </a>
            <p>
              Home tuition discovery and tutor marketplace focused on Rohini, Delhi — connecting parents and
              students with verified local and online tutors.
            </p>
          </div>

          <div className="foot-col">
            <h5>For Parents &amp; Students</h5>
            <a href="/find-tutors">Find Home Tutors</a>
            <a href="/post-tuition-requirement">Post Tuition Requirement</a>
            <a href="/home-tuition-in-rohini">Home Tuition in Rohini</a>
            <a href="/find-tutors/maths">Maths Tutors</a>
            <a href="/find-tutors/science">Science Tutors</a>
            <a href="/find-tutors/accountancy">Accountancy Tutors</a>
          </div>

          <div className="foot-col">
            <h5>Rohini Localities</h5>
            <a href="/locations/rohini">Rohini Overview</a>
            <a href="/locations/rohini/sector-7">Rohini Sector 7</a>
            <a href="/locations/rohini/sector-15">Rohini Sector 15</a>
            <a href="/locations/rohini/sector-16">Rohini Sector 16</a>
            <a href="/locations/rohini/sector-24">Rohini Sector 24</a>
            <a href="/locations/rohini/sector-25">Rohini Sector 25</a>
            <a href="/locations/rohini/sector-31">Rohini Sector 31</a>
          </div>

          <div className="foot-col">
            <h5>Platform &amp; Legal</h5>
            <a href="/become-a-tutor">Become a Tutor</a>
            <a href="/how-it-works">How It Works</a>
            <a href="/about">About MentorsPath</a>
            <a href="/contact">Contact Us</a>
            <a href="/faq">FAQ</a>
            <a href="/blog">Blog</a>
            <a href="/products">Study Materials (IGNOU)</a>
            {wa && (
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">
                WhatsApp Support
              </a>
            )}
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms &amp; Conditions</a>
            <a href="/disclaimer">Disclaimer</a>
            <a href="/refund-policy">Refund Policy</a>
          </div>
        </div>

        <div className="foot-bottom">
          <span>© {new Date().getFullYear()} MentorsPath. Serving Rohini, Delhi &amp; online learners across India.</span>
          <span>Privacy-first contact sharing · Verified tutor profiles</span>
        </div>
      </div>
    </footer>
  );
}
