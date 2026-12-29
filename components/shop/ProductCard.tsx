import Link from "next/link";
import type { ShopProduct } from "@/lib/shop/types";
import { isQuoteOnly } from "@/lib/shop/types";
import { inr } from "@/lib/shop/format";
import { brandToSlug } from "@/lib/shop/storefront";
import { productQuoteMessage } from "@/lib/shop/config";
import CardAddToCart from "./CardAddToCart";
import ShopImage from "./ShopImage";
import FabricatedQuote from "./FabricatedQuote";

// Cards sit in 2 / 3 / 4 column grids inside a max-w-7xl container.
const CARD_SIZES =
  "(max-width: 639px) calc(50vw - 22px), (max-width: 1023px) calc(33vw - 24px), (max-width: 1279px) calc(25vw - 24px), 300px";

export default function ProductCard({ p, priority = false }: { p: ShopProduct; priority?: boolean }) {
  const img = p.images[0];
  return (
    <article className="group flex flex-col overflow-hidden rounded-sm border border-[#e8e0d4] bg-white shadow-[0_1px_0_rgba(23,22,20,0.04)]">
      <Link href={`/shop/${p.slug}`} className="no-underline">
        <div className="relative aspect-square w-full bg-[#fbfaf6]">
          {img ? (
            <ShopImage
              src={img}
              alt={p.imageAlt || p.name}
              sizes={CARD_SIZES}
              priority={priority}
              loading={priority ? undefined : "lazy"}
              className="object-contain p-3"
            />
          ) : (
            <div className="flex h-full items-center justify-center px-4 text-center text-xs text-[#8c8680]">
              Photo on request
            </div>
          )}
          {!p.inStock && (
            <span className="absolute left-2 top-2 rounded-sm bg-[#171614] px-2 py-0.5 text-[10px] uppercase tracking-[0.08em] text-white">
              Ships on order
            </span>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <Link
          href={`/shop/brand/${brandToSlug(p.brand)}`}
          className="text-[11px] uppercase tracking-[0.12em] text-[#0f766e] no-underline hover:text-orange-600"
        >
          {p.brand}
        </Link>
        <Link href={`/shop/${p.slug}`} className="no-underline">
          <h3 className="line-clamp-2 text-sm font-medium leading-snug text-[#171614] group-hover:text-orange-600">
            {p.name}
          </h3>
        </Link>
        {isQuoteOnly(p) ? (
          <FabricatedQuote message={productQuoteMessage(p.name, `https://kitchenpulse.in/shop/${p.slug}`)} note={p.quoteNote} compact />
        ) : (
          <>
            <div className="mt-auto pt-2">
              <span className="text-base font-semibold text-[#171614]">
                {p.variants.length > 1 ? "From " : ""}
                {inr(p.price ?? 0)}
              </span>
              {p.price != null && p.mrp && p.mrp > p.price ? (
                <span className="ml-2 text-xs text-[#8c8680] line-through">{inr(p.mrp)}</span>
              ) : null}
              <p className="text-[11px] text-[#6e6860]">excl. GST{p.gstRate ? ` · +${p.gstRate}% GST` : ""}</p>
            </div>
            <CardAddToCart p={p} />
          </>
        )}
      </div>
    </article>
  );
}
