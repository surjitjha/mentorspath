import { requireRole } from "@/lib/guards";
import { getTeacherConnections, buildSections } from "@/lib/connections";
import { creditTypeForRole, creditLabel, getBalance } from "@/lib/credits";
import { buildMetadata } from "@/lib/seo";
import Header from "@/components/Header";
import ConnectionsView from "@/components/ConnectionsView";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({
  title: "Connections — MentorsPath",
  description: "Your student connections.",
  path: "/teacher/connections",
  noindex: true,
});

export default async function TeacherConnectionsPage() {
  const user = await requireRole("teacher");
  const rows = await getTeacherConnections(user.id);
  const creditType = creditTypeForRole("teacher");
  const [balance] = await Promise.all([getBalance(user.id, creditType)]);
  const label = creditLabel(creditType);

  return (
    <>
      <Header />
      <main className="wrap" style={{ padding: "24px 20px 60px", maxWidth: 720 }}>
        <a href="/teacher" style={{ fontSize: 13.5, color: "var(--red)" }}>← Back to profile</a>
        <h1 style={{ fontSize: 24, margin: "10px 0 16px" }}>Connections</h1>
        <p style={{ fontSize: 13.5, color: "var(--ink-soft)", marginBottom: 16 }}>
          Balance: <strong>{balance}</strong> {label} ·{" "}
          <a href="/credits" style={{ color: "var(--red)" }}>Buy credits</a>
        </p>
        <ConnectionsView
          sections={buildSections(rows, "teacher")}
          creditLabel={label}
          emptyText="No interests yet. Browse student requirements and tap “I'm interested”."
        />
      </main>
    </>
  );
}