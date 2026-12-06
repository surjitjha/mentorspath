import { requireRole } from "@/lib/guards";
import { prisma } from "@/lib/prisma";
import { buildMetadata } from "@/lib/seo";
import Header from "@/components/Header";
import LogoutButton from "@/components/LogoutButton";
import StudentPhoneCard from "@/components/StudentPhoneCard";
import RequirementForm from "@/components/RequirementForm";
import RequirementList from "@/components/RequirementList";
import DashNav from "@/components/DashNav";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({
  title: "Parent & Student Dashboard — MentorsPath",
  description: "Manage tuition requirements, interested tutors, and notifications.",
  path: "/student",
  noindex: true,
});

export default async function StudentPage() {
  const user = await requireRole("student");

  const [account, requirements, presetRows, unread, interestsCount, leads] = await Promise.all([
    prisma.profile.findUnique({ where: { id: user.id }, select: { phone: true, fullName: true, accountType: true } }),
    prisma.requirement.findMany({
      where: { ownerId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        subject: { select: { name: true } },
        language: { select: { name: true } },
      },
    }),
    prisma.subject.findMany({
      where: { slug: { in: ["language-english", "language-hindi"] }, status: "approved" },
      select: { id: true, name: true, category: true, slug: true },
    }),
    prisma.notification.count({ where: { userId: user.id, readAt: null } }),
    prisma.interest.count({ where: { requirement: { ownerId: user.id }, status: { in: ["pending", "accepted"] } } }),
    prisma.lead.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { id: true, leadCode: true, studentClass: true, subjectName: true, locality: true, status: true, createdAt: true },
    }),
  ]);

  const presetOf = (slug) => {
    const r = presetRows.find((x) => x.slug === slug);
    return r ? { id: r.id, name: r.name, category: r.category } : null;
  };
  const presets = { english: presetOf("language-english"), hindi: presetOf("language-hindi") };

  const items = requirements.map((r) => ({
    id: r.id,
    className: r.className,
    board: r.board,
    tuitionType: r.tuitionType,
    subjectName: r.subject.name,
    languageName: r.language?.name || "",
    mode: r.mode,
    city: r.city,
    locality: r.locality,
    landmark: r.landmark,
    preferredDays: r.preferredDays,
    preferredTiming: r.preferredTiming,
    budgetRupees: r.budgetPerHour ? Math.round(r.budgetPerHour / 100) : null,
    description: r.description,
    status: r.status,
  }));

  return (
    <>
      <Header />
      <main id="main-content" className="wrap" style={{ padding: "24px 20px 60px", maxWidth: 820 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
          <h1 style={{ fontSize: 26 }}>Welcome, {account?.fullName || user.fullName || "there"}</h1>
          <LogoutButton />
        </div>

        <DashNav role="student" unread={unread} />

        <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))" }}>
          <div className="kpi-card">
            <div className="kpi-label">Active Requirements</div>
            <div className="kpi-val">{items.filter((i) => i.status === "open").length}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Tutor Interests</div>
            <div className="kpi-val">{interestsCount}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Enquiries Logged</div>
            <div className="kpi-val">{leads.length}</div>
          </div>
        </div>

        <StudentPhoneCard
          initialPhone={account?.phone || ""}
          initialName={account?.fullName || ""}
          initialType={account?.accountType || "parent"}
        />

        <h2 style={{ fontSize: 20, margin: "20px 0 12px" }}>My tuition requirements</h2>
        <RequirementForm hasPhone={Boolean(account?.phone)} presets={presets} />
        <RequirementList items={items} />

        {leads.length > 0 && (
          <div style={{ marginTop: 26 }}>
            <h2 style={{ fontSize: 19, marginBottom: 10 }}>Submitted enquiries status</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {leads.map((l) => (
                <div key={l.id} className="form-card" style={{ padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <div>
                    <strong>{l.leadCode || l.id}</strong> · {l.studentClass} {l.subjectName} ({l.locality || "Rohini"})
                  </div>
                  <span className={`pill ${l.status}`}>{l.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </>
  );
}
