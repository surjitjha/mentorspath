"use client";

import { useState } from "react";

export default function LogoutButton() {
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });
    } finally {
      window.location.replace("/");
    }
  }

  return (
    <button className="btn btn-ghost btn-sm" onClick={logout} disabled={loading}>
      {loading ? "Logging out..." : "Log out"}
    </button>
  );
}