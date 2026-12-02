"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/shop/useCart";

export default function CartLink() {
  const { items } = useCart();
  const count = items.reduce((a, i) => a + i.qty, 0);
  return (
    <Link
      href="/shop/cart"
      className="inline-flex items-center gap-2 rounded-sm border border-white/20 px-4 py-2 text-sm text-[#f2efe9] no-underline hover:border-orange-500/50 hover:text-orange-500"
    >
      <ShoppingCart size={16} /> Cart{count ? ` (${count})` : ""}
    </Link>
  );
}
