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
    <div className="admin-shell">
      <div className="form-card" style={{ maxWidth: 380, width: "100%" }}>
        <h2 style={{ fontSize: 22, marginBottom: 6 }}>Admin Login</h2>
        <p style={{ color: "var(--ink-soft)", fontSize: 13.5, marginBottom: 20 }}>
          MentorsPath dashboard — manage products, orders &amp; leads.
        </p>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="pw">Password</label>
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
          {error && <div className="form-msg err">{error}</div>}
        </form>
      </div>
    </div>
  );
}
