import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import ProductCard from "@/components/ProductCard";
import { prisma } from "@/lib/prisma";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({
  title: "IGNOU Solved Assignments & Study Notes — MentorsPath",
  description: "Download IGNOU solved assignments and exam notes with instant Razorpay checkout.",
  path: "/products",
});

const TABS = [
  { key: "all", label: "All" },
  { key: "assignment", label: "Solved Assignments" },
  { key: "notes", label: "Notes" },
  { key: "course", label: "Recorded Courses" },
];

export default async function ProductsPage({ searchParams }) {
  const rawCat = searchParams?.cat || "all";
  const cat = ["all", "assignment", "notes", "course"].includes(rawCat) ? rawCat : "all";
  let products = [];
  try {
    products = await prisma.product.findMany({
      where: { active: true, ...(cat !== "all" ? { category: cat } : {}) },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });
  } catch {
    products = [];
  }

  return (
    <>
      <Header />
      <main id="main-content">
        <section style={{ paddingBottom: 40 }}>
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Study Resources</span>
              <h1 style={{ fontSize: "clamp(26px, 4vw, 34px)", marginTop: 8 }}>
                Solved assignments, notes &amp; courses
              </h1>
              <p>Browse verified IGNOU reference materials by category below.</p>
            </div>
            <div className="filter-row">
              {TABS.map((t) => (
                <a
                  key={t.key}
                  href={t.key === "all" ? "/products" : `/products?cat=${t.key}`}
                  className={`filter-tab ${cat === t.key ? "active" : ""}`}
                >
                  {t.label}
                </a>
              ))}
            </div>

            {products.length === 0 ? (
              <div className="empty-state">
                <p>
                  {cat === "course"
                    ? "Recorded courses are launching soon — check back shortly."
                    : "No products in this category yet."}
                </p>
              </div>
            ) : (
              <div className="grid-products">
                {products.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav active="home" />
    </>
  );
}
