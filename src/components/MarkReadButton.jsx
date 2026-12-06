"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function MarkReadButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true);
    try {
      await fetch("/api/notifications/read", { method: "POST" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }
  return (
    <button className="btn btn-ghost btn-sm" disabled={busy} onClick={go}>
      {busy ? "Updating..." : "Mark all as read"}
    </button>
  );
}
