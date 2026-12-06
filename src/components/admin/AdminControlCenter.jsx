"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LEAD_STATUSES } from "@/lib/constants";
import ProductForm from "@/components/admin/ProductForm";
import PostForm from "@/components/admin/PostForm";
import DeletePostButton from "@/components/admin/DeletePostButton";

const TABS = [
  { key: "leads", label: "Leads CRM" },
  { key: "teachers", label: "Teacher Verification" },
  { key: "users", label: "Students & Users" },
  { key: "content", label: "Subjects, Blog & Store" },
  { key: "audit", label: "Audit Logs" },
];

export default function AdminControlCenter({
  leads,
  teachers,
  approvedTeachers,
  users,
  subjects,
  posts,
  products,
  orders,
  auditLogs,
}) {
  const router = useRouter();
  const [tab, setTab] = useState("leads");
  const [busyKey, setBusyKey] = useState(null);
  const [msg, setMsg] = useState(null);
  const [teacherFilter, setTeacherFilter] = useState("all");
  const [leadFilter, setLeadFilter] = useState("all");
  const [userSearch, setUserSearch] = useState("");
  const [notes, setNotes] = useState({});
  const [assignPick, setAssignPick] = useState({});
  const [subForm, setSubForm] = useState({ name: "", category: "School", kind: "subject" });

  async function apiCall(key, url, method, body) {
    setBusyKey(key);
    setMsg(null);
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");
      setMsg({ ok: true, text: "Updated successfully." });
      router.refresh();
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setBusyKey(null);
    }
  }

  const filteredTeachers = teachers.filter((t) => teacherFilter === "all" || t.status === teacherFilter);
  const filteredLeads = leads.filter((l) => leadFilter === "all" || l.status === leadFilter);
  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.phone || "").includes(q)
    );
  });

  return (
    <div>
      <div className="filter-row" style={{ marginLeft: 0, marginRight: 0, paddingLeft: 0, paddingRight: 0 }}>
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`filter-tab ${tab === t.key ? "active" : ""}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {msg && (
        <div role={msg.ok ? "status" : "alert"} className={`form-msg ${msg.ok ? "ok" : "err"}`} style={{ marginBottom: 16 }}>
          {msg.text}
        </div>
      )}

      {/* 1. LEADS CRM */}
      {tab === "leads" && (
        <div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14, alignItems: "center" }}>
            <strong style={{ fontSize: 13.5 }}>Filter status:</strong>
            <select
              value={leadFilter}
              onChange={(e) => setLeadFilter(e.target.value)}
              className="input-base"
              style={{ width: "auto", minHeight: 36, padding: "6px 12px" }}
            >
              <option value="all">All Leads ({leads.length})</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {filteredLeads.map((l) => (
              <div key={l.id} className="form-card">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>
                      {l.leadCode || l.id} · {l.name} ({l.phone})
                    </div>
                    <div style={{ fontSize: 13.5, color: "var(--ink-soft)", marginTop: 4 }}>
                      {l.studentClass} {l.subjectName ? `· ${l.subjectName}` : ""} {l.board ? `(${l.board})` : ""} ·{" "}
                      {l.tuitionType} / {l.mode} · {[l.locality, l.city].filter(Boolean).join(", ")}
                    </div>
                    {(l.preferredDays || l.preferredTiming || l.budgetText) && (
                      <div style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: 2 }}>
                        {[l.preferredDays, l.preferredTiming, l.budgetText].filter(Boolean).join(" · ")}
                      </div>
                    )}
                    {l.landmark && (
                      <div style={{ fontSize: 12.5, color: "var(--ink-muted)", marginTop: 2 }}>
                        Private landmark: {l.landmark}
                      </div>
                    )}
                    {l.message && <p style={{ fontSize: 13.5, marginTop: 6 }}>{l.message}</p>}
                    {(l.landingPage || l.utmSource) && (
                      <div style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 4 }}>
                        Source: {l.landingPage || "/"} {l.utmSource ? `· utm_source=${l.utmSource}` : ""}
                      </div>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {l.isDuplicate && <span className="pill duplicate">Possible Duplicate</span>}
                    <span className={`pill ${l.status}`}>{l.status}</span>
                  </div>
                </div>

                {l.assignments?.length > 0 && (
                  <div style={{ fontSize: 13, marginTop: 8, color: "var(--ink-soft)" }}>
                    <strong>Assigned tutors:</strong>{" "}
                    {l.assignments.map((a) => `${a.teacherName} (${a.status})`).join(", ")}
                  </div>
                )}

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--rule)", alignItems: "center" }}>
                  <select
                    aria-label="Update lead status"
                    defaultValue={l.status}
                    onChange={(e) => apiCall(`lead-st-${l.id}`, `/api/admin/leads/${l.id}`, "PATCH", { status: e.target.value })}
                    className="input-base"
                    style={{ width: "auto", minHeight: 36, padding: "6px 10px", fontSize: 13.5 }}
                  >
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>

                  <select
                    aria-label="Assign teacher"
                    value={assignPick[l.id] || ""}
                    onChange={(e) => setAssignPick((p) => ({ ...p, [l.id]: e.target.value }))}
                    className="input-base"
                    style={{ width: "auto", minHeight: 36, padding: "6px 10px", fontSize: 13.5, maxWidth: 220 }}
                  >
                    <option value="">Select approved tutor...</option>
                    {approvedTeachers.map((t) => (
                      <option key={t.userId} value={t.userId}>
                        {t.fullName} ({t.locality || t.city})
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={!assignPick[l.id] || busyKey === `lead-asg-${l.id}`}
                    onClick={() =>
                      apiCall(`lead-asg-${l.id}`, `/api/admin/leads/${l.id}`, "PATCH", {
                        assignTeacherId: assignPick[l.id],
                        note: notes[`lead-${l.id}`] || "",
                      })
                    }
                  >
                    Assign Tutor
                  </button>

                  <input
                    aria-label="Follow-up note"
                    placeholder="Internal note..."
                    value={notes[`lead-${l.id}`] || ""}
                    onChange={(e) => setNotes((n) => ({ ...n, [`lead-${l.id}`]: e.target.value }))}
                    className="input-base"
                    style={{ flex: 1, minWidth: 160, minHeight: 36, padding: "6px 10px", fontSize: 13.5 }}
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={!notes[`lead-${l.id}`] || busyKey === `lead-nt-${l.id}`}
                    onClick={() =>
                      apiCall(`lead-nt-${l.id}`, `/api/admin/leads/${l.id}`, "PATCH", {
                        note: notes[`lead-${l.id}`],
                      })
                    }
                  >
                    Add Note
                  </button>
                </div>
              </div>
            ))}
            {filteredLeads.length === 0 && (
              <div className="form-card"><p style={{ color: "var(--ink-soft)" }}>No leads in this status.</p></div>
            )}
          </div>
        </div>
      )}

      {/* 2. TEACHER VERIFICATION & MANAGEMENT */}
      {tab === "teachers" && (
        <div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
            {["all", "submitted", "approved", "rejected", "suspended", "draft"].map((st) => (
              <button
                key={st}
                type="button"
                className={`btn btn-sm ${teacherFilter === st ? "btn-primary" : "btn-ghost"}`}
                onClick={() => setTeacherFilter(st)}
              >
                {st} ({st === "all" ? teachers.length : teachers.filter((t) => t.status === st).length})
              </button>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {filteredTeachers.map((t) => (
              <div key={t.userId} className="form-card">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16.5 }}>
                      {t.fullName || "Unnamed Teacher"} · {t.email}
                    </div>
                    <div style={{ fontSize: 14, marginTop: 2 }}>{t.headline || "No headline yet"}</div>
                    <div style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: 4 }}>
                      {t.qualification || "—"} · {t.yearsExp} yrs · Mode: {t.mode} · Area: {[t.locality, t.city].filter(Boolean).join(", ")}
                    </div>
                    {t.phone && <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>Phone: {t.phone}</div>}
                    {t.subjects?.length > 0 && (
                      <div style={{ fontSize: 13, marginTop: 4 }}>
                        <strong>Subjects:</strong> {t.subjects.join(", ")}
                      </div>
                    )}
                    {t.certificatePaths?.length > 0 && (
                      <div style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
                        {t.certificatePaths.map((_, idx) => (
                          <a
                            key={idx}
                            href={`/api/admin/teachers/${t.userId}?doc=${idx}`}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-ghost btn-sm"
                          >
                            View Document #{idx + 1}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "flex-start" }}>
                    <span className={`pill ${t.status}`}>{t.status}</span>
                    <span className={`pill ${t.verificationStatus}`}>{t.verificationStatus}</span>
                  </div>
                </div>

                {t.bio && <p style={{ fontSize: 13.5, color: "var(--ink-soft)", marginTop: 8 }}>{t.bio}</p>}

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--rule)", alignItems: "center" }}>
                  <input
                    aria-label="Review note"
                    placeholder="Optional admin note / rejection reason..."
                    value={notes[`t-${t.userId}`] || ""}
                    onChange={(e) => setNotes((n) => ({ ...n, [`t-${t.userId}`]: e.target.value }))}
                    className="input-base"
                    style={{ flex: 1, minWidth: 180, minHeight: 36, padding: "6px 10px", fontSize: 13.5 }}
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={busyKey === `tv-${t.userId}`}
                    onClick={() =>
                      apiCall(`tv-${t.userId}`, `/api/admin/teachers/${t.userId}`, "PATCH", {
                        action: "approve_verify",
                        note: notes[`t-${t.userId}`] || "",
                      })
                    }
                  >
                    Approve &amp; Verify
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={busyKey === `ta-${t.userId}`}
                    onClick={() =>
                      apiCall(`ta-${t.userId}`, `/api/admin/teachers/${t.userId}`, "PATCH", {
                        action: "approve_only",
                        note: notes[`t-${t.userId}`] || "",
                      })
                    }
                  >
                    Approve Only
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={busyKey === `tr-${t.userId}`}
                    onClick={() =>
                      apiCall(`tr-${t.userId}`, `/api/admin/teachers/${t.userId}`, "PATCH", {
                        action: "reject",
                        note: notes[`t-${t.userId}`] || "",
                      })
                    }
                  >
                    Reject
                  </button>
                  {t.status !== "suspended" ? (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={busyKey === `ts-${t.userId}`}
                      onClick={() =>
                        apiCall(`ts-${t.userId}`, `/api/admin/teachers/${t.userId}`, "PATCH", {
                          action: "suspend",
                          note: notes[`t-${t.userId}`] || "",
                        })
                      }
                    >
                      Suspend
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={busyKey === `tact-${t.userId}`}
                      onClick={() =>
                        apiCall(`tact-${t.userId}`, `/api/admin/teachers/${t.userId}`, "PATCH", {
                          action: "reactivate",
                          note: notes[`t-${t.userId}`] || "",
                        })
                      }
                    >
                      Reactivate
                    </button>
                  )}
                </div>
              </div>
            ))}
            {filteredTeachers.length === 0 && (
              <div className="form-card"><p style={{ color: "var(--ink-soft)" }}>No teachers found for this filter.</p></div>
            )}
          </div>
        </div>
      )}

      {/* 3. STUDENTS & USERS */}
      {tab === "users" && (
        <div>
          <div style={{ marginBottom: 14 }}>
            <input
              aria-label="Search users"
              placeholder="Search users by name, email, or phone..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="input-base"
              style={{ maxWidth: 360 }}
            />
          </div>
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr><th>Name</th><th>Email</th><th>Role / Type</th><th>Phone</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td>{u.fullName || "—"}</td>
                    <td>{u.email}</td>
                    <td>{u.role} ({u.accountType})</td>
                    <td>{u.phone || "—"}</td>
                    <td><span className={`pill ${u.status}`}>{u.status}</span></td>
                    <td>
                      {u.role !== "admin" && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          disabled={busyKey === `u-${u.id}`}
                          onClick={() =>
                            apiCall(`u-${u.id}`, `/api/admin/users/${u.id}`, "PATCH", {
                              status: u.status === "active" ? "suspended" : "active",
                            })
                          }
                        >
                          {u.status === "active" ? "Suspend" : "Activate"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. SUBJECTS, BLOG & STORE */}
      {tab === "content" && (
        <div className="admin-grid">
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="form-card">
              <h3 style={{ fontSize: 17, marginBottom: 12 }}>Add Subject / Language</h3>
              <div className="field">
                <label htmlFor="sub-name">Name</label>
                <input id="sub-name" value={subForm.name} onChange={(e) => setSubForm((s) => ({ ...s, name: e.target.value }))} placeholder="e.g. Applied Mathematics" />
              </div>
              <div className="field">
                <label htmlFor="sub-cat">Category</label>
                <input id="sub-cat" value={subForm.category} onChange={(e) => setSubForm((s) => ({ ...s, category: e.target.value }))} />
              </div>
              <div className="field">
                <label htmlFor="sub-kind">Kind</label>
                <select id="sub-kind" value={subForm.kind} onChange={(e) => setSubForm((s) => ({ ...s, kind: e.target.value }))}>
                  <option value="subject">Subject</option>
                  <option value="language">Language</option>
                </select>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={busyKey === "sub-create"}
                onClick={() => apiCall("sub-create", "/api/admin/subjects", "POST", subForm)}
              >
                Add Subject
              </button>
            </div>
            <PostForm />
            <ProductForm />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div>
              <h3 style={{ fontSize: 17, marginBottom: 10 }}>Subjects ({subjects.length})</h3>
              <div className="table-scroll">
                <table className="admin-table">
                  <thead><tr><th>Name</th><th>Category</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {subjects.slice(0, 30).map((s) => (
                      <tr key={s.id}>
                        <td>{s.name}</td>
                        <td>{s.category}</td>
                        <td><span className={`pill ${s.status}`}>{s.status}</span></td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() =>
                              apiCall(`sub-${s.id}`, "/api/admin/subjects", "PATCH", {
                                id: s.id,
                                status: s.status === "approved" ? "archived" : "approved",
                              })
                            }
                          >
                            {s.status === "approved" ? "Archive" : "Approve"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: 17, marginBottom: 10 }}>Blog Posts ({posts.length})</h3>
              <div className="table-scroll">
                <table className="admin-table">
                  <thead><tr><th>Title</th><th>Status</th><th>Link</th><th>Actions</th></tr></thead>
                  <tbody>
                    {posts.map((post) => (
                      <tr key={post.id}>
                        <td>{post.title}</td>
                        <td><span className={`pill ${post.published ? "paid" : "created"}`}>{post.published ? "Published" : "Draft"}</span></td>
                        <td><a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer" style={{ color: "var(--red)" }}>View →</a></td>
                        <td style={{ display: "flex", gap: 6 }}>
                          <a href={`/admin/dashboard/edit-post/${post.id}`} className="btn btn-ghost btn-sm">Edit</a>
                          <DeletePostButton postId={post.id} postTitle={post.title} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: 17, marginBottom: 10 }}>Store Products ({products.length}) &amp; Orders ({orders.length})</h3>
              <div className="table-scroll">
                <table className="admin-table">
                  <thead><tr><th>Code</th><th>Title</th><th>Price</th><th>Featured</th></tr></thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td>{p.code}</td>
                        <td>{p.title}</td>
                        <td>₹{Math.round(p.price / 100)}</td>
                        <td>{p.featured ? "★ Yes" : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. AUDIT LOGS */}
      {tab === "audit" && (
        <div className="table-scroll">
          <table className="admin-table">
            <thead>
              <tr><th>Time</th><th>Actor</th><th>Action</th><th>Target</th><th>IP</th></tr>
            </thead>
            <tbody>
              {auditLogs.map((a) => (
                <tr key={a.id}>
                  <td>{a.createdAt}</td>
                  <td>{a.actorId}</td>
                  <td><code>{a.action}</code></td>
                  <td>{a.targetType}: {a.targetId}</td>
                  <td>{a.ipAddress || "—"}</td>
                </tr>
              ))}
              {auditLogs.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: "center", color: "var(--ink-muted)" }}>No audit events recorded yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
