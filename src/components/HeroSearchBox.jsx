"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ALL_ROHINI_LOCALITIES, CLASS_OPTIONS } from "@/lib/constants";

export default function HeroSearchBox() {
  const router = useRouter();
  const [locality, setLocality] = useState("");
  const [q, setQ] = useState("");
  const [cls, setCls] = useState("");

  function onSubmit(e) {
    e.preventDefault();
    const p = new URLSearchParams();
    if (locality) p.set("locality", locality);
    if (q.trim()) p.set("q", q.trim());
    if (cls) p.set("class", cls);
    const qs = p.toString();
    router.push(`/find-tutors${qs ? `?${qs}` : ""}`);
  }

  return (
    <form className="search-panel" onSubmit={onSubmit} aria-label="Search home tutors in Rohini">
      <h2>Search Home Tutors in Rohini</h2>
      <p className="sub">Filter verified tutor profiles by sector, subject, and class level.</p>

      <div className="field">
        <label htmlFor="hs-loc">Locality / Rohini Sector</label>
        <select id="hs-loc" value={locality} onChange={(e) => setLocality(e.target.value)}>
          <option value="">All Rohini &amp; Nearby Sectors</option>
          {ALL_ROHINI_LOCALITIES.map((loc) => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="hs-sub">Subject</label>
        <input
          id="hs-sub"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="e.g. Maths, Science, Accountancy, English"
          maxLength={60}
        />
      </div>

      <div className="field">
        <label htmlFor="hs-cls">Class / Academic Level</label>
        <select id="hs-cls" value={cls} onChange={(e) => setCls(e.target.value)}>
          <option value="">Any Class / Level</option>
          {CLASS_OPTIONS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button type="submit" className="btn btn-primary btn-block">
          Find Suitable Tutors
        </button>
      </div>
    </form>
  );
}
