"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import SubjectMultiSelect from "@/components/SubjectMultiSelect";
import { ALL_ROHINI_LOCALITIES, BOARDS, CLASS_OPTIONS, TUITION_TYPES } from "@/lib/constants";

const MODE_LABELS = { offline: "Home Tuition (Offline)", online: "Online", both: "Both" };
const chip = { display: "inline-flex", alignItems: "center", gap: 6, fontSize: 14, textTransform: "none", letterSpacing: 0, fontWeight: 500, cursor: "pointer" };

export default function RequirementForm({ hasPhone, presets }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [className, setClassName] = useState("");
  const [subject, setSubject] = useState([]);
  const [langChoice, setLangChoice] = useState("any");
  const [otherLang, setOtherLang] = useState([]);
  const [board, setBoard] = useState("CBSE");
  const [tuitionType, setTuitionType] = useState("home");
  const [mode, setMode] = useState("offline");
  const [city, setCity] = useState("Delhi");
  const [locality, setLocality] = useState("Rohini Sector 15");
  const [landmark, setLandmark] = useState("");
  const [preferredDays, setPreferredDays] = useState("");
  const [preferredTiming, setPreferredTiming] = useState("");
  const [budget, setBudget] = useState("");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  function languageId() {
    if (langChoice === "english") return presets?.english?.id || null;
    if (langChoice === "hindi") return presets?.hindi?.id || null;
    if (langChoice === "other") return otherLang[0]?.id || null;
    return null;
  }

  async function submit(e) {
    e.preventDefault();
    setMsg(null);
    if (!className) return setMsg({ ok: false, text: "Please select a class." });
    if (subject.length !== 1) return setMsg({ ok: false, text: "Please select a subject." });
    if (langChoice === "other" && otherLang.length === 0) return setMsg({ ok: false, text: "Please select a language." });

    setBusy(true);
    try {
      const res = await fetch("/api/requirements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          className,
          subjectId: subject[0].id,
          languageId: languageId(),
          board,
          tuitionType,
          mode,
          city,
          locality,
          landmark,
          preferredDays,
          preferredTiming,
          budgetRupees: budget ? Number(budget) : null,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save");
      setOpen(false);
      setClassName("");
      setSubject([]);
      setDescription("");
      router.refresh();
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button type="button" className="btn btn-primary" onClick={() => setOpen(true)} style={{ marginBottom: 16 }}>
        + Post a tuition requirement
      </button>
    );
  }

  return (
    <form className="form-card" onSubmit={submit} style={{ marginBottom: 18 }}>
      <h3 style={{ fontSize: 18, marginBottom: 14 }}>New tuition requirement</h3>

      {!hasPhone && (
        <div className="form-msg err" style={{ marginBottom: 12 }}>
          Please save your mobile number above first.
        </div>
      )}

      <fieldset disabled={busy} style={{ border: 0, padding: 0, margin: 0 }}>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="rc">Class / Level *</label>
            <select id="rc" value={className} onChange={(e) => setClassName(e.target.value)}>
              <option value="">Select class</option>
              {CLASS_OPTIONS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="rboard">Board / Curriculum</label>
            <select id="rboard" value={board} onChange={(e) => setBoard(e.target.value)}>
              {BOARDS.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label>Subject *</label>
          <SubjectMultiSelect
            kind="all"
            selected={subject}
            onChange={setSubject}
            max={1}
            placeholder="Search subject (e.g. mathematics, science, accountancy)..."
          />
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="rtt">Tuition Type</label>
            <select id="rtt" value={tuitionType} onChange={(e) => setTuitionType(e.target.value)}>
              {TUITION_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Preferred Mode</label>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", paddingTop: 8 }}>
              {Object.entries(MODE_LABELS).map(([k, label]) => (
                <label key={k} style={chip}>
                  <input type="radio" name="rmode" checked={mode === k} onChange={() => setMode(k)} /> {label}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="field">
          <label>Preferred teaching language</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginBottom: 8 }}>
            {[["any", "Any"], ["english", "English"], ["hindi", "Hindi"], ["other", "Other"]].map(([k, label]) => (
              <label key={k} style={chip}>
                <input type="radio" name="lang" checked={langChoice === k} onChange={() => setLangChoice(k)} /> {label}
              </label>
            ))}
          </div>
          {langChoice === "other" && (
            <SubjectMultiSelect
              kind="language"
              selected={otherLang}
              onChange={setOtherLang}
              max={1}
              placeholder="Search language..."
            />
          )}
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="rcity">City *</label>
            <input id="rcity" maxLength={60} value={city} onChange={(e) => setCity(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="rloc">Rohini Sector / Locality *</label>
            <select id="rloc" value={locality} onChange={(e) => setLocality(e.target.value)}>
              {ALL_ROHINI_LOCALITIES.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="rland">Landmark (kept private)</label>
            <input id="rland" maxLength={120} value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="e.g. Near Metro Gate 2" />
          </div>
          <div className="field">
            <label htmlFor="rb">Budget per hour in ₹ (optional)</label>
            <input id="rb" inputMode="numeric" value={budget}
              onChange={(e) => setBudget(e.target.value.replace(/\D/g, "").slice(0, 5))} placeholder="e.g. 500" />
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="rdays">Preferred Days</label>
            <input id="rdays" maxLength={80} value={preferredDays} onChange={(e) => setPreferredDays(e.target.value)} placeholder="e.g. Mon–Fri" />
          </div>
          <div className="field">
            <label htmlFor="rtime">Preferred Timing</label>
            <input id="rtime" maxLength={80} value={preferredTiming} onChange={(e) => setPreferredTiming(e.target.value)} placeholder="e.g. 5 PM – 7 PM" />
          </div>
        </div>

        <div className="field">
          <label htmlFor="rd">Additional details (no phone numbers or links)</label>
          <textarea id="rd" rows={3} maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-primary btn-sm" disabled={busy || !hasPhone}>
            {busy ? "Saving..." : "Save requirement"}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>Cancel</button>
        </div>
      </fieldset>
      {msg && <div role="alert" className={`form-msg ${msg.ok ? "ok" : "err"}`}>{msg.text}</div>}
    </form>
  );
}
