import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import SiteScripts from "@/components/SiteScripts";
import ProductCard from "@/components/ProductCard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const TABS = [
  { key: "all", label: "All" },
  { key: "assignment", label: "Solved Assignments" },
  { key: "notes", label: "Notes" },
  { key: "course", label: "Recorded Courses" },
];

export default async function ProductsPage({ searchParams }) {
  const cat = searchParams?.cat || "all";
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
      <main>
        <section style={{ paddingBottom: 20 }}>
          <div className="wrap">
            <div className="sec-head reveal in">
              <span className="eyebrow">Catalog</span>
              <h2>Solved assignments, notes &amp; courses</h2>
              <p>Search by course code or browse by category below.</p>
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
                <div className="ico">{cat === "course" ? "🎬" : "📄"}</div>
                <p>
                  {cat === "course"
                    ? "Recorded courses are launching soon — check back shortly."
                    : "No products in this category yet."}
                </p>
              </div>
            ) : (
              <div className="grid-products reveal-stagger in">
                {products.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav active="notes" />
      <SiteScripts />
    </>
  );
}
