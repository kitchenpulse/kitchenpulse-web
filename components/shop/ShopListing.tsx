import Link from "next/link";
import ProductCard from "./ProductCard";
import { queryProducts, type ShopQuery } from "@/lib/shop/data";
import type { ShopCategory } from "@/lib/shop/types";
import { SHOP_PAGE_SIZE } from "@/lib/shop/config";
import { inputClass } from "./styles";

function qs(base: string, query: ShopQuery, patch: Partial<ShopQuery>) {
  const merged: Record<string, string | undefined> = { ...query, ...patch };
  delete merged.category;
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, v);
  const s = sp.toString();
  return s ? `${base}?${s}` : base;
}

export default function ShopListing({
  basePath,
  query,
  subcategories,
}: {
  basePath: string;
  query: ShopQuery;
  subcategories: ShopCategory[];
}) {
  const { items, total, page, pages, brands, departments } = queryProducts(query, SHOP_PAGE_SIZE);
  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
      <aside className="space-y-6">
        <form action={basePath} method="get" className="space-y-3">
          <label className="block text-xs uppercase tracking-[0.14em] text-[#6e6860]">
            Search
            <input name="q" defaultValue={query.q} placeholder="Search products" className={`${inputClass} mt-1`} />
          </label>
          <label className="block text-xs uppercase tracking-[0.14em] text-[#6e6860]">
            Brand
            <select name="brand" defaultValue={query.brand ?? ""} className={`${inputClass} mt-1`}>
              <option value="">All brands</option>
              {brands.map(([b, n]) => (
                <option key={b} value={b}>
                  {b} ({n})
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input name="min" defaultValue={query.min} placeholder="Min Rs" inputMode="numeric" className={inputClass} />
            <input name="max" defaultValue={query.max} placeholder="Max Rs" inputMode="numeric" className={inputClass} />
          </div>
          <label className="block text-xs uppercase tracking-[0.14em] text-[#6e6860]">
            Sort
            <select name="sort" defaultValue={query.sort ?? ""} className={`${inputClass} mt-1`}>
              <option value="">Relevance</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="name">Name</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-[#4a453f]">
            <input type="checkbox" name="stock" value="1" defaultChecked={query.stock === "1"} /> In stock only
          </label>
          <button className="w-full rounded-sm bg-orange-500 px-4 py-2.5 text-[12px] font-medium uppercase tracking-[0.14em] text-white hover:bg-orange-600">
            Apply filters
          </button>
          <Link href={basePath} className="block text-center text-xs text-[#6e6860] hover:text-orange-500">
            Clear filters
          </Link>
        </form>
        {subcategories.length === 0 && !query.category && query.q && departments.length > 1 && (
          <nav>
            <p className="mb-2 text-xs uppercase tracking-[0.14em] text-[#6e6860]">Departments</p>
            <ul className="space-y-1 text-sm">
              {departments.map((d) => (
                <li key={d.slug}>
                  <Link
                    href={qs(`/shop/category/${d.slug}`, query, { page: undefined })}
                    className="text-[#4a453f] no-underline hover:text-orange-500"
                  >
                    {d.name} <span className="text-[#6e6860]">({d.count})</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {subcategories.length > 0 && (
          <nav>
            <p className="mb-2 text-xs uppercase tracking-[0.14em] text-[#6e6860]">Categories</p>
            <ul className="space-y-1 text-sm">
              {subcategories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/shop/category/${c.slug}`} className="text-[#4a453f] no-underline hover:text-orange-500">
                    {c.name} <span className="text-[#6e6860]">({c.count})</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </aside>
      <section>
        <p className="mb-4 text-sm text-[#6e6860]">
          {total.toLocaleString("en-IN")} product{total === 1 ? "" : "s"}
          {query.q ? ` for “${query.q}”` : ""} · Prices exclude GST
        </p>
        {items.length === 0 ? (
          <p className="text-[#4a453f]">No products match. Try another search or clear the filters.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {items.map((p, i) => (
              <ProductCard key={p.slug} p={p} priority={i < 2} />
            ))}
          </div>
        )}
        {pages > 1 && (
          <nav className="mt-8 flex items-center justify-center gap-3 text-sm" aria-label="Pagination">
            {page > 1 && (
              <Link href={qs(basePath, query, { page: String(page - 1) })} className="text-orange-500 no-underline">
                ← Previous
              </Link>
            )}
            <span className="text-[#6e6860]">
              Page {page} of {pages}
            </span>
            {page < pages && (
              <Link href={qs(basePath, query, { page: String(page + 1) })} className="text-orange-500 no-underline">
                Next →
              </Link>
            )}
          </nav>
        )}
      </section>
    </div>
  );
}
