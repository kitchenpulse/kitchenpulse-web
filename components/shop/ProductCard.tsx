import Link from "next/link";
import type { ShopProduct } from "@/lib/shop/types";
import { inr } from "@/lib/shop/format";

export default function ProductCard({ p }: { p: ShopProduct }) {
  const img = p.images[0];
  return (
    <Link
      href={`/shop/${p.slug}`}
      className="group flex flex-col overflow-hidden rounded-sm border border-white/10 bg-[#171614] no-underline transition-colors hover:border-orange-500/50"
    >
      <div className="relative aspect-square w-full bg-white">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img}
            alt={p.name}
            loading="lazy"
            className="h-full w-full object-contain p-3"
          />
        ) : null}
        {!p.inStock && (
          <span className="absolute left-2 top-2 rounded-sm bg-black/80 px-2 py-0.5 text-[11px] text-white">
            Ships on order
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="text-[11px] uppercase tracking-[0.12em] text-orange-500">{p.brand}</p>
        <h3 className="line-clamp-2 text-sm font-medium leading-snug text-[#f2efe9] group-hover:text-orange-400">
          {p.name}
        </h3>
        <div className="mt-auto pt-2">
          <span className="text-base font-semibold text-[#f2efe9]">
            {p.variants.length > 1 ? "From " : ""}
            {inr(p.price)}
          </span>
          {p.mrp && p.mrp > p.price ? (
            <span className="ml-2 text-xs text-[#8c8680] line-through">{inr(p.mrp)}</span>
          ) : null}
          <p className="text-[11px] text-[#8c8680]">{p.gstRate ? `+ ${p.gstRate}% GST` : "No GST"}</p>
        </div>
      </div>
    </Link>
  );
}
