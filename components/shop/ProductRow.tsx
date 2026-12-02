import Link from "next/link";
import type { ShopProduct } from "@/lib/shop/types";
import ProductCard from "./ProductCard";
import { playfair } from "./styles";

export default function ProductRow({
  title,
  href,
  products,
}: {
  title: string;
  href?: string;
  products: ShopProduct[];
}) {
  if (!products.length) return null;
  return (
    <section className="mt-14">
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 className="text-2xl font-black tracking-tight text-[#171614] md:text-3xl" style={playfair}>
          {title}
        </h2>
        {href && (
          <Link href={href} className="text-sm text-[#0f766e] no-underline hover:text-orange-600">
            View all →
          </Link>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.slug} p={p} />
        ))}
      </div>
    </section>
  );
}
