"use client";

import { useEffect, useState } from "react";

function readUiRoleCookie() {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(/(?:^|; )mp_ui_role=([^;]+)/);
  const role = m ? decodeURIComponent(m[1]) : "";
  return role === "admin" || role === "teacher" || role === "student" ? role : null;
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [role, setRole] = useState(null);

  useEffect(() => {
    let active = true;
    const hint = readUiRoleCookie();
    if (hint) setRole(hint);

    fetch("/api/auth/me", { cache: "no-store", credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        const verifiedRole = data?.user?.role || null;
        setRole(verifiedRole);
        document.documentElement.dataset.mpAuth = verifiedRole || "guest";
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    if (menuOpen) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const dashHref =
    role === "teacher" ? "/teacher" : role === "admin" ? "/admin/dashboard" : role === "student" ? "/student" : "/dashboard";

  return (
    <header className="site" id="site-header">
      <div className="wrap nav-row">
        <a href="/" className="logo">
          <span className="logo-mark" aria-hidden="true">MP</span>
          <span>MentorsPath</span>
        </a>

        <nav className="desktop-links" aria-label="Main navigation">
          <a href="/find-tutors">Find Tutors</a>
          <a href="/home-tuition-in-rohini">Rohini Home Tuition</a>
          <a href="/post-tuition-requirement">Post Requirement</a>
          <a href="/become-a-tutor">Become a Tutor</a>
          <a href="/products">Study Materials</a>
          <a href="/blog">Blog</a>
        </nav>

        <div className="nav-actions">
          <a href={dashHref} className="btn btn-primary btn-sm nav-auth-only">
            Dashboard
          </a>
          <span className="nav-guest-only">
            <a href="/login" className="btn btn-ghost btn-sm">
              Log in
            </a>
            <a href="/post-tuition-requirement" className="btn btn-primary btn-sm">
              Get a Tutor
            </a>
          </span>
          <button
            type="button"
            className="nav-menu-btn"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              {menuOpen ? <path d="M18 6L6 18M6 6l12 12" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-nav-drawer" className="mobile-drawer" aria-label="Mobile navigation">
          <a href="/find-tutors" onClick={() => setMenuOpen(false)}>Find Home Tutors</a>
          <a href="/home-tuition-in-rohini" onClick={() => setMenuOpen(false)}>Home Tuition in Rohini</a>
          <a href="/post-tuition-requirement" onClick={() => setMenuOpen(false)}>Post Tuition Requirement</a>
          <a href="/become-a-tutor" onClick={() => setMenuOpen(false)}>Become a Tutor</a>
          <a href="/products" onClick={() => setMenuOpen(false)}>Solved Assignments &amp; Notes</a>
          <a href="/how-it-works" onClick={() => setMenuOpen(false)}>How It Works</a>
          <a href="/blog" onClick={() => setMenuOpen(false)}>Study Blog</a>
          <a href="/contact" onClick={() => setMenuOpen(false)}>Contact Us</a>
          <a href={dashHref} className="nav-auth-only" style={{ color: "var(--red)", fontWeight: 700 }} onClick={() => setMenuOpen(false)}>
            My Dashboard
          </a>
          <a href="/signup" className="nav-guest-only" style={{ color: "var(--red)", fontWeight: 700 }} onClick={() => setMenuOpen(false)}>
            Create Free Account
          </a>
          <a href="/login" className="nav-guest-only" onClick={() => setMenuOpen(false)}>Log in</a>
        </nav>
      )}
    </header>
  );
}
