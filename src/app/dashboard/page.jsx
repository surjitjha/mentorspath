import { redirect } from "next/navigation";
import { requireUser } from "@/lib/guards";
import { buildMetadata } from "@/lib/seo";
import Header from "@/components/Header";
import LogoutButton from "@/components/LogoutButton";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({
  title: "Dashboard — MentorsPath",
  description: "Your MentorsPath account dashboard.",
  path: "/dashboard",
  noindex: true,
});

export default async function DashboardPage() {
  const user = await requireUser();
  if (user.role === "teacher") redirect("/teacher");
  if (user.role === "student") redirect("/student");
  if (user.role === "admin") redirect("/admin/dashboard");

  return (
    <>
      <Header />
      <main id="main-content" className="admin-shell">
        <div className="form-card" style={{ maxWidth: 480, width: "100%" }}>
          <h1 style={{ fontSize: 22, marginBottom: 6 }}>Hello, {user.fullName || "there"}</h1>
          <p style={{ color: "var(--ink-soft)", fontSize: 14, marginBottom: 16 }}>
            Signed in as <strong>{user.email}</strong> ({user.role}).
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <a href="/find-tutors" className="btn btn-primary btn-sm">Find Tutors</a>
            <LogoutButton />
          </div>
        </div>
      </main>
    </>
  );
}
