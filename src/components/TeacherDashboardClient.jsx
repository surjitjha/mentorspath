"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import TeacherProfileForm from "@/components/TeacherProfileForm";
import TeacherProfileSummary from "@/components/TeacherProfileSummary";

export default function TeacherDashboardClient({
  profile,
  initial,
  subjects,
  mediums,
  presets,
  phone,
  status,
  assignedLeads,
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(status === "draft" || status === "rejected");
  const [isVisible, setIsVisible] = useState(Boolean(profile?.isVisible ?? true));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  async function toggleVisibility() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/teacher/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isVisible: !isVisible }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update visibility");
      setIsVisible(data.isVisible);
      router.refresh();
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function respondAssignment(id, nextStatus) {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/teacher/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error("Could not update lead response");
      router.refresh();
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {msg && <div role="alert" className={`form-msg ${msg.ok ? "ok" : "err"}`}>{msg.text}</div>}

      {status === "approved" && (
        <div className="form-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div>
            <strong>Profile Visibility:</strong> {isVisible ? "Visible to parents in tutor search" : "Hidden from search"}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={toggleVisibility}>
              {isVisible ? "Hide Profile" : "Make Visible"}
            </button>
            {!editing && (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setEditing(true)}>
                Edit Profile
              </button>
            )}
            <a href="/reset-password" className="btn btn-ghost btn-sm">Change Password</a>
          </div>
        </div>
      )}

      {editing ? (
        <TeacherProfileForm
          initial={initial}
          initialSubjects={subjects}
          initialMediums={mediums}
          presets={presets}
          locked={status === "submitted" || status === "suspended"}
          isApproved={status === "approved"}
          onCancelEdit={status === "approved" ? () => setEditing(false) : null}
        />
      ) : (
        <TeacherProfileSummary
          profile={profile}
          subjects={subjects}
          mediums={mediums}
          phone={phone}
        />
      )}

      {assignedLeads?.length > 0 && (
        <section style={{ padding: 0 }}>
          <h2 style={{ fontSize: 19, marginBottom: 10 }}>Admin-Assigned Tuition Leads ({assignedLeads.length})</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {assignedLeads.map((a) => (
              <div key={a.id} className="form-card">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                  <div>
                    <strong>{a.lead.leadCode || "Enquiry"}</strong> · {a.lead.studentClass} {a.lead.subjectName}
                  </div>
                  <span className={`pill ${a.status}`}>{a.status}</span>
                </div>
                <div style={{ fontSize: 13.5, color: "var(--ink-soft)", marginTop: 6 }}>
                  Locality: {[a.lead.locality, a.lead.city].filter(Boolean).join(", ")} · Mode: {a.lead.mode}
                  {a.lead.budgetText ? ` · Budget: ${a.lead.budgetText}` : ""}
                </div>
                {a.note && <p style={{ fontSize: 13.5, marginTop: 6 }}>Admin note: {a.note}</p>}
                {a.status === "assigned" && (
                  <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                    <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => respondAssignment(a.id, "accepted")}>
                      Accept Lead
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => respondAssignment(a.id, "declined")}>
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
