import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { prisma } from "@/lib/prisma";
import { formatPaise } from "@/lib/format";
import { verifyDownloadToken } from "@/lib/auth";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({
  title: "Order Confirmation — MentorsPath",
  description: "Order confirmation and secure PDF download.",
  path: "/checkout/success",
  noindex: true,
});

export default async function SuccessPage({ searchParams }) {
  const { order: orderId, token } = searchParams || {};
  let order = null;
  if (orderId) {
    order = await prisma.order.findUnique({ where: { id: orderId }, include: { product: true } });
  }
  const verifiedOrderId = token ? verifyDownloadToken(String(token)) : null;
  const validToken = Boolean(order && order.status === "paid" && verifiedOrderId === order.id);

  return (
    <>
      <Header />
      <main id="main-content">
        <section>
          <div className="wrap">
            <div className="form-card success-card">
              {validToken ? (
                <>
                  <div className="success-tick" aria-hidden="true">
                    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  </div>
                  <h1 style={{ fontSize: 24, marginBottom: 8 }}>Payment successful!</h1>
                  <p style={{ color: "var(--ink-soft)", marginBottom: 20 }}>
                    {order.product.title} · {formatPaise(order.amount)}
                  </p>
                  <a href={`/api/download/${token}`} className="btn btn-primary btn-block">
                    Download PDF
                  </a>
                  <p style={{ fontSize: 12.5, color: "var(--ink-muted)", marginTop: 14 }}>
                    This link expires in 30 minutes for security. Receipt email: {order.email}.
                  </p>
                </>
              ) : (
                <>
                  <h1 style={{ fontSize: 22, marginBottom: 8 }}>We couldn&apos;t confirm this order.</h1>
                  <p style={{ color: "var(--ink-soft)", marginBottom: 20 }}>
                    If money was deducted, please contact support with your payment ID and email.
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
