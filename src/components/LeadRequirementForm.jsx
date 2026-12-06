"use client";

import { useEffect, useState } from "react";
import { ALL_ROHINI_LOCALITIES, BOARDS, CLASS_OPTIONS, TUITION_TYPES } from "@/lib/constants";

export default function LeadRequirementForm({ defaultLocality = "", defaultSubject = "", compact = false }) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    studentClass: "Class 10",
    subjectName: defaultSubject,
    board: "CBSE",
    tuitionType: "home",
    mode: "offline",
    city: "Delhi",
    locality: defaultLocality || "Rohini Sector 15",
    landmark: "",
    preferredDays: "",
    preferredTiming: "",
    budgetText: "",
    message: "",
  });
  const [attribution, setAttribution] = useState({
    landingPage: "",
    referrer: "",
    utmSource: "",
    utmMedium: "",
    utmCampaign: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [confirmed, setConfirmed] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setAttribution({
      landingPage: window.location.pathname,
      referrer: document.referrer || "",
      utmSource: params.get("utm_source") || "",
      utmMedium: params.get("utm_medium") || "",
      utmCampaign: params.get("utm_campaign") || "",
    });
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, ...attribution }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit your requirement.");
      setConfirmed({ leadCode: data.leadCode || data.id, name: form.name, locality: form.locality });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (confirmed) {
    return (
      <div className="form-card" role="status" style={{ borderColor: "var(--green)" }}>
        <div className="badge-verified" style={{ marginBottom: 10 }}>✓ Requirement Submitted</div>
        <h3 style={{ fontSize: 21, marginBottom: 8 }}>Thank you, {confirmed.name}!</h3>
        <p style={{ fontSize: 14.5, color: "var(--ink-soft)", marginBottom: 14 }}>
          Your tuition enquiry for <strong>{confirmed.locality || "Rohini, Delhi"}</strong> has been logged.
          Our team reviews requirements and coordinates with verified tutors matching your preferences.
        </p>
        <div
          style={{
            background: "var(--paper-deep)",
            padding: "12px 14px",
            borderRadius: 10,
            fontFamily: "var(--font-mono), monospace",
            fontSize: 13.5,
            marginBottom: 16,
          }}
        >
          Lead Reference ID: <strong>{confirmed.leadCode}</strong>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <a href="/find-tutors" className="btn btn-primary btn-sm">Browse Tutors</a>
          <a href="/signup?role=parent" className="btn btn-ghost btn-sm">Create Free Parent Account</a>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setConfirmed(null);
              setForm((f) => ({ ...f, message: "" }));
            }}
          >
            Submit Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <div className="grid-2">
        <div className="field">
          <label htmlFor="lr-name">Student / Parent Name *</label>
          <input
            id="lr-name"
            required
            minLength={2}
            maxLength={80}
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="e.g. Rajesh Sharma"
          />
        </div>
        <div className="field">
          <label htmlFor="lr-phone">Mobile Number (10 digits, private) *</label>
          <input
            id="lr-phone"
            required
            inputMode="numeric"
            pattern="[6-9][0-9]{9}"
            value={form.phone}
            onChange={(e) => set("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
            placeholder="e.g. 98XXXXXXXX"
          />
        </div>
      </div>

      {!compact && (
        <div className="field">
          <label htmlFor="lr-email">Email Address (optional)</label>
          <input
            id="lr-email"
            type="email"
            maxLength={120}
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="name@example.com"
          />
        </div>
      )}

      <div className="grid-2">
        <div className="field">
          <label htmlFor="lr-class">Class / Academic Level *</label>
          <select id="lr-class" value={form.studentClass} onChange={(e) => set("studentClass", e.target.value)}>
            {CLASS_OPTIONS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="lr-subject">Subject(s) Needed *</label>
          <input
            id="lr-subject"
            required
            maxLength={80}
            value={form.subjectName}
            onChange={(e) => set("subjectName", e.target.value)}
            placeholder="e.g. Mathematics, Science"
          />
        </div>
      </div>

      <div className="grid-2">
        <div className="field">
          <label htmlFor="lr-board">Board / Curriculum</label>
          <select id="lr-board" value={form.board} onChange={(e) => set("board", e.target.value)}>
            {BOARDS.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="lr-type">Tuition Type</label>
          <select
            id="lr-type"
            value={form.tuitionType}
            onChange={(e) => {
              const val = e.target.value;
              set("tuitionType", val);
              if (val === "online") set("mode", "online");
              else if (val === "home") set("mode", "offline");
            }}
          >
            {TUITION_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid-2">
        <div className="field">
          <label htmlFor="lr-loc">Locality / Rohini Sector *</label>
          <select id="lr-loc" value={form.locality} onChange={(e) => set("locality", e.target.value)}>
            {ALL_ROHINI_LOCALITIES.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="lr-mode">Preferred Teaching Mode</label>
          <select id="lr-mode" value={form.mode} onChange={(e) => set("mode", e.target.value)}>
            <option value="offline">Home Tuition (Offline)</option>
            <option value="online">Online Live Tuition</option>
            <option value="both">Open to Both</option>
          </select>
        </div>
      </div>

      {!compact && (
        <>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="lr-land">Area / Landmark (kept private)</label>
              <input
                id="lr-land"
                maxLength={120}
                value={form.landmark}
                onChange={(e) => set("landmark", e.target.value)}
                placeholder="e.g. Near Rohini West Metro"
              />
            </div>
            <div className="field">
              <label htmlFor="lr-budget">Expected Budget (optional)</label>
              <input
                id="lr-budget"
                maxLength={60}
                value={form.budgetText}
                onChange={(e) => set("budgetText", e.target.value)}
                placeholder="e.g. ₹400/hr or ₹4,000/month"
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="lr-days">Preferred Days</label>
              <input
                id="lr-days"
                maxLength={80}
                value={form.preferredDays}
                onChange={(e) => set("preferredDays", e.target.value)}
                placeholder="e.g. Mon–Fri or 5 days/week"
              />
            </div>
            <div className="field">
              <label htmlFor="lr-time">Preferred Timing</label>
              <input
                id="lr-time"
                maxLength={80}
                value={form.preferredTiming}
                onChange={(e) => set("preferredTiming", e.target.value)}
                placeholder="e.g. Evening 5 PM – 7 PM"
              />
            </div>
          </div>
        </>
      )}

      <div className="field">
        <label htmlFor="lr-msg">Additional Requirements (optional)</label>
        <textarea
          id="lr-msg"
          rows={compact ? 2 : 3}
          maxLength={800}
          value={form.message}
          onChange={(e) => set("message", e.target.value)}
          placeholder="e.g. Need focus on Class 10 Board Maths & Science concepts, female tutor preferred if available"
        />
      </div>

      <p style={{ fontSize: 12.5, color: "var(--ink-soft)", marginBottom: 14 }}>
        Your phone number and landmark are kept private and are never published publicly.
      </p>

      <button className="btn btn-primary btn-block" disabled={loading}>
        {loading ? "Submitting Requirement..." : "Post Tuition Requirement Free"}
      </button>

      {error && (
        <div role="alert" className="form-msg err">
          {error}
        </div>
      )}
    </form>
  );
}
