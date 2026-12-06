"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import SubjectMultiSelect from "@/components/SubjectMultiSelect";
import { ALL_ROHINI_LOCALITIES, CLASS_OPTIONS } from "@/lib/constants";

const MODE_LABELS = { online: "Online", offline: "Home Tuition (Offline)", both: "Home & Online" };
const chip = { display: "inline-flex", alignItems: "center", gap: 6, fontSize: 14, textTransform: "none", letterSpacing: 0, fontWeight: 500, cursor: "pointer" };

export default function TeacherProfileForm({
  initial,
  initialSubjects,
  initialMediums,
  presets,
  locked,
  isApproved = false,
  onCancelEdit = null,
}) {
  const router = useRouter();
  const [f, setF] = useState(initial);
  const [subjects, setSubjects] = useState(initialSubjects);
  const [mediums, setMediums] = useState(initialMediums);
  const [msg, setMsg] = useState(null);
  const [uploadMsg, setUploadMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const english = presets?.english || null;
  const hindi = presets?.hindi || null;
  const coreIds = new Set([english?.id, hindi?.id].filter(Boolean));
  const hasM = (id) => mediums.some((m) => m.id === id);
  const others = mediums.filter((m) => !coreIds.has(m.id));
  const [otherOn, setOtherOn] = useState(initialMediums.some((m) => !coreIds.has(m.id)));

  function toggleCore(p) {
    setMediums(hasM(p.id) ? mediums.filter((m) => m.id !== p.id) : [...mediums, p]);
  }
  function toggleBilingual() {
    if (hasM(english.id) && hasM(hindi.id)) {
      setMediums(mediums.filter((m) => !coreIds.has(m.id)));
    } else {
      const add = [english, hindi].filter((p) => !hasM(p.id));
      setMediums([...mediums, ...add]);
    }
  }
  function setOthers(list) {
    setMediums([...mediums.filter((m) => coreIds.has(m.id)), ...list]);
  }
  function toggleOther() {
    if (otherOn) {
      setOtherOn(false);
      setMediums(mediums.filter((m) => coreIds.has(m.id)));
    } else {
      setOtherOn(true);
    }
  }

  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const toggleClass = (c) =>
    set("classes", f.classes.includes(c) ? f.classes.filter((x) => x !== c) : [...f.classes, c]);
  const toggleLoc = (loc) =>
    set(
      "preferredLocations",
      f.preferredLocations.includes(loc)
        ? f.preferredLocations.filter((x) => x !== loc)
        : [...f.preferredLocations, loc]
    );

  function payload() {
    return {
      fullName: f.fullName,
      headline: f.headline,
      bio: f.bio,
      qualification: f.qualification,
      yearsExp: Number(f.yearsExp) || 0,
      city: f.city,
      locality: f.locality,
      preferredLocations: f.preferredLocations,
      availability: f.availability,
      mode: f.mode,
      classes: f.classes,
      phone: f.phone,
      isVisible: f.isVisible,
      mediumIds: mediums.map((m) => m.id),
      subjects: subjects.map((s) => ({ subjectId: s.id, hourlyRupees: Number(s.rate) || 0 })),
    };
  }

  async function save() {
    const res = await fetch("/api/teacher/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload()),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Could not save");
  }

  async function onSave() {
    setBusy(true);
    setMsg(null);
    try {
      await save();
      setMsg({ ok: true, text: isApproved ? "Profile updated." : "Draft saved." });
      router.refresh();
      if (isApproved && onCancelEdit) onCancelEdit();
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    } finally {
      setBusy(false);
    }
  }

  async function onSubmit() {
    setBusy(true);
    setMsg(null);
    try {
      await save();
      const res = await fetch("/api/teacher/submit", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit");
      router.refresh();
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    } finally {
      setBusy(false);
    }
  }

  async function uploadFile(kind, file) {
    if (!file) return;
    setBusy(true);
    setUploadMsg(null);
    try {
      await save();
      const fd = new FormData();
      fd.append("kind", kind);
      fd.append("file", file);
      const res = await fetch("/api/teacher/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setUploadMsg({ ok: true, text: `${kind === "photo" ? "Photo" : "Certificate"} uploaded securely.` });
      router.refresh();
    } catch (err) {
      setUploadMsg({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="form-card" style={{ opacity: locked ? 0.7 : 1 }}>
      <fieldset disabled={locked || busy} style={{ border: 0, padding: 0, margin: 0 }}>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="fn">Full name</label>
            <input id="fn" maxLength={80} value={f.fullName} onChange={(e) => set("fullName", e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="y">Years of teaching experience</label>
            <input
              id="y"
              inputMode="numeric"
              value={f.yearsExp}
              onChange={(e) => set("yearsExp", e.target.value.replace(/\D/g, "").slice(0, 2))}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="hl">Headline (min 10 chars, e.g. &quot;CBSE Maths tutor in Rohini, 6 yrs exp&quot;)</label>
          <input id="hl" maxLength={100} value={f.headline} onChange={(e) => set("headline", e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="bio">Short introduction / Bio (min 100 chars, no phone/email/links)</label>
          <textarea id="bio" rows={4} maxLength={1500} value={f.bio} onChange={(e) => set("bio", e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="q">Highest qualification</label>
          <input id="q" maxLength={150} value={f.qualification} onChange={(e) => set("qualification", e.target.value)} />
        </div>

        <div className="field">
          <label>Teaching mode</label>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            {Object.entries(MODE_LABELS).map(([k, label]) => (
              <label key={k} style={chip}>
                <input type="radio" name="mode" checked={f.mode === k} onChange={() => set("mode", k)} /> {label}
              </label>
            ))}
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="c">City</label>
            <input id="c" maxLength={60} value={f.city} onChange={(e) => set("city", e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="loc">Primary Locality / Sector</label>
            <input id="loc" maxLength={80} value={f.locality} onChange={(e) => set("locality", e.target.value)} placeholder="e.g. Rohini Sector 15" />
          </div>
        </div>

        <div className="field">
          <label>Preferred Rohini teaching locations</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {ALL_ROHINI_LOCALITIES.slice(0, 18).map((loc) => (
              <label key={loc} style={chip}>
                <input
                  type="checkbox"
                  checked={f.preferredLocations.includes(loc)}
                  onChange={() => toggleLoc(loc)}
                />{" "}
                {loc}
              </label>
            ))}
          </div>
        </div>

        <div className="field">
          <label htmlFor="av">Availability (e.g. &quot;Mon–Sat 4 PM – 8 PM&quot;)</label>
          <input id="av" maxLength={300} value={f.availability} onChange={(e) => set("availability", e.target.value)} />
        </div>

        <div className="field">
          <label>Classes / Academic Levels you teach</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {CLASS_OPTIONS.map((c) => (
              <label key={c} style={chip}>
                <input type="checkbox" checked={f.classes.includes(c)} onChange={() => toggleClass(c)} /> {c}
              </label>
            ))}
          </div>
        </div>

        <div className="field">
          <label>Subjects &amp; expected hourly fee (₹50 – ₹20,000)</label>
          <SubjectMultiSelect
            kind="all"
            withRates
            selected={subjects}
            onChange={setSubjects}
            placeholder="Search subjects (e.g. math, science, accountancy)..."
          />
        </div>

        <div className="field">
          <label>Medium of teaching (select at least one)</label>
          {english && hindi ? (
            <>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginBottom: 8 }}>
                <label style={chip}>
                  <input type="checkbox" checked={hasM(english.id)} onChange={() => toggleCore(english)} /> English
                </label>
                <label style={chip}>
                  <input type="checkbox" checked={hasM(hindi.id)} onChange={() => toggleCore(hindi)} /> Hindi
                </label>
                <label style={chip}>
                  <input type="checkbox" checked={hasM(english.id) && hasM(hindi.id)} onChange={toggleBilingual} /> Bilingual
                </label>
                <label style={chip}>
                  <input type="checkbox" checked={otherOn} onChange={toggleOther} /> Other
                </label>
              </div>
              {otherOn && (
                <SubjectMultiSelect
                  kind="language"
                  selected={others}
                  onChange={setOthers}
                  placeholder="Search other languages..."
                  max={5}
                />
              )}
            </>
          ) : (
            <SubjectMultiSelect
              kind="language"
              selected={mediums}
              onChange={setMediums}
              placeholder="Search languages..."
              max={6}
            />
          )}
        </div>

        <div className="field">
          <label htmlFor="ph">Private mobile number (10 digits, never shown publicly)</label>
          <input
            id="ph"
            inputMode="numeric"
            placeholder="10-digit mobile number"
            value={f.phone}
            onChange={(e) => set("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
          />
        </div>

        <div className="grid-2" style={{ marginBottom: 16 }}>
          <div className="field" style={{ margin: 0 }}>
            <label htmlFor="tphoto">Profile Photograph (JPG/PNG/WEBP, max 2 MB)</label>
            <input
              id="tphoto"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => uploadFile("photo", e.target.files?.[0])}
            />
          </div>
          <div className="field" style={{ margin: 0 }}>
            <label htmlFor="tcert">Qualification / ID Certificate (optional, private, max 5 MB)</label>
            <input
              id="tcert"
              type="file"
              accept="application/pdf,image/jpeg,image/png"
              onChange={(e) => uploadFile("certificate", e.target.files?.[0])}
            />
          </div>
        </div>
        {uploadMsg && (
          <div role="status" className={`form-msg ${uploadMsg.ok ? "ok" : "err"}`} style={{ marginBottom: 14 }}>
            {uploadMsg.text}
          </div>
        )}

        <div className="field" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <input
            id="tvis"
            type="checkbox"
            checked={Boolean(f.isVisible)}
            onChange={(e) => set("isVisible", e.target.checked)}
          />
          <label htmlFor="tvis" style={{ margin: 0, textTransform: "none", letterSpacing: 0, fontWeight: 500 }}>
            Show my approved profile in public tutor search results
          </label>
        </div>

        {!locked && (
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onSave}>
              {isApproved ? "Save changes" : "Save draft"}
            </button>
            {!isApproved && (
              <button type="button" className="btn btn-primary btn-sm" onClick={onSubmit}>
                Submit for verification
              </button>
            )}
            {onCancelEdit && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={onCancelEdit}>
                Cancel
              </button>
            )}
          </div>
        )}
      </fieldset>
      {msg && <div role={msg.ok ? "status" : "alert"} className={`form-msg ${msg.ok ? "ok" : "err"}`}>{msg.text}</div>}
    </div>
  );
}
