import { redirect } from "next/navigation";
import { requireUser } from "@/lib/guards";
import { prisma } from "@/lib/prisma";
import { creditTypeForRole, creditLabel, getBalance } from "@/lib/credits";
import { buildMetadata } from "@/lib/seo";
import Header from "@/components/Header";
import BuyCreditsButton from "@/components/BuyCreditsButton";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({
  title: "Credits — MentorsPath",
  description: "Manage your contact credits.",
  path: "/credits",
  noindex: true,
});

const fmtDate = (d) =>
  d.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default async function CreditsPage() {
  const user = await requireUser();
  if (user.role !== "student" && user.role !== "teacher") redirect("/dashboard");

  const creditType = creditTypeForRole(user.role);
  const [balance, packages, txs, payments] = await Promise.all([
    getBalance(user.id, creditType),
    prisma.creditPackage.findMany({
      where: { creditType, active: true },
      orderBy: [{ sortOrder: "asc" }, { pricePaise: "asc" }],
    }),
    prisma.creditTransaction.findMany({
      where: { userId: user.id, creditType },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: { id: true, kind: true, delta: true, balanceAfter: true, note: true, createdAt: true },
    }),
    prisma.creditPurchase.findMany({
      where: { userId: user.id, status: "paid" },
      orderBy: { paidAt: "desc" },
      take: 20,
      select: { id: true, credits: true, amountPaise: true, razorpayPaymentId: true, paidAt: true },
    }),
  ]);

  const back = user.role === "teacher" ? "/teacher" : "/student";
  const label = creditLabel(creditType);

  return (
    <>
      <Header />
      <main className="wrap" style={{ padding: "24px 20px 60px", maxWidth: 720 }}>
        <a href={back} style={{ fontSize: 13.5, color: "var(--red)" }}>← Back to dashboard</a>
        <h1 style={{ fontSize: 24, margin: "10px 0 14px" }}>Credits</h1>

        <div className="form-card" style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, color: "var(--ink-soft)", textTransform: "uppercase", letterSpacing: ".04em", fontWeight: 700 }}>
            Your balance
          </div>
          <div style={{ fontSize: 34, fontWeight: 800, margin: "4px 0" }}>{balance}</div>
          <div style={{ fontSize: 14 }}>{label}</div>
          <p style={{ color: "var(--ink-soft)", fontSize: 13.5, marginTop: 10 }}>
            Showing interest is always free. 1 credit is used only when you choose to unlock a contact after mutual
            interest. Credits do not expire.
          </p>
        </div>

        <h2 style={{ fontSize: 18, marginBottom: 10 }}>Buy credits</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12, marginBottom: 26 }}>
          {packages.length === 0 && (
            <div className="form-card"><p style={{ fontSize: 14, color: "var(--ink-soft)" }}>No packages available right now.</p></div>
          )}
          {packages.map((p) => (
            <div key={p.id} className="form-card">
              <div style={{ fontSize: 26, fontWeight: 800 }}>₹{Math.round(p.pricePaise / 100)}</div>
              <div style={{ fontWeight: 700, margin: "4px 0" }}>{p.credits} credits</div>
              <div style={{ color: "var(--ink-soft)", fontSize: 13, marginBottom: 12 }}>
                ₹{(p.pricePaise / p.credits / 100).toFixed(1)} per credit
              </div>
              <BuyCreditsButton packageCode={p.code} label={`Buy for ₹${Math.round(p.pricePaise / 100)}`} />
            </div>
          ))}
        </div>

        <h2 style={{ fontSize: 18, marginBottom: 10 }}>Credit history</h2>
        {txs.length === 0 ? (
          <div className="form-card"><p style={{ fontSize: 14, color: "var(--ink-soft)" }}>No credit activity yet.</p></div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 26 }}>
            {txs.map((t) => (
              <div key={t.id} className="form-card" style={{ padding: "12px 16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <span style={{ fontSize: 14 }}>{t.note || t.kind}</span>
                  <strong style={{ color: t.delta > 0 ? "#1f6b3a" : "#b3261e" }}>
                    {t.delta > 0 ? `+${t.delta}` : t.delta}
                  </strong>
                </div>
                <div style={{ fontSize: 12.5, color: "var(--ink-soft)", marginTop: 4 }}>
                  {fmtDate(t.createdAt)} · Balance after: {t.balanceAfter}
                </div>
              </div>
            ))}
          </div>
        )}

        <h2 style={{ fontSize: 18, marginBottom: 10 }}>Payments</h2>
        {payments.length === 0 ? (
          <div className="form-card"><p style={{ fontSize: 14, color: "var(--ink-soft)" }}>No payments yet.</p></div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {payments.map((p) => (
              <div key={p.id} className="form-card" style={{ padding: "12px 16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <span style={{ fontSize: 14 }}>{p.credits} credits</span>
                  <strong>₹{Math.round(p.amountPaise / 100)}</strong>
                </div>
                <div style={{ fontSize: 12.5, color: "var(--ink-soft)", marginTop: 4 }}>
                  {p.paidAt ? fmtDate(p.paidAt) : ""} · Ref: {p.razorpayPaymentId}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}