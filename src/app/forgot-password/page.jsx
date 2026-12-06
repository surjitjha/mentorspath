"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not process request");
      setStatus({ ok: true, text: data.message });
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
          <h1 style={{ fontSize: 24, marginBottom: 6 }}>Forgot password</h1>
          <p style={{ color: "var(--ink-soft)", fontSize: 14, marginBottom: 20 }}>
            Enter your registered email address and we will send you a reset link.
          </p>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="fp-email">Email</label>
              <input
                id="fp-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button className="btn btn-primary btn-block" disabled={loading}>
              {loading ? "Sending..." : "Send reset link"}
            </button>
            {status && (
              <div role={status.ok ? "status" : "alert"} className={`form-msg ${status.ok ? "ok" : "err"}`}>
                {status.text}
              </div>
            )}
          </form>
          <p style={{ fontSize: 13.5, marginTop: 16 }}>
            Remembered your password?{" "}
            <a href="/login" style={{ color: "var(--red)", fontWeight: 600 }}>Back to log in</a>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
