import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPaise } from "@/lib/format";
import ProductForm from "@/components/admin/ProductForm";
import PostForm from "@/components/admin/PostForm";
import DeletePostButton from "@/components/admin/DeletePostButton";
import SignOutButton from "@/components/admin/SignOutButton";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const token = cookies().get("mp_admin_session")?.value;
  if (!token || !verifyAdminSession(token)) {
    redirect("/admin");
  }

  const [products, orders, leads, posts] = await Promise.all([
    prisma.product.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 20, include: { product: true } }),
    prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.post.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <>
      <div className="admin-topbar">
        <a href="/" className="logo"><span className="logo-mark">MP</span>MentorsPath Admin</a>
        <SignOutButton />
      </div>
      <div className="admin-wrap">
        <div className="admin-grid">
          <div>
            <ProductForm />
            <div style={{ height: 24 }} />
            <PostForm />
          </div>

          <div>
            <h3 style={{ fontSize: 17, marginBottom: 14 }}>Products ({products.length})</h3>
            <table className="admin-table" style={{ marginBottom: 32 }}>
              <thead>
                <tr><th>Code</th><th>Title</th><th>Price</th><th>Featured</th></tr>
              </thead>
              <tbody>
                {products.map(function (p) {
                  return (
                    <tr key={p.id}>
                      <td>{p.code}</td>
                      <td>{p.title}</td>
                      <td>{formatPaise(p.price)}</td>
                      <td>{p.featured ? "★ Yes" : "—"}</td>
                    </tr>
                  );
                })}
                {products.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: "center", color: "var(--ink-faint)" }}>No products yet.</td></tr>
                )}
              </tbody>
            </table>

            <h3 style={{ fontSize: 17, marginBottom: 14 }}>Blog Posts ({posts.length})</h3>
            <table className="admin-table" style={{ marginBottom: 32 }}>
              <thead>
                <tr><th>Title</th><th>Status</th><th>Link</th><th></th></tr>
              </thead>
              <tbody>
                {posts.map(function (post) {
                  return (
                    <tr key={post.id}>
                      <td>{post.title}</td>
                      <td>
                        <span className={"pill " + (post.published ? "paid" : "created")}>
                          {post.published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td>
                        <a href={"/blog/" + post.slug} target="_blank" rel="noreferrer" style={{ color: "var(--red)", fontSize: 12.5 }}>
                          View →
                        </a>
                      </td>
                      <td style={{ display: "flex", gap: 6 }}>
                        <a href={"/admin/dashboard/edit-post/" + post.id} className="btn btn-ghost btn-sm" style={{ padding: "5px 12px", fontSize: 12 }}>
                          Edit
                        </a>
                        <DeletePostButton postId={post.id} postTitle={post.title} />
                      </td>
                    </tr>
                  );
                })}
                {posts.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: "center", color: "var(--ink-faint)" }}>No blog posts yet.</td></tr>
                )}
              </tbody>
            </table>

            <h3 style={{ fontSize: 17, marginBottom: 14 }}>Recent Orders</h3>
            <table className="admin-table" style={{ marginBottom: 32 }}>
              <thead>
                <tr><th>Product</th><th>Email</th><th>Amount</th><th>Status</th></tr>
              </thead>
              <tbody>
                {orders.map(function (o) {
                  return (
                    <tr key={o.id}>
                      <td>{o.product.code}</td>
                      <td>{o.email}</td>
                      <td>{formatPaise(o.amount)}</td>
                      <td><span className={"pill " + o.status}>{o.status}</span></td>
                    </tr>
                  );
                })}
                {orders.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: "center", color: "var(--ink-faint)" }}>No orders yet.</td></tr>
                )}
              </tbody>
            </table>

            <h3 style={{ fontSize: 17, marginBottom: 14 }}>Tutor Demo Requests</h3>
            <table className="admin-table">
              <thead>
                <tr><th>Name</th><th>Phone</th><th>Class</th><th>Message</th></tr>
              </thead>
              <tbody>
                {leads.map(function (l) {
                  return (
                    <tr key={l.id}>
                      <td>{l.name}</td>
                      <td>{l.phone}</td>
                      <td>{l.studentClass}</td>
                      <td>{l.message || "—"}</td>
                    </tr>
                  );
                })}
                {leads.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: "center", color: "var(--ink-faint)" }}>No demo requests yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}