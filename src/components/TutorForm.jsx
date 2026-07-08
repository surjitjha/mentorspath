"use client";

import { useState } from "react";

export default function TutorForm() {
  const [form, setForm] = useState({ name: "", phone: "", studentClass: "Class 10", message: "" });
  const [status, setStatus] = useState(null); // { ok: bool, text }
  const [loading, setLoading] = useState(false);

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit");
      setStatus({ ok: true, text: "Request received! We'll WhatsApp/call you to schedule your free demo." });
      setForm({ name: "", phone: "", studentClass: "Class 10", message: "" });
    } catch (err) {
      setStatus({ ok: false, text: err.message || "Something went wrong. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="name">Student / Parent name</label>
        <input
          id="name"
          required
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          placeholder="e.g. Aditi Sharma"
        />
      </div>
      <div className="field">
        <label htmlFor="phone">WhatsApp number</label>
        <input
          id="phone"
          required
          value={form.phone}
          onChange={(e) => update("phone", e.target.value)}
          placeholder="10-digit mobile number"
        />
      </div>
      <div className="field">
        <label htmlFor="cls">Class</label>
        <select id="cls" value={form.studentClass} onChange={(e) => update("studentClass", e.target.value)}>
          <option>Class 9</option>
          <option>Class 10</option>
          <option>Class 11</option>
          <option>Class 12</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="msg">Anything specific? (optional)</label>
        <textarea
          id="msg"
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          placeholder="e.g. Weak in Trigonometry, board exam in March"
        />
      </div>
      <button className="btn btn-primary btn-block" disabled={loading}>
        {loading ? "Submitting..." : "Request Free Demo Class"}
      </button>
      {status && <div className={`form-msg ${status.ok ? "ok" : "err"}`}>{status.text}</div>}
    </form>
  );
}
