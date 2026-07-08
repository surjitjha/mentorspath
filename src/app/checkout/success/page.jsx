import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { prisma } from "@/lib/prisma";
import { formatPaise } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SuccessPage({ searchParams }) {
  const { order: orderId, token } = searchParams || {};
  let order = null;
  if (orderId) {
    order = await prisma.order.findUnique({ where: { id: orderId }, include: { product: true } });
  }

  return (
    <>
      <Header />
      <main>
        <section>
          <div className="wrap">
            <div className="form-card success-card">
              {order && order.status === "paid" ? (
                <>
                  <div className="success-tick">
                    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5" /></svg>
                  </div>
                  <h2 style={{ fontSize: 24, marginBottom: 8 }}>Payment successful!</h2>
                  <p style={{ color: "var(--ink-soft)", marginBottom: 20 }}>
                    {order.product.title} · {formatPaise(order.amount)}
                  </p>
                  <a href={`/api/download/${token}`} className="btn btn-primary btn-block">
                    Download PDF
                  </a>
                  <p style={{ fontSize: 12.5, color: "var(--ink-faint)", marginTop: 14 }}>
                    This link expires in 30 minutes for security. A receipt has also been sent to {order.email}.
                  </p>
                </>
              ) : (
                <>
                  <h2 style={{ fontSize: 22, marginBottom: 8 }}>We couldn't confirm this order.</h2>
                  <p style={{ color: "var(--ink-soft)", marginBottom: 20 }}>
                    If money was deducted, it will auto-refund within 5–7 days, or contact support with your payment ID.
                  </p>
                  <a href="/products" className="btn btn-ghost">Back to Products</a>
                </>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
