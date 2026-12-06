const MODE_LABELS = { online: "Online", offline: "Offline", both: "Online & Offline" };

export default function RequirementCard({ r, children }) {
  const posted = new Date(r.postedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="form-card">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 17 }}>
            {r.className} · {r.subjectName}
          </div>
          <div style={{ color: "var(--ink-soft)", fontSize: 13, marginTop: 4 }}>Posted by a parent · {posted}</div>
        </div>
        <span style={{ fontWeight: 700, fontSize: 15, whiteSpace: "nowrap" }}>
          {r.budgetRupees ? `₹${r.budgetRupees}/hr` : "Budget open"}
        </span>
      </div>

      <div style={{ color: "var(--ink-soft)", fontSize: 13.5, marginTop: 10, lineHeight: 1.7 }}>
        <div><strong>Language:</strong> {r.languageName || "Any"}</div>
        <div>
          <strong>Mode:</strong> {MODE_LABELS[r.mode] || r.mode} · <strong>Location:</strong>{" "}
          {[r.locality, r.city].filter(Boolean).join(", ")}
        </div>
      </div>

      {r.description && <p style={{ fontSize: 14, marginTop: 10, whiteSpace: "pre-wrap" }}>{r.description}</p>}

      {children && (
        <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid var(--rule)" }}>{children}</div>
      )}
    </div>
  );
}