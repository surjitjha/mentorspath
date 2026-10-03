"use client";

import { useState } from "react";

export default function ProductForm() {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    const form = new FormData(e.target);
    try {
      const res = await fetch("/api/admin/products", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not add product");
      setMsg({ ok: true, text: `Added "${data.product.title}" successfully.` });
      e.target.reset();
      setTimeout(() => window.location.reload(), 900);
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <h3 style={{ fontSize: 17, marginBottom: 14 }}>Add New Product</h3>
      <div className="field">
        <label htmlFor="code">Course code</label>
        <input id="code" name="code" required placeholder="e.g. BEGC-132" />
      </div>
      <div className="field">
        <label htmlFor="title">Title</label>
        <input id="title" name="title" required placeholder="e.g. British Poetry — Solved Assignment" />
      </div>
      <div className="field">
        <label htmlFor="category">Category</label>
        <select id="category" name="category" defaultValue="assignment">
          <option value="assignment">Solved Assignment</option>
          <option value="notes">Notes</option>
          <option value="course">Recorded Course</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="price">Price (₹)</label>
        <input id="price" name="price" type="number" step="1" required placeholder="149" />
      </div>
      <div className="field">
        <label htmlFor="mrp">Strikethrough MRP (₹) — optional</label>
        <input id="mrp" name="mrp" type="number" step="1" placeholder="199" />
      </div>
      <div className="field">
        <label htmlFor="pdf">PDF file</label>
        <input id="pdf" name="pdf" type="file" accept="application/pdf" required />
      </div>
      <div className="field" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <input id="featured" name="featured" type="checkbox" style={{ width: "auto" }} />
        <label htmlFor="featured" style={{ margin: 0, textTransform: "none" }}>Mark as Bestseller</label>
      </div>
      <button className="btn btn-primary btn-block" disabled={loading}>
        {loading ? "Uploading..." : "Add Product"}
      </button>
      {msg && <div className={`form-msg ${msg.ok ? "ok" : "err"}`}>{msg.text}</div>}
    </form>
  );
}
