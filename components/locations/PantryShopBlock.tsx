import Link from "next/link";
import { whatsappUrl } from "@/components/ui/CtaButtons";
import { BULK_COPY, STORE_NAME_BY, bulkQuoteMessage } from "@/lib/shop/config";
import { playfair } from "./LocationStyles";

/** Real Pulse Pantry category slugs (see data/shop/categories.json). */
export const PANTRY_CATEGORY_LINKS = [
  { href: "/shop/category/refrigeration", label: "Refrigeration" },
  { href: "/shop/category/cooking-equipments", label: "Cooking" },
  { href: "/shop/category/food-preparation-machines", label: "Food prep" },
  { href: "/shop/category/smallwares", label: "Smallwares" },
] as const;

/**
 * Cream storefront callout for city equipment pages. Sits below the
 * consulting content so the quote CTA at the top of the page stays primary.
 */
export default function PantryShopBlock({ cityName }: { cityName: string }) {
  return (
    <section
      aria-labelledby="pantry-shop-heading"
      className="border-y border-[#e0d8cc] bg-[#f6f1e8] text-[#171614]"
    >
      <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/shop/pp-icon.svg"
            alt=""
            width={48}
            height={48}
            className="h-12 w-12 object-contain"
          />
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#6e6860]">
            {STORE_NAME_BY}
          </p>
        </div>

        <h2
          id="pantry-shop-heading"
          className="mt-5 max-w-3xl text-2xl font-bold leading-tight md:text-3xl"
          style={playfair}
        >
          Shop equipment and smallwares online at The Pulse Pantry by Kitchen Pulse
        </h2>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#3f3a36]">
          Browse prices and order cooking, refrigeration, prep and smallwares for
          your {cityName} kitchen. For a specified line, install or a full
          fit-out, use the quote button on this page — our team will handle it
          on site.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/shop"
            className="inline-flex min-h-[44px] items-center justify-center rounded-sm bg-[#0f766e] px-6 py-3 text-[12px] font-medium uppercase tracking-[0.14em] text-white no-underline transition-colors hover:bg-[#115e59] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]"
          >
            Shop The Pulse Pantry
          </Link>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {PANTRY_CATEGORY_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-sm border border-[#d4ccc0] bg-white px-4 py-2 text-sm text-[#171614] no-underline transition-colors hover:border-[#171614] hover:text-[#0f766e]"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <p className="text-sm leading-relaxed text-[#3f3a36]">{BULK_COPY}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/contact"
              className="inline-flex min-h-[40px] items-center justify-center rounded-sm bg-orange-500 px-4 text-sm font-medium text-white no-underline transition-colors hover:bg-orange-600"
            >
              Get a quote
            </Link>
            <a
              href={whatsappUrl(bulkQuoteMessage(`equipment in ${cityName}`))}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center justify-center rounded-sm border border-[#171614]/20 px-4 text-sm font-medium text-[#171614] no-underline transition-colors hover:border-[#171614]"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
