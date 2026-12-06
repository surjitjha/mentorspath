import { requireRole } from "@/lib/guards";
import { prisma } from "@/lib/prisma";
import { computeTeacherCompletion } from "@/lib/teacher-completion";
import { buildMetadata } from "@/lib/seo";
import Header from "@/components/Header";
import LogoutButton from "@/components/LogoutButton";
import DashNav from "@/components/DashNav";
import TeacherDashboardClient from "@/components/TeacherDashboardClient";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({
  title: "Teacher Dashboard — MentorsPath",
  description: "Manage your teacher profile, verification status, and tuition opportunities.",
  path: "/teacher",
  noindex: true,
});

const BANNERS = {
  draft: { cls: "ok", text: "Complete your teaching profile and submit it for verification." },
  submitted: { cls: "ok", text: "Submitted! Our team is reviewing your profile and credentials." },
  approved: { cls: "ok", text: "Your profile is active and visible in search (subject to visibility toggle)." },
  rejected: { cls: "err", text: "Your profile needs changes. Please review the note below, update, and resubmit." },
  suspended: { cls: "err", text: "Your account is currently suspended. Contact support for assistance." },
};

export default async function TeacherPage() {
  const user = await requireRole("teacher");

  const [profile, account, mySubjects, myMediums, presetRows, unread, savedCount, interestCount, assignedLeads] =
    await Promise.all([
      prisma.teacherProfile.findUnique({ where: { userId: user.id } }),
      prisma.profile.findUnique({ where: { id: user.id }, select: { phone: true, fullName: true } }),
      prisma.teacherSubject.findMany({
        where: { teacherId: user.id, subject: { status: "approved" } },
        include: { subject: { select: { id: true, name: true, category: true } } },
      }),
      prisma.teacherLanguage.findMany({
        where: { teacherId: user.id, subject: { status: "approved" } },
        include: { subject: { select: { id: true, name: true, category: true } } },
      }),
      prisma.subject.findMany({
        where: { slug: { in: ["language-english", "language-hindi"] }, status: "approved" },
        select: { id: true, name: true, category: true, slug: true },
      }),
      prisma.notification.count({ where: { userId: user.id, readAt: null } }),
      prisma.savedOpportunity.count({ where: { teacherId: user.id } }),
      prisma.interest.count({ where: { teacherId: user.id } }),
      prisma.leadAssignment.findMany({
        where: { teacherId: user.id },
        orderBy: { createdAt: "desc" },
        take: 15,
        include: {
          lead: {
            select: { leadCode: true, studentClass: true, subjectName: true, locality: true, city: true, mode: true, budgetText: true },
          },
        },
      }),
    ]);

  const presetOf = (slug) => {
    const r = presetRows.find((x) => x.slug === slug);
    return r ? { id: r.id, name: r.name, category: r.category } : null;
  };
  const presets = { english: presetOf("language-english"), hindi: presetOf("language-hindi") };

  const status = profile?.status || "draft";
  const banner = BANNERS[status] || BANNERS.draft;

  const validRates = mySubjects.length > 0 && mySubjects.every((s) => s.hourlyRate >= 5000);
  const completion = computeTeacherCompletion({
    profile,
    phone: account?.phone,
    subjectCount: mySubjects.length,
    mediumCount: myMediums.length,
    validRates,
  });

  const initial = {
    fullName: account?.fullName || user.fullName || "",
    headline: profile?.headline || "",
    bio: profile?.bio || "",
    qualification: profile?.qualification || "",
    yearsExp: String(profile?.yearsExp ?? 0),
    city: profile?.city || "Delhi",
    locality: profile?.locality || "",
    preferredLocations: profile?.preferredLocations || [],
    availability: profile?.availability || "",
    mode: profile?.mode || "offline",
    classes: profile?.classes || [],
    phone: account?.phone || "",
    isVisible: profile?.isVisible ?? true,
  };

  const subjects = mySubjects.map((s) => ({
    id: s.subject.id,
    name: s.subject.name,
    category: s.subject.category,
    rate: s.hourlyRate > 0 ? String(Math.round(s.hourlyRate / 100)) : "",
  }));
  const mediums = myMediums.map((m) => ({ id: m.subject.id, name: m.subject.name, category: m.subject.category }));

  return (
    <>
      <Header />
      <main id="main-content" className="wrap" style={{ padding: "24px 20px 60px", maxWidth: 840 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
          <h1 style={{ fontSize: 26 }}>Teacher Dashboard</h1>
          <div style={{ display: "flex", gap: 8 }}>
            <a href="/reset-password" className="btn btn-ghost btn-sm">Password</a>
            <LogoutButton />
          </div>
        </div>

        <div className={`form-msg ${banner.cls}`} style={{ marginBottom: 16 }}>
          {banner.text}
          {status === "rejected" && profile?.adminNote ? ` Admin note: ${profile.adminNote}` : ""}
        </div>

        <DashNav role="teacher" unread={unread} approved={status === "approved"} />

        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Profile Completion</div>
            <div className="kpi-val">{completion.percent}%</div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${completion.percent}%` }} />
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Verification</div>
            <div className="kpi-val" style={{ fontSize: 18, marginTop: 8 }}>
              {profile?.verificationStatus === "verified" ? "Verified ✓" : status}
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Applications</div>
            <div className="kpi-val">{interestCount}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Saved / Assigned</div>
            <div className="kpi-val">{savedCount} / {assignedLeads.length}</div>
          </div>
        </div>

        <TeacherDashboardClient
          profile={profile}
          initial={initial}
          subjects={subjects}
          mediums={mediums}
          presets={presets}
          phone={account?.phone || ""}
          status={status}
          assignedLeads={assignedLeads}
        />
      </main>
    </>
  );
}
