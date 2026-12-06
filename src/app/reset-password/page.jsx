"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (password !== confirm) {
      setStatus({ ok: false, text: "Passwords do not match." });
      return;
    }
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update password");
      setStatus({ ok: true, text: "Password updated! Redirecting to your dashboard..." });
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 1200);
    } catch (err) {
      setStatus({ ok: false, text: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Header />
      <main id="main-content" className="admin-shell">
        <div className="form-card" style={{ maxWidth: 420, width: "100%" }}>
          <h1 style={{ fontSize: 24, marginBottom: 6 }}>Set a new password</h1>
          <p style={{ color: "var(--ink-soft)", fontSize: 14, marginBottom: 20 }}>
            Choose a strong password of at least 10 characters.
          </p>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="rp-pw">New password</label>
              <input
                id="rp-pw"
                type="password"
                required
                minLength={10}
                maxLength={72}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="rp-pw2">Confirm new password</label>
              <input
                id="rp-pw2"
                type="password"
                required
                minLength={10}
                maxLength={72}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>
            <button className="btn btn-primary btn-block" disabled={loading}>
              {loading ? "Saving..." : "Update password"}
            </button>
            {status && (
              <div role={status.ok ? "status" : "alert"} className={`form-msg ${status.ok ? "ok" : "err"}`}>
                {status.text}
              </div>
            )}
          </form>
        </div>
      </main>
      <Footer />
    </>
  );
}
