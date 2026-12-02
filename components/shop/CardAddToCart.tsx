"use client";

import { useState } from "react";
import Link from "next/link";
import { addToCart } from "@/lib/shop/cart";
import type { ShopProduct } from "@/lib/shop/types";
import { isQuoteOnly } from "@/lib/shop/types";

export default function CardAddToCart({ p }: { p: ShopProduct }) {
  const [added, setAdded] = useState(false);
  if (isQuoteOnly(p) || p.price == null) return null;
  const price = p.price;
  if (p.variants.length > 1) {
    return (
      <Link
        href={`/shop/${p.slug}`}
        className="mt-3 flex min-h-[40px] items-center justify-center rounded-sm border border-[#171614] bg-white px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[#171614] no-underline hover:bg-[#171614] hover:text-white"
      >
        View options
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={() => {
        addToCart({
          slug: p.slug,
          variantId: p.variants[0]?.id ?? null,
          name: p.name,
          variantName: null,
          image: p.images[0] ?? null,
          price,
          gstRate: p.gstRate,
          qty: 1,
          shipsOnOrder: !p.inStock,
        });
        setAdded(true);
      }}
      className="mt-3 flex min-h-[40px] w-full items-center justify-center rounded-sm bg-[#171614] px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-white hover:bg-[#2a2724]"
    >
      {added ? "Added" : "Add to cart"}
    </button>
  );
}
