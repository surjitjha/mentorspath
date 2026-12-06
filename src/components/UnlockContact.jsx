"use client";

import { useState } from "react";

export default function UnlockContact({ interestId, unlocked, creditLabel }) {
  const [stage, setStage] = useState(unlocked ? "unlocked" : "locked"); // locked | confirm | unlocked
  const [contact, setContact] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [needCredits, setNeedCredits] = useState(false);
  const [copied, setCopied] = useState(false);

  const oneCredit = creditLabel.replace(/s$/, ""); // "Parent Contact Credit"

  async function loadContact() {
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch(`/api/interests/${interestId}/contact`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load contact");
      setContact(data);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function unlock() {
    setBusy(true);
    setErr(null);
    setNeedCredits(false);
    try {
      const res = await fetch(`/api/interests/${interestId}/unlock`, { method: "POST" });
      const data = await res.json();
      if (res.status === 402) {
        setNeedCredits(true);
        setStage("locked");
        setBusy(false);
        return;
      }
      if (!res.ok) throw new Error(data.error || "Could not unlock");
      setStage("unlocked");
      await loadContact();
    } catch (e) {
      setErr(e.message);
      setStage("locked");
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(contact.phone);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard na chale to ignore
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%" }}>
      <span style={{ fontSize: 13.5, fontWeight: 700, color: "#1f6b3a" }}>Mutual interest ✓</span>

      {stage === "locked" && (
        <div>
          <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => setStage("confirm")}>
            Unlock contact (1 credit)
          </button>
        </div>
      )}

      {stage === "confirm" && (
        <div style={{ border: "1px solid var(--rule)", borderRadius: 12, padding: 14, background: "#fff" }}>
          <div style={{ fontWeight: 700, fontSize: 14.5 }}>Unlock this contact for 1 {oneCredit}?</div>
          <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: "6px 0 12px" }}>
            The credit is used only once for this contact. You will not be charged again to view it.
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setStage("locked")}>Cancel</button>
            <button className="btn btn-primary btn-sm" disabled={busy} onClick={unlock}>
              {busy ? "Please wait..." : "Unlock Contact"}
            </button>
          </div>
        </div>
      )}

      {stage === "unlocked" && !contact && (
        <div>
          <span style={{ fontSize: 13.5, marginRight: 10 }}>Contact unlocked ✓</span>
          <button className="btn btn-ghost btn-sm" disabled={busy} onClick={loadContact}>
            {busy ? "Loading..." : "Show contact"}
          </button>
        </div>
      )}

      {stage === "unlocked" && contact && (
        <div style={{ border: "1px solid var(--rule)", borderRadius: 12, padding: 14, background: "#fff" }}>
          <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>Contact unlocked ✓</div>
          {contact.name && <div style={{ fontWeight: 700, marginTop: 4 }}>{contact.name}</div>}
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginTop: 6 }}>
            <a href={`tel:+91${contact.phone}`} style={{ fontSize: 18, fontWeight: 800, color: "var(--ink)" }}>
              {contact.phone}
            </a>
            <button className="btn btn-ghost btn-sm" onClick={copy}>{copied ? "Copied" : "Copy"}</button>
          </div>
          <p style={{ fontSize: 12.5, color: "var(--ink-soft)", marginTop: 8 }}>
            Please use this number only for this tuition enquiry.
          </p>
        </div>
      )}

      {needCredits && (
        <div className="form-msg err">
          You don't have enough Contact Credits.{" "}
          <a href="/credits" style={{ color: "var(--red)", fontWeight: 700 }}>Buy Credits</a>
        </div>
      )}
      {err && <div className="form-msg err">{err}</div>}
    </div>
  );
}