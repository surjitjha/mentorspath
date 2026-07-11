export default function BottomNav({ active = "home" }) {
  function item(key, href, label, path) {
    return (
      <a href={href} className={"bn-item " + (active === key ? "active" : "")}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          {path}
        </svg>
        {label}
      </a>
    );
  }

  return (
    <nav className="bottom-nav">
      {item(
        "home",
        "/",
        "Home",
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
      )}
      {item(
        "tutor",
        "/tutor",
        "Tutor",
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21v-1a8 8 0 0116 0v1" />
        </>
      )}

      {/* Raised center button — Solved Assignments (main revenue driver) */}
      <a href="/products?cat=assignment" className={"bn-item raised " + (active === "notes" ? "active" : "")}>
        <div className="bn-circle">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <path d="M14 2v6h6" />
          </svg>
        </div>
        <span className="bn-label">Notes</span>
      </a>

      {item(
        "blog",
        "/blog",
        "Blog",
        <>
          <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
        </>
      )}
      {item(
        "cart",
        "/products",
        "Shop",
        <>
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" />
        </>
      )}
    </nav>
  );
}