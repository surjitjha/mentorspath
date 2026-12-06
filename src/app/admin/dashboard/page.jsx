import { requireAdminPage } from "@/lib/guards";
import { prisma } from "@/lib/prisma";
import { buildMetadata } from "@/lib/seo";
import SignOutButton from "@/components/admin/SignOutButton";
import AdminControlCenter from "@/components/admin/AdminControlCenter";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({
  title: "Admin Dashboard — MentorsPath",
  description: "Platform administration.",
  path: "/admin/dashboard",
  noindex: true,
});

export default async function DashboardPage() {
  await requireAdminPage();

  const [
    products,
    orders,
    leads,
    posts,
    teachers,
    users,
    subjects,
    auditLogs,
    totalStudents,
  ] = await Promise.all([
    prisma.product.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 20, include: { product: true } }),
    prisma.lead.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
      include: {
        assignments: {
          include: {
            teacher: { include: { profile: { select: { fullName: true } } } },
          },
        },
      },
    }),
    prisma.post.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.teacherProfile.findMany({
      orderBy: { updatedAt: "desc" },
      take: 80,
      include: {
        profile: { select: { fullName: true, email: true, phone: true, status: true } },
        subjects: { include: { subject: { select: { name: true } } } },
      },
    }),
    prisma.profile.findMany({
      orderBy: { createdAt: "desc" },
      take: 80,
      select: { id: true, fullName: true, email: true, role: true, accountType: true, phone: true, status: true },
    }),
    prisma.subject.findMany({ orderBy: { name: "asc" }, take: 100 }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 40 }),
    prisma.profile.count({ where: { role: "student", deletedAt: null } }),
  ]);

  const pendingTeachers = teachers.filter((t) => t.status === "submitted").length;
  const newLeads = leads.filter((l) => l.status === "new").length;
  const activeLeads = leads.filter((l) => ["new", "contacted", "assigned", "demo_scheduled"].includes(l.status)).length;
  const convertedLeads = leads.filter((l) => l.status === "converted").length;

  const teacherRows = teachers.map((t) => ({
    userId: t.userId,
    fullName: t.profile.fullName,
    email: t.profile.email,
    phone: t.profile.phone || "",
    headline: t.headline,
    bio: t.bio,
    qualification: t.qualification,
    yearsExp: t.yearsExp,
    mode: t.mode,
    city: t.city,
    locality: t.locality,
    status: t.status,
    verificationStatus: t.verificationStatus,
    certificatePaths: t.certificatePaths || [],
    subjects: t.subjects.map((s) => `${s.subject.name} (₹${Math.round(s.hourlyRate / 100)}/hr)`),
  }));

  const approvedTeachers = teacherRows.filter((t) => t.status === "approved");

  const leadRows = leads.map((l) => ({
    id: l.id,
    leadCode: l.leadCode || "",
    name: l.name,
    phone: l.phone,
    studentClass: l.studentClass,
    subjectName: l.subjectName,
    board: l.board,
    tuitionType: l.tuitionType,
    mode: l.mode,
    city: l.city,
    locality: l.locality,
    landmark: l.landmark,
    preferredDays: l.preferredDays,
    preferredTiming: l.preferredTiming,
    budgetText: l.budgetText,
    message: l.message,
    status: l.status,
    isDuplicate: l.isDuplicate,
    landingPage: l.landingPage,
    utmSource: l.utmSource,
    assignments: l.assignments.map((a) => ({
      id: a.id,
      status: a.status,
      teacherName: a.teacher.profile.fullName || "Tutor",
    })),
  }));

  const auditRows = auditLogs.map((a) => ({
    id: a.id,
    actorId: a.actorId,
    action: a.action,
    targetType: a.targetType,
    targetId: a.targetId,
    ipAddress: a.ipAddress,
    createdAt: a.createdAt.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }),
  }));

  return (
    <>
      <div className="admin-topbar">
        <a href="/" className="logo"><span className="logo-mark" aria-hidden="true">MP</span>MentorsPath Admin</a>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <a href="/find-tutors" className="btn btn-ghost btn-sm">Public Directory</a>
          <SignOutButton />
        </div>
      </div>

      <main id="main-content" className="admin-wrap">
        <h1 style={{ fontSize: 26, marginBottom: 18 }}>Platform Operations Overview</h1>

        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Teachers (Pending)</div>
            <div className="kpi-val">{teachers.length} ({pendingTeachers})</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Students / Parents</div>
            <div className="kpi-val">{totalStudents}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Leads (New / Active)</div>
            <div className="kpi-val">{leads.length} ({newLeads}/{activeLeads})</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Converted Leads</div>
            <div className="kpi-val">{convertedLeads}</div>
          </div>
        </div>

        <AdminControlCenter
          leads={leadRows}
          teachers={teacherRows}
          approvedTeachers={approvedTeachers}
          users={users}
          subjects={subjects}
          posts={posts}
          products={products}
          orders={orders}
          auditLogs={auditRows}
        />
      </main>
    </>
  );
}
