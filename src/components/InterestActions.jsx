"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

async function call(url, method, body) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

function useAction() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  async function run(fn) {
    setBusy(true);
    setErr(null);
    try {
      await fn();
      router.refresh();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  return { busy, err, run };
}

const note = { fontSize: 13.5, color: "var(--ink-soft)" };
const okBadge = { background: "var(--green-soft)", color: "var(--green)", fontWeight: 700, fontSize: 13, padding: "4px 10px", borderRadius: 999 };

export function TeacherInterestAction({ requirementId, interest }) {
  const { busy, err, run } = useAction();
  const express = () => run(() => call("/api/interests", "POST", { requirementId }));
  const act = (action) => run(() => call(`/api/interests/${interest.id}`, "PATCH", { action }));

  let body;
  if (!interest || interest.status === "withdrawn") {
    body = (
      <button className="btn btn-primary btn-sm" disabled={busy} onClick={express}>
        I&apos;m interested
      </button>
    );
  } else if (interest.status === "pending" && interest.initiator === "teacher") {
    body = (
      <>
        <span style={note}>Interest sent. Waiting for the parent.</span>
        <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => act("withdraw")}>Withdraw</button>
      </>
    );
  } else if (interest.status === "pending") {
    body = (
      <>
        <span style={{ ...note, color: "var(--ink)", fontWeight: 600 }}>This parent is interested in you</span>
        <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => act("accept")}>Accept</button>
        <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => act("decline")}>Decline</button>
      </>
    );
  } else if (interest.status === "accepted") {
    body = (
      <>
        <span style={okBadge}>Mutual interest ✓</span>
        <a href="/teacher/connections" style={{ fontSize: 13.5, color: "var(--red)" }}>View connection</a>
      </>
    );
  } else {
    body = <span style={note}>This interest was declined.</span>;
  }

  return (
    <div>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>{body}</div>
      {err && <div role="alert" className="form-msg err" style={{ marginTop: 8 }}>{err}</div>}
    </div>
  );
}

export function ParentInterestAction({ teacherId, requirements, interests }) {
  const { busy, err, run } = useAction();
  const byReq = new Map(interests.map((i) => [i.requirementId, i]));
  const eligible = requirements.filter((r) => {
    const i = byReq.get(r.id);
    return !i || i.status === "withdrawn";
  });
  const [sel, setSel] = useState(eligible[0]?.id || "");

  const express = () => run(() => call("/api/interests", "POST", { requirementId: sel, teacherId }));
  const act = (id, action) => run(() => call(`/api/interests/${id}`, "PATCH", { action }));

  const shown = interests.filter((i) => i.status !== "withdrawn");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {shown.map((i) => (
        <div key={i.id} style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ fontSize: 13.5, fontWeight: 600 }}>{i.label}:</span>
          {i.status === "pending" && i.initiator === "parent" && (
            <>
              <span style={note}>Interest sent.</span>
              <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => act(i.id, "withdraw")}>Withdraw</button>
            </>
          )}
          {i.status === "pending" && i.initiator === "teacher" && (
            <>
              <span style={{ ...note, color: "var(--ink)", fontWeight: 600 }}>Teacher is interested</span>
              <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => act(i.id, "accept")}>Accept</button>
              <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => act(i.id, "decline")}>Decline</button>
            </>
          )}
          {i.status === "accepted" && (
            <>
              <span style={okBadge}>Mutual interest ✓</span>
              <a href="/student/connections" style={{ fontSize: 13.5, color: "var(--red)" }}>View connection</a>
            </>
          )}
          {i.status === "declined" && <span style={note}>Declined</span>}
        </div>
      ))}

      {requirements.length === 0 && (
        <span style={note}>
          <a href="/student" style={{ color: "var(--red)" }}>Add a requirement</a> to show interest in teachers.
        </span>
      )}

      {eligible.length > 0 && (
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          {eligible.length > 1 && (
            <select value={sel} onChange={(e) => setSel(e.target.value)} style={{ maxWidth: 260 }} aria-label="Requirement">
              {eligible.map((r) => (
                <option key={r.id} value={r.id}>{r.label}</option>
              ))}
            </select>
          )}
          <button
            className="btn btn-primary btn-sm"
            disabled={busy || !sel}
            onClick={express}
          >
            I&apos;m interested{eligible.length === 1 ? ` (${eligible[0].label})` : ""}
          </button>
        </div>
      )}

      {err && <div role="alert" className="form-msg err">{err}</div>}
    </div>
  );
}
