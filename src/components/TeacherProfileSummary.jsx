const MODE_LABELS = {
  online: "Online",
  offline: "Home Tuition (Offline)",
  both: "Home & Online",
};

function Row({ label, children }) {
  if (!children || (Array.isArray(children) && children.length === 0)) return null;
  return (
    <div style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: "1px solid var(--rule)", flexWrap: "wrap" }}>
      <div style={{ width: 170, fontSize: 12, fontWeight: 700, color: "var(--ink-muted)", textTransform: "uppercase", letterSpacing: ".04em" }}>
        {label}
      </div>
      <div style={{ flex: 1, minWidth: 180, fontSize: 14.5 }}>{children}</div>
    </div>
  );
}

function maskPhone(p) {
  return p && p.length === 10 ? `${p.slice(0, 2)}XXXXXX${p.slice(-2)}` : "Not set";
}

export default function TeacherProfileSummary({ profile, subjects, mediums, phone }) {
  const isVerified = profile.verificationStatus === "verified";

  return (
    <div className="form-card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
        <div>
          <h2 style={{ fontSize: 20, marginBottom: 4 }}>{profile.headline}</h2>
          <p style={{ color: "var(--ink-soft)", fontSize: 13.5 }}>
            {profile.qualification}
            {profile.yearsExp > 0 ? ` · ${profile.yearsExp} yrs experience` : ""}
          </p>
        </div>
        {isVerified ? (
          <span className="badge-verified">✓ Verified Profile</span>
        ) : (
          <span className="badge-pending">
            {profile.status === "submitted" ? "Pending Admin Review" : "Approved (Unverified Badge)"}
          </span>
        )}
      </div>

      <Row label="About">
        <span style={{ whiteSpace: "pre-wrap" }}>{profile.bio}</span>
      </Row>

      <Row label="Subjects & fees">
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {subjects.map((s) => (
            <div key={s.id}>
              <strong>{s.name}</strong> · ₹{s.rate}/hr
            </div>
          ))}
        </div>
      </Row>

      <Row label="Classes">{profile.classes.join(", ")}</Row>
      <Row label="Medium">{mediums.map((m) => m.name).join(", ")}</Row>
      <Row label="Mode">{MODE_LABELS[profile.mode] || profile.mode}</Row>
      <Row label="Primary Area">{[profile.locality, profile.city].filter(Boolean).join(", ")}</Row>
      {profile.preferredLocations?.length > 0 && (
        <Row label="Preferred Sectors">{profile.preferredLocations.join(", ")}</Row>
      )}
      <Row label="Availability">{profile.availability}</Row>
      <Row label="Visibility">{profile.isVisible ? "Visible in search" : "Hidden from search"}</Row>
      <Row label="Mobile (private)">{maskPhone(phone)}</Row>
      {profile.certificatePaths?.length > 0 && (
        <Row label="Certificates">{profile.certificatePaths.length} file(s) uploaded for verification</Row>
      )}
    </div>
  );
}
