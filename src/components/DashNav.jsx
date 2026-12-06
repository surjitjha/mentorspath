import { getCurrentUser } from "@/lib/guards";
import { getBalance, creditTypeForRole } from "@/lib/credits";

export default async function DashNav({ role, unread = 0, approved = false }) {
  const user = await getCurrentUser();
  const balance = user ? await getBalance(user.id, creditTypeForRole(role)) : 0;

  const items =
    role === "student"
      ? [
          { href: "/student/teachers", label: "Find teachers", primary: true },
          { href: "/student/connections", label: "Connections" },
        ]
      : [
          ...(approved ? [{ href: "/teacher/requirements", label: "Browse requirements", primary: true }] : []),
          { href: "/teacher/connections", label: "Connections" },
        ];

  return (
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
      {items.map((it) => (
        <a key={it.href} href={it.href} className={`btn ${it.primary ? "btn-primary" : "btn-ghost"} btn-sm`}>
          {it.label}
        </a>
      ))}
      <a href="/credits" className="btn btn-ghost btn-sm">
        Credits ({balance})
      </a>
      <a href="/notifications" className="btn btn-ghost btn-sm">
        Notifications{unread > 0 ? ` (${unread})` : ""}
      </a>
    </div>
  );
}