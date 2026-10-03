"use client";

export default function DeletePostButton({ postId, postTitle }) {
  async function handleDelete() {
    var confirmed = window.confirm('Delete "' + postTitle + '"? This cannot be undone.');
    if (!confirmed) return;

    var res = await fetch("/api/admin/posts?id=" + postId, { method: "DELETE" });
    if (res.ok) {
      window.location.reload();
    } else {
      alert("Could not delete post.");
    }
  }

  return (
    <button className="btn btn-ghost btn-sm" onClick={handleDelete} style={{ padding: "5px 12px", fontSize: 12 }}>
      Delete
    </button>
  );
}