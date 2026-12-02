"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/shop/useCart";
import { PulsePantryMark } from "./PulsePantryMark";
import ShopSearch from "./ShopSearch";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";

function StoreHeaderInner() {
  const { items } = useCart();
  const count = items.reduce((a, i) => a + i.qty, 0);
  const q = useSearchParams().get("q") ?? "";

  useEffect(() => {
    const html = document.documentElement;
    const prevScheme = html.style.colorScheme;
    html.style.colorScheme = "light";
    html.classList.remove("dark");
    return () => {
      html.style.colorScheme = prevScheme;
      html.classList.add("dark");
    };
  }, []);
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#e0d8cc] bg-[#f6f1e8]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 shrink-0 items-center gap-2.5">
          <Link href="/" className="shrink-0 no-underline" aria-label="Kitchen Pulse home">
            {/* Tight crop of the existing /assets/bg.png mark, inverted dark for the cream store bar. */}
            <img
              src="/assets/kitchen-pulse-mark.png"
              alt="Kitchen Pulse"
              className="h-10 w-auto object-contain sm:h-11"
              style={{ filter: "brightness(0)" }}
            />
          </Link>
          <div className="min-w-0">
            <Link href="/shop" className="block no-underline" aria-label="The Pulse Pantry home">
              <PulsePantryMark as="span" className="block text-[20px] font-black leading-none tracking-tight text-[#171614] sm:text-[24px]" />
            </Link>
            <Link
              href="/"
              className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.14em] text-[#6e6860] no-underline hover:text-[#171614]"
            >
              by Kitchen Pulse
            </Link>
          </div>
        </div>
        <div className="hidden min-w-0 flex-1 justify-center md:flex">
          <ShopSearch defaultValue={q} />
        </div>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Link
            href="/contact"
            className="hidden rounded-sm border border-[#d4ccc0] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#171614] no-underline hover:border-orange-500 hover:text-orange-600 lg:inline"
          >
            Book a consultation
          </Link>
          <Link
            href="/shop/cart"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-sm text-[#171614] no-underline hover:bg-white"
            aria-label={count ? `Cart, ${count} items` : "Cart"}
          >
            <ShoppingCart size={20} />
            {count > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0f766e] px-1 text-[10px] font-semibold text-white">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>
        </div>
      </div>
      <div className="px-4 pb-2.5 md:hidden">
        <ShopSearch defaultValue={q} />
      </div>
    </header>
  );
}

export default function StoreHeader() {
  return (
    <Suspense fallback={<header className="fixed inset-x-0 top-0 z-50 h-16 border-b border-[#e0d8cc] bg-[#f6f1e8]" />}>
      <StoreHeaderInner />
    </Suspense>
  );
}
