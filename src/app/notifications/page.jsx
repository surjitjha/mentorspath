import { requireUser } from "@/lib/guards";
import { prisma } from "@/lib/prisma";
import { buildMetadata } from "@/lib/seo";
import Header from "@/components/Header";
import MarkReadButton from "@/components/MarkReadButton";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({
  title: "Notifications — MentorsPath",
  description: "Your notifications on MentorsPath.",
  path: "/notifications",
  noindex: true,
});

export default async function NotificationsPage() {
  const user = await requireUser();

  const items = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: { id: true, title: true, body: true, link: true, readAt: true, createdAt: true },
  });
  const unread = items.filter((n) => !n.readAt).length;
  const back = user.role === "student" ? "/student" : user.role === "teacher" ? "/teacher" : "/dashboard";

  return (
    <>
      <Header />
      <main className="wrap" style={{ padding: "24px 20px 60px", maxWidth: 720 }}>
        <a href={back} style={{ fontSize: 13.5, color: "var(--red)" }}>← Back</a>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "10px 0 16px" }}>
          <h1 style={{ fontSize: 24 }}>Notifications</h1>
          {unread > 0 && <MarkReadButton />}
        </div>

        {items.length === 0 ? (
          <div className="form-card">
            <p style={{ fontSize: 14, color: "var(--ink-soft)" }}>No notifications yet.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {items.map((n) => (
              <div
                key={n.id}
                className="form-card"
                style={{ borderLeft: n.readAt ? undefined : "4px solid var(--red)" }}
              >
                <div style={{ fontWeight: 700, fontSize: 15 }}>{n.title}</div>
                {n.body && <div style={{ fontSize: 14, marginTop: 4 }}>{n.body}</div>}
                <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 8, fontSize: 12.5, color: "var(--ink-soft)" }}>
                  <span>{n.createdAt.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                  {n.link && <a href={n.link} style={{ color: "var(--red)" }}>Open</a>}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}