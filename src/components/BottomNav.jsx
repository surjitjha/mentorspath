export default function BottomNav({ active = "home" }) {
  const item = (key, href, label, path) => (
    <a href={href} className={`bn-item ${active === key ? "active" : ""}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        {path}
      </svg>
      {label}
      {key === "courses" && <span className="dot" />}
    </a>
  );

  return (
    <nav className="bottom-nav">
      {item(
        "home",
        "/",
        "Home",
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
      )}
      {item(
        "notes",
        "/products?cat=assignment",
        "Notes",
        <>
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
          <path d="M14 2v6h6" />
        </>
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
      {item(
        "courses",
        "/products?cat=course",
        "Courses",
        <>
          <path d="M23 7l-9 5 9 5V7z" />
          <rect x="1" y="5" width="15" height="14" rx="2" />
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
