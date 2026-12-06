"use client";

import { useState } from "react";

export default function SignOutButton() {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });
    } finally {
      window.location.replace("/admin");
    }
  }

  return (
    <button className="btn btn-ghost btn-sm" onClick={handleClick} disabled={loading}>
      {loading ? "Signing out..." : "Sign out"}
    </button>
  );
}
