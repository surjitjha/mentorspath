"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function StudentPhoneCard({ initialPhone, initialName, initialType }) {
  const router = useRouter();
  const [phone, setPhone] = useState(initialPhone || "");
  const [fullName, setFullName] = useState(initialName || "");
  const [accountType, setAccountType] = useState(initialType === "student" ? "student" : "parent");
  const [editing, setEditing] = useState(!initialPhone);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/student/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, fullName, accountType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save");
      setEditing(false);
      setMsg({ ok: true, text: "Account details updated." });
      router.refresh();
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="form-card" style={{ marginBottom: 18 }}>
      <h2 style={{ fontSize: 18, marginBottom: 4 }}>Account &amp; private contact settings</h2>
      <p style={{ color: "var(--ink-soft)", fontSize: 13.5, marginBottom: 12 }}>
        Your mobile number is private and never shown publicly. It is shared with a tutor only after mutual interest
        or authorized lead matching.
      </p>

      {editing ? (
        <div className="grid-2" style={{ gap: 12 }}>
          <div className="field" style={{ margin: 0 }}>
            <label htmlFor="sp-name">Full name</label>
            <input id="sp-name" value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={80} />
          </div>
          <div className="field" style={{ margin: 0 }}>
            <label htmlFor="sp-type">Account type</label>
            <select id="sp-type" value={accountType} onChange={(e) => setAccountType(e.target.value)}>
              <option value="parent">Parent / Guardian</option>
              <option value="student">Student</option>
            </select>
          </div>
          <div className="field" style={{ margin: 0 }}>
            <label htmlFor="sp-phone">10-digit mobile number</label>
            <input
              id="sp-phone"
              inputMode="numeric"
              placeholder="10-digit mobile number"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
            />
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
            <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={save}>
              {busy ? "Saving..." : "Save details"}
            </button>
            {initialPhone && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>
                Cancel
              </button>
            )}
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <span><strong>{fullName || "User"}</strong> ({accountType === "student" ? "Student" : "Parent"})</span>
          <span>Mobile: <strong>{`${phone.slice(0, 2)}XXXXXX${phone.slice(-2)}`}</strong></span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>
            Edit Account
          </button>
          <a href="/reset-password" className="btn btn-ghost btn-sm">
            Change Password
          </a>
        </div>
      )}
      {msg && (
        <div role={msg.ok ? "status" : "alert"} className={`form-msg ${msg.ok ? "ok" : "err"}`}>
          {msg.text}
        </div>
      )}
    </div>
  );
}
