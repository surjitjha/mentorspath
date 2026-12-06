"use client";

import { useState } from "react";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Login failed");
      }
      window.location.href = "/admin/dashboard";
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="admin-topbar">
        <a href="/" className="logo">
          <span className="logo-mark" aria-hidden="true">MP</span>
          MentorsPath
        </a>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <a href="/" className="btn btn-ghost btn-sm">← Back to Home</a>
        </div>
      </div>
      <main id="main-content" className="admin-shell">
      <div className="form-card" style={{ maxWidth: 400, width: "100%" }}>
        <h1 style={{ fontSize: 22, marginBottom: 6 }}>Admin Login</h1>
        <p style={{ color: "var(--ink-soft)", fontSize: 13.5, marginBottom: 20 }}>
          MentorsPath control center — manage teachers, leads, users &amp; content.
        </p>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="pw">Admin Password</label>
            <input
              id="pw"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
          {error && <div role="alert" className="form-msg err">{error}</div>}
        </form>
        <p style={{ fontSize: 13, marginTop: 14, color: "var(--ink-soft)" }}>
          Or sign in via <a href="/login?next=/admin/dashboard" style={{ color: "var(--red)" }}>Admin user account</a>.
        </p>
        <p style={{ fontSize: 13, marginTop: 10, paddingTop: 12, borderTop: "1px solid var(--rule)" }}>
          <a href="/" style={{ color: "var(--ink)", fontWeight: 600 }}>← Back to Homepage</a>
        </p>
      </div>
    </main>
    </>
  );
}
