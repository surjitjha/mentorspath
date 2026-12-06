
"use client";

import { useEffect, useRef, useState } from "react";

export default function SubjectMultiSelect({
  kind = "all",
  selected,
  onChange,
  withRates = false,
  placeholder = "Search subjects...",
  max = 8,
}) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/subjects/search?q=${encodeURIComponent(q)}&kind=${kind}`,
          { signal: ctrl.signal }
        );
        const data = await res.json();
        setResults(data.subjects || []);
      } catch {
        // abort ya network error: ignore
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q, open, kind]);

  useEffect(() => {
    function onDoc(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const chosen = new Set(selected.map((s) => s.id));
  const options = results.filter((r) => !chosen.has(r.id));

  function add(s) {
    if (chosen.has(s.id) || selected.length >= max) return;
    onChange([...selected, { id: s.id, name: s.name, category: s.category, rate: withRates ? "" : undefined }]);
    setQ("");
  }
  function remove(id) {
    onChange(selected.filter((s) => s.id !== id));
  }
  function setRate(id, v) {
    onChange(selected.map((s) => (s.id === id ? { ...s, rate: v.replace(/\D/g, "").slice(0, 5) } : s)));
  }

  return (
    <div ref={boxRef} style={{ position: "relative" }}>
      {selected.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 10 }}>
          {selected.map((s) => (
            <div
              key={s.id}
              style={{
                display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap",
                border: "1px solid var(--rule)", borderRadius: 10, padding: "8px 12px", background: "#fff",
              }}
            >
              <span style={{ fontWeight: 600, fontSize: 14, flex: 1, minWidth: 120 }}>{s.name}</span>
              {withRates && (
                <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 14 }}>
                  ₹
                  <input
                    inputMode="numeric"
                    placeholder="rate"
                    aria-label={`Hourly rate for ${s.name}`}
                    style={{ width: 84 }}
                    value={s.rate ?? ""}
                    onChange={(e) => setRate(s.id, e.target.value)}
                  />
                  /hr
                </span>
              )}
              <button
                type="button"
                aria-label={`Remove ${s.name}`}
                onClick={() => remove(s.id)}
                style={{ border: 0, background: "transparent", fontSize: 18, cursor: "pointer", color: "var(--ink-soft)" }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <input
        value={q}
        placeholder={selected.length >= max ? `Max ${max} selected` : placeholder}
        disabled={selected.length >= max}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        autoComplete="off"
      />

      {open && selected.length < max && (
        <div
          style={{
            position: "absolute", left: 0, right: 0, zIndex: 20, marginTop: 4, maxHeight: 240, overflowY: "auto",
            background: "#fff", border: "1px solid var(--rule)", borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,.12)",
          }}
        >
          {loading && options.length === 0 && <div style={{ padding: 12, fontSize: 13 }}>Searching...</div>}
          {!loading && options.length === 0 && <div style={{ padding: 12, fontSize: 13 }}>No match found.</div>}
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => add(o)}
              style={{
                display: "flex", justifyContent: "space-between", width: "100%", textAlign: "left",
                padding: "10px 12px", border: 0, background: "transparent", cursor: "pointer", fontSize: 14,
              }}
            >
              <span>{o.name}</span>
              <span style={{ color: "var(--ink-soft)", fontSize: 12 }}>{o.category}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}