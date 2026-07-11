"use client";

import { useState } from "react";

export default function PostForm() {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    const form = e.target;
    const data = {
      title: form.title.value,
      excerpt: form.excerpt.value,
      content: form.content.value,
      published: form.published.checked,
    };

    try {
      const res = await fetch("/api/admin/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Could not create post");
      setMsg({ ok: true, text: "Post published: /blog/" + result.post.slug });
      form.reset();
      setTimeout(function () {
        window.location.reload();
      }, 1000);
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <h3 style={{ fontSize: 17, marginBottom: 6 }}>Write New Blog Post</h3>
      <p style={{ fontSize: 12.5, color: "var(--ink-faint)", marginBottom: 16 }}>
        Use <code>## Heading</code> for section headings and <code>**text**</code> for bold, on their own lines.
      </p>

      <div className="field">
        <label htmlFor="title">Title</label>
        <input id="title" name="title" required placeholder="e.g. 5 Tips to Ace Your IGNOU Assignment" />
      </div>

      <div className="field">
        <label htmlFor="excerpt">Short excerpt (shown in blog list)</label>
        <input id="excerpt" name="excerpt" required placeholder="One or two sentences summarising the post" />
      </div>

      <div className="field">
        <label htmlFor="content">Full content (Markdown)</label>
        <textarea
          id="content"
          name="content"
          required
          rows={12}
          placeholder={"Write your intro paragraph here.\n\n## First Section Heading\n\nSection content here.\n\n## Second Section Heading\n\nMore content here."}
        />
      </div>

      <div className="field" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <input id="published" name="published" type="checkbox" defaultChecked style={{ width: "auto" }} />
        <label htmlFor="published" style={{ margin: 0, textTransform: "none" }}>Publish immediately</label>
      </div>

      <button className="btn btn-primary btn-block" disabled={loading}>
        {loading ? "Publishing..." : "Publish Post"}
      </button>
      {msg && <div className={"form-msg " + (msg.ok ? "ok" : "err")}>{msg.text}</div>}
    </form>
  );
}