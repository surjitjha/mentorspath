"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

function safeNext() {
  const n = new URLSearchParams(window.location.search).get("next");
  return n && n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard";
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      window.location.href = safeNext();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Header />
      <main id="main-content" className="admin-shell">
        <div className="form-card" style={{ maxWidth: 420, width: "100%" }}>
          <h1 style={{ fontSize: 24, marginBottom: 6 }}>Log in</h1>
          <p style={{ color: "var(--ink-soft)", fontSize: 14, marginBottom: 20 }}>
            Welcome back to MentorsPath.
          </p>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="pw">Password</label>
              <input
                id="pw"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div style={{ textAlign: "right", marginBottom: 14, marginTop: -6 }}>
              <a href="/forgot-password" style={{ fontSize: 13, color: "var(--red)", fontWeight: 600 }}>
                Forgot password?
              </a>
            </div>
            <button className="btn btn-primary btn-block" disabled={loading}>
              {loading ? "Signing in..." : "Log in"}
            </button>
            {error && <div role="alert" className="form-msg err">{error}</div>}
          </form>
          <p style={{ fontSize: 13.5, marginTop: 18 }}>
            New to MentorsPath?{" "}
            <a href="/signup" style={{ color: "var(--red)", fontWeight: 600 }}>Create an account</a>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
