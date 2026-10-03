"use client";

export default function SignOutButton() {
  async function handleClick() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin";
  }
  return (
    <button className="btn btn-ghost btn-sm" onClick={handleClick}>
      Sign out
    </button>
  );
}
