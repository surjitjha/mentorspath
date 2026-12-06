"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function SignupPage() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    role: "parent",
    acceptedTerms: true,
  });
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const r = new URLSearchParams(window.location.search).get("role");
    if (r === "teacher" || r === "student" || r === "parent") {
      setForm((f) => ({ ...f, role: r }));
    }
  }, []);

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not sign up");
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
        <div className="form-card" style={{ maxWidth: 440, width: "100%" }}>
          <h1 style={{ fontSize: 24, marginBottom: 6 }}>Create account</h1>
          <p style={{ color: "var(--ink-soft)", fontSize: 14, marginBottom: 20 }}>
            Join MentorsPath as a parent, student, or home tutor.
          </p>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="role">I am registering as</label>
              <select id="role" value={form.role} onChange={(e) => update("role", e.target.value)}>
                <option value="parent">Parent (Looking for a tutor)</option>
                <option value="student">Student (Looking for tuition)</option>
                <option value="teacher">Teacher / Home Tutor</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="fn">Full name</label>
              <input
                id="fn"
                required
                minLength={2}
                maxLength={80}
                value={form.fullName}
                onChange={(e) => update("fullName", e.target.value)}
                placeholder="e.g. Ananya Verma"
              />
            </div>
            <div className="field">
              <label htmlFor="em">Email</label>
              <input
                id="em"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="ph">Mobile number (10 digits, kept private)</label>
              <input
                id="ph"
                inputMode="numeric"
                required
                pattern="[6-9][0-9]{9}"
                placeholder="10-digit Indian mobile number"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
              />
            </div>
            <div className="field">
              <label htmlFor="pw">Password (min 10 characters)</label>
              <input
                id="pw"
                type="password"
                required
                minLength={10}
                maxLength={72}
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
              />
            </div>
            <div className="field" style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
              <input
                id="terms"
                type="checkbox"
                required
                checked={form.acceptedTerms}
                onChange={(e) => update("acceptedTerms", e.target.checked)}
              />
              <label htmlFor="terms" style={{ margin: 0, textTransform: "none", letterSpacing: 0, fontWeight: 500, fontSize: 13 }}>
                I agree to the{" "}
                <a href="/terms" style={{ color: "var(--red)" }}>Terms &amp; Conditions</a> and{" "}
                <a href="/privacy" style={{ color: "var(--red)" }}>Privacy Policy</a>.
              </label>
            </div>
            <button className="btn btn-primary btn-block" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
            </button>
            {status && (
              <div role={status.ok ? "status" : "alert"} className={`form-msg ${status.ok ? "ok" : "err"}`}>
                {status.text}
              </div>
            )}
          </form>
          <p style={{ fontSize: 13.5, marginTop: 18 }}>
            Already have an account?{" "}
            <a href="/login" style={{ color: "var(--red)", fontWeight: 600 }}>Log in</a>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
