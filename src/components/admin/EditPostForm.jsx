"use client";

import { useState } from "react";

export default function EditPostForm({ post }) {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    const form = e.target;
    const data = {
      id: post.id,
      title: form.title.value,
      excerpt: form.excerpt.value,
      content: form.content.value,
      published: form.published.checked,
    };

    try {
      const res = await fetch("/api/admin/posts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Could not update post");
      setMsg({ ok: true, text: "Post updated successfully!" });
      setTimeout(function () {
        window.location.href = "/admin/dashboard";
      }, 1000);
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="form-card" onSubmit={handleSubmit} style={{ maxWidth: 640 }}>
      <h3 style={{ fontSize: 17, marginBottom: 6 }}>Edit Blog Post</h3>
      <p style={{ fontSize: 12.5, color: "var(--ink-faint)", marginBottom: 16 }}>
        URL (<code>/blog/{post.slug}</code>) stays the same even if you change the title.
      </p>

      <div className="field">
        <label htmlFor="title">Title</label>
        <input id="title" name="title" required defaultValue={post.title} />
      </div>

      <div className="field">
        <label htmlFor="excerpt">Short excerpt</label>
        <input id="excerpt" name="excerpt" required defaultValue={post.excerpt} />
      </div>

      <div className="field">
        <label htmlFor="content">Full content (Markdown)</label>
        <textarea id="content" name="content" required rows={16} defaultValue={post.content} />
      </div>

      <div className="field" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <input id="published" name="published" type="checkbox" defaultChecked={post.published} style={{ width: "auto" }} />
        <label htmlFor="published" style={{ margin: 0, textTransform: "none" }}>Published</label>
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Saving..." : "Save Changes"}
        </button>
        <a href="/admin/dashboard" className="btn btn-ghost">Cancel</a>
      </div>
      {msg && <div className={"form-msg " + (msg.ok ? "ok" : "err")}>{msg.text}</div>}
    </form>
  );
}