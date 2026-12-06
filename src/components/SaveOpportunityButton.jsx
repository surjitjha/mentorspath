"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SaveOpportunityButton({ requirementId, initialSaved }) {
  const router = useRouter();
  const [saved, setSaved] = useState(Boolean(initialSaved));
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    try {
      const res = await fetch("/api/teacher/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requirementId, save: !saved }),
      });
      if (res.ok) {
        setSaved(!saved);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={toggle}>
      {saved ? "★ Saved" : "☆ Save"}
    </button>
  );
}
