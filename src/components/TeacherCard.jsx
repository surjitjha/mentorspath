const MODE_LABELS = { online: "Online", offline: "Offline (Home Tuition)", both: "Home & Online" };

export default function TeacherCard({ t, children }) {
  const bio = t.bio.length > 220 ? `${t.bio.slice(0, 220).trim()}…` : t.bio;
  const areaText = [t.locality, t.city].filter(Boolean).join(", ");
  const initials = (t.name || "Tutor")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  return (
    <article className="form-card">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start", minWidth: 0 }}>
          {t.avatarUrl ? (
            <img
              src={t.avatarUrl}
              alt={`${t.name || "Tutor"} profile photo`}
              width={48}
              height={48}
              loading="lazy"
              style={{ width: 48, height: 48, borderRadius: "50%", objectFit: "cover", border: "1.5px solid var(--rule)", flexShrink: 0 }}
            />
          ) : (
            <div
              aria-hidden="true"
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: "var(--paper-deep)",
                color: "var(--ink)",
                border: "1.5px solid var(--rule)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 15,
                flexShrink: 0,
              }}
            >
              {initials || "T"}
            </div>
          )}
          <div style={{ minWidth: 0 }}>
            <h3 style={{ fontWeight: 700, fontSize: 18, marginBottom: 2 }}>{t.name || "Tutor"}</h3>
            <div style={{ fontSize: 14.5, color: "var(--ink)" }}>{t.headline}</div>
            <div style={{ color: "var(--ink-soft)", fontSize: 13.5, marginTop: 4 }}>
              {t.qualification}
              {t.yearsExp > 0 ? ` · ${t.yearsExp} yrs experience` : ""}
            </div>
          </div>
        </div>
        {t.verified ? (
          <span className="badge-verified">✓ Verified Tutor</span>
        ) : (
          <span className="badge-pending">Approved Profile</span>
        )}
      </div>

      {t.subjects?.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
          {t.subjects.map((s) => (
            <span
              key={s.id}
              style={{ border: "1px solid var(--rule)", borderRadius: 999, padding: "4px 12px", fontSize: 13.5, background: "var(--paper)" }}
            >
              {s.name} · <strong>₹{s.rate}/hr</strong>
            </span>
          ))}
        </div>
      )}

      <div style={{ color: "var(--ink-soft)", fontSize: 13.5, marginTop: 12, lineHeight: 1.7 }}>
        {t.classes?.length > 0 && <div><strong>Classes:</strong> {t.classes.join(", ")}</div>}
        {t.mediums?.length > 0 && <div><strong>Medium:</strong> {t.mediums.join(", ")}</div>}
        <div>
          <strong>Mode:</strong> {MODE_LABELS[t.mode] || t.mode}
          {areaText ? ` · ` : ""}
          {areaText && <><strong>Area:</strong> {areaText}</>}
        </div>
        {t.preferredLocations?.length > 0 && (
          <div><strong>Preferred Localities:</strong> {t.preferredLocations.join(", ")}</div>
        )}
        {t.availability && <div><strong>Availability:</strong> {t.availability}</div>}
      </div>

      {bio && <p style={{ fontSize: 14, marginTop: 10, whiteSpace: "pre-wrap", color: "var(--ink-soft)" }}>{bio}</p>}

      {children && (
        <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid var(--rule)" }}>{children}</div>
      )}
    </article>
  );
}
