"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ALL_ROHINI_LOCALITIES, BOARDS, TUITION_TYPES } from "@/lib/constants";

const MODE_LABELS = { online: "Online", offline: "Home Tuition", both: "Home & Online" };
const STATUS_STYLE = {
  open: { bg: "var(--green-soft)", fg: "var(--green)", label: "Open" },
  paused: { bg: "var(--amber-soft)", fg: "var(--amber-ink)", label: "Paused" },
  closed: { bg: "var(--paper-deep)", fg: "var(--ink-soft)", label: "Closed" },
};

export default function RequirementList({ items }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [error, setError] = useState(null);

  async function setStatus(id, status) {
    if (status === "closed" && !window.confirm("Close this requirement? You can't reopen it later.")) return;
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/requirements/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update");
      router.refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  }

  async function saveEdit(e) {
    e.preventDefault();
    if (!editingItem) return;
    setBusyId(editingItem.id);
    setError(null);
    try {
      const res = await fetch(`/api/requirements/${editingItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          board: editingItem.board || "CBSE",
          tuitionType: editingItem.tuitionType || "home",
          mode: editingItem.mode,
          city: editingItem.city,
          locality: editingItem.locality,
          landmark: editingItem.landmark || "",
          preferredDays: editingItem.preferredDays || "",
          preferredTiming: editingItem.preferredTiming || "",
          budgetRupees: editingItem.budgetRupees ? Number(editingItem.budgetRupees) : null,
          description: editingItem.description || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save changes");
      setEditingItem(null);
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (items.length === 0) {
    return (
      <div className="form-card">
        <p style={{ color: "var(--ink-soft)", fontSize: 14 }}>
          No requirements yet. Post one above to start connecting with verified tutors.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {error && <div role="alert" className="form-msg err">{error}</div>}
      {items.map((r) => {
        const st = STATUS_STYLE[r.status] || STATUS_STYLE.open;
        const isEditing = editingItem?.id === r.id;
        return (
          <div key={r.id} className="form-card">
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16.5 }}>
                  {r.className} · {r.subjectName} ({r.board || "CBSE"})
                </div>
                <div style={{ color: "var(--ink-soft)", fontSize: 13.5, marginTop: 4 }}>
                  {r.languageName || "Any language"} · {MODE_LABELS[r.mode] || r.mode} ·{" "}
                  {[r.locality, r.city].filter(Boolean).join(", ")} ·{" "}
                  {r.budgetRupees ? `₹${r.budgetRupees}/hr` : "Budget open"}
                </div>
                {(r.preferredDays || r.preferredTiming) && (
                  <div style={{ color: "var(--ink-soft)", fontSize: 13, marginTop: 2 }}>
                    Schedule: {[r.preferredDays, r.preferredTiming].filter(Boolean).join(" · ")}
                  </div>
                )}
              </div>
              <span style={{ background: st.bg, color: st.fg, fontSize: 12, fontWeight: 700, padding: "4px 10px", borderRadius: 999 }}>
                {st.label}
              </span>
            </div>

            {r.description && !isEditing && (
              <p style={{ fontSize: 14, marginTop: 10, whiteSpace: "pre-wrap" }}>{r.description}</p>
            )}

            {isEditing && (
              <form onSubmit={saveEdit} style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--rule)" }}>
                <div className="grid-2">
                  <div className="field">
                    <label>Board</label>
                    <select value={editingItem.board} onChange={(e) => setEditingItem({ ...editingItem, board: e.target.value })}>
                      {BOARDS.map((b) => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>Tuition Type</label>
                    <select value={editingItem.tuitionType} onChange={(e) => setEditingItem({ ...editingItem, tuitionType: e.target.value })}>
                      {TUITION_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>Mode</label>
                    <select value={editingItem.mode} onChange={(e) => setEditingItem({ ...editingItem, mode: e.target.value })}>
                      <option value="offline">Home Tuition (Offline)</option>
                      <option value="online">Online</option>
                      <option value="both">Both</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Locality</label>
                    <select value={editingItem.locality} onChange={(e) => setEditingItem({ ...editingItem, locality: e.target.value })}>
                      {!ALL_ROHINI_LOCALITIES.includes(editingItem.locality) && (
                        <option value={editingItem.locality}>{editingItem.locality}</option>
                      )}
                      {ALL_ROHINI_LOCALITIES.map((l) => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>Preferred Days</label>
                    <input value={editingItem.preferredDays} onChange={(e) => setEditingItem({ ...editingItem, preferredDays: e.target.value })} maxLength={80} />
                  </div>
                  <div className="field">
                    <label>Preferred Timing</label>
                    <input value={editingItem.preferredTiming} onChange={(e) => setEditingItem({ ...editingItem, preferredTiming: e.target.value })} maxLength={80} />
                  </div>
                  <div className="field">
                    <label>Budget (₹/hr)</label>
                    <input
                      inputMode="numeric"
                      value={editingItem.budgetRupees || ""}
                      onChange={(e) => setEditingItem({ ...editingItem, budgetRupees: e.target.value.replace(/\D/g, "").slice(0, 5) })}
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Description</label>
                  <textarea rows={2} maxLength={500} value={editingItem.description} onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })} />
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={busyId === r.id}>Save Changes</button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditingItem(null)}>Cancel</button>
                </div>
              </form>
            )}

            {r.status !== "closed" && !isEditing && (
              <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
                <button className="btn btn-ghost btn-sm" disabled={busyId === r.id} onClick={() => setEditingItem({ ...r, budgetRupees: r.budgetRupees ? String(r.budgetRupees) : "" })}>
                  Edit
                </button>
                {r.status === "open" ? (
                  <button className="btn btn-ghost btn-sm" disabled={busyId === r.id} onClick={() => setStatus(r.id, "paused")}>
                    Pause
                  </button>
                ) : (
                  <button className="btn btn-ghost btn-sm" disabled={busyId === r.id} onClick={() => setStatus(r.id, "open")}>
                    Resume
                  </button>
                )}
                <button className="btn btn-ghost btn-sm" disabled={busyId === r.id} onClick={() => setStatus(r.id, "closed")}>
                  Close
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
