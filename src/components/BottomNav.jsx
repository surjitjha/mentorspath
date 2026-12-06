export default function BottomNav({ active = "home" }) {
  function item(key, href, label, path) {
    return (
      <a href={href} className={"bn-item " + (active === key ? "active" : "")}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          {path}
        </svg>
        <span>{label}</span>
      </a>
    );
  }

  return (
    <nav className="bottom-nav" aria-label="Quick mobile navigation">
      {item(
        "home",
        "/",
        "Home",
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
      )}
      {item(
        "tutor",
        "/find-tutors",
        "Tutors",
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.35-4.35" />
        </>
      )}

      <a href="/post-tuition-requirement" className="bn-item raised">
        <div className="bn-circle" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" width="20" height="20">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </div>
        <span className="bn-label">Post Need</span>
      </a>

      {item(
        "rohini",
        "/home-tuition-in-rohini",
        "Rohini",
        <>
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
          <circle cx="12" cy="10" r="3" />
        </>
      )}
      {item(
        "account",
        "/dashboard",
        "Account",
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21v-1a8 8 0 0116 0v1" />
        </>
      )}
    </nav>
  );
}
