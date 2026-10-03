import { formatPaise } from "@/lib/format";
import BuyButton from "@/components/BuyButton";

export default function ProductCard({ product }) {
  return (
    <div className="p-card">
      {product.featured && <span className="ribbon">Bestseller</span>}
      <span className="tag">
        {product.code} · {product.category === "assignment" ? "TEE 2026" : "Notes"}
      </span>
      <h4>{product.title}</h4>
      {product.verified && <span className="verified-mini">✓ Verified</span>}
      <div className="row-bottom">
        <span className="price">
          {product.mrp && <s>{formatPaise(product.mrp)}</s>}
          {formatPaise(product.price)}
        </span>
        <BuyButton productId={product.id} label="Buy" />
      </div>
    </div>
  );
}
