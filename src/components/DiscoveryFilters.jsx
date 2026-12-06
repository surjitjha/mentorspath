"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import SubjectMultiSelect from "@/components/SubjectMultiSelect";
import { ALL_ROHINI_LOCALITIES, CLASS_OPTIONS } from "@/lib/constants";

export default function DiscoveryFilters({ variant, initial, initialSubject, initialLang }) {
  const router = useRouter();
  const [cls, setCls] = useState(initial.class || "");
  const [subject, setSubject] = useState(initialSubject ? [initialSubject] : []);
  const [lang, setLang] = useState(initialLang ? [initialLang] : []);
  const [mode, setMode] = useState(initial.mode || "");
  const [city, setCity] = useState(initial.city || "");
  const [locality, setLocality] = useState(initial.locality || "");
  const [rate, setRate] = useState(initial.rate ? String(initial.rate) : "");

  const rateLabel = variant === "teachers" ? "Max rate per hour (₹)" : "Minimum budget per hour (₹)";

  function apply(e) {
    e.preventDefault();
    const p = new URLSearchParams();
    if (cls) p.set("class", cls);
    if (subject[0]) p.set("subject", subject[0].id);
    if (lang[0]) p.set("lang", lang[0].id);
    if (mode) p.set("mode", mode);
    if (city.trim()) p.set("city", city.trim());
    if (locality.trim()) p.set("locality", locality.trim());
    if (rate) p.set("rate", rate);
    const qs = p.toString();
    router.push(window.location.pathname + (qs ? `?${qs}` : ""));
  }

  function clearAll() {
    setCls("");
    setSubject([]);
    setLang([]);
    setMode("");
    setCity("");
    setLocality("");
    setRate("");
    router.push(window.location.pathname);
  }

  return (
    <form className="form-card" onSubmit={apply} style={{ marginBottom: 16 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
        <div className="field" style={{ margin: 0 }}>
          <label htmlFor="fc">Class</label>
          <select id="fc" value={cls} onChange={(e) => setCls(e.target.value)}>
            <option value="">Any class</option>
            {CLASS_OPTIONS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label htmlFor="fm">Mode</label>
          <select id="fm" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="">Any mode</option>
            <option value="offline">Home Tuition (Offline)</option>
            <option value="online">Online</option>
          </select>
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label htmlFor="floc">Rohini Sector / Locality</label>
          <select id="floc" value={locality} onChange={(e) => setLocality(e.target.value)}>
            <option value="">Any locality</option>
            {ALL_ROHINI_LOCALITIES.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label htmlFor="fcity">City</label>
          <input id="fcity" maxLength={60} value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Delhi" />
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label htmlFor="fr">{rateLabel}</label>
          <input id="fr" inputMode="numeric" value={rate}
            onChange={(e) => setRate(e.target.value.replace(/\D/g, "").slice(0, 5))} />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14, marginTop: 14 }}>
        <div className="field" style={{ margin: 0 }}>
          <label>Subject</label>
          <SubjectMultiSelect kind="all" selected={subject} onChange={setSubject} max={1} placeholder="Search subject..." />
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label>Language</label>
          <SubjectMultiSelect kind="language" selected={lang} onChange={setLang} max={1} placeholder="Search language..." />
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
        <button className="btn btn-primary btn-sm">Apply filters</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={clearAll}>Clear</button>
      </div>
    </form>
  );
}
