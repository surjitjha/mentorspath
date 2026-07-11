export default function Header() {
  return (
    <header className="site" id="site-header">
      <div className="wrap nav-row">
        <a href="/" className="logo">
          <span className="logo-mark">MP</span>MentorsPath
        </a>
        <nav className="desktop-links">
          <a href="/products?cat=assignment">Solved Assignments</a>
          <a href="/products?cat=notes">Notes</a>
          <a href="/tutor">1-on-1 Maths</a>
          <a href="/products?cat=course">Courses</a>
<a href="/blog">Blog</a>
          <a href="/#faq">FAQ</a>
        </nav>
        <div className="nav-actions">
          <a href="/products" className="btn btn-primary btn-sm">
            Browse Notes
          </a>
        </div>
      </div>
    </header>
  );
}
