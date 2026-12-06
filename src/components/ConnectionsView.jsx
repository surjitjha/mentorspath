"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import UnlockContact from "@/components/UnlockContact";

const STATUS_LABEL = { declined: "Declined", withdrawn: "Withdrawn" };

export default function ConnectionsView({ sections, emptyText, creditLabel }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);

  async function act(id, action) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/interests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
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

  const visible = sections.filter((s) => s.items.length > 0);
  if (visible.length === 0) {
    return (
      <div className="form-card">
        <p style={{ fontSize: 14, color: "var(--ink-soft)" }}>{emptyText}</p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {error && <div role="alert" className="form-msg err">{error}</div>}
      {visible.map((s) => (
        <section key={s.key} style={{ padding: 0 }}>
          <h2 style={{ fontSize: 18, marginBottom: 4 }}>
            {s.title} ({s.items.length})
          </h2>
          {s.note && <p style={{ color: "var(--ink-soft)", fontSize: 13.5, marginBottom: 10 }}>{s.note}</p>}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {s.items.map((it) => (
              <div key={it.id} className="form-card">
                <div style={{ fontWeight: 700, fontSize: 15.5 }}>{it.title}</div>
                <div style={{ color: "var(--ink-soft)", fontSize: 13.5, marginTop: 6, lineHeight: 1.7 }}>
                  {it.lines.map((l, i) => (
                    <div key={i}>{l}</div>
                  ))}
                </div>
                {it.description && <p style={{ fontSize: 14, marginTop: 8, whiteSpace: "pre-wrap" }}>{it.description}</p>}

                <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 12, flexWrap: "wrap" }}>
                  {s.key === "incoming" && (
                    <>
                      <button className="btn btn-primary btn-sm" disabled={busyId === it.id} onClick={() => act(it.id, "accept")}>
                        Accept
                      </button>
                      <button className="btn btn-ghost btn-sm" disabled={busyId === it.id} onClick={() => act(it.id, "decline")}>
                        Decline
                      </button>
                    </>
                  )}
                  {s.key === "sent" && (
                    <button className="btn btn-ghost btn-sm" disabled={busyId === it.id} onClick={() => act(it.id, "withdraw")}>
                      Withdraw
                    </button>
                  )}
                  {s.key === "mutual" && (
                    <UnlockContact interestId={it.id} unlocked={Boolean(it.unlocked)} creditLabel={creditLabel} />
                  )}
                  {s.key === "closed" && (
                    <span style={{ fontSize: 13.5, color: "var(--ink-soft)" }}>{STATUS_LABEL[it.status] || it.status}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
