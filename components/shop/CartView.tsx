"use client";

import Link from "next/link";
import { useCart } from "@/lib/shop/useCart";
import { cartTotals, setQty } from "@/lib/shop/cart";
import { inr } from "@/lib/shop/format";
import { inputClass } from "./styles";
import { SHIPS_ON_ORDER_NOTE, BULK_CART_COPY } from "@/lib/shop/config";
import BulkDiscountCallout, { bulkSubjectFromCart } from "./BulkDiscountCallout";

export default function CartView() {
  const { items, ready } = useCart();
  if (!ready) return null;
  if (!items.length)
    return (
      <p className="text-[#4a453f]">
        Your cart is empty. <Link href="/shop" className="text-orange-500">Browse The Pulse Pantry →</Link>
      </p>
    );
  const t = cartTotals(items);
  return (
    <div className="space-y-6">
    <BulkDiscountCallout
      subject={bulkSubjectFromCart(items)}
      copy={BULK_CART_COPY}
      tone="light"
    />
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <ul className="divide-y divide-[#e8e0d4] border-y border-[#e8e0d4]">
        {items.map((i) => (
          <li key={i.key} className="flex gap-4 py-4">
            <div className="h-20 w-20 shrink-0 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {i.image && <img src={i.image} alt="" className="h-full w-full object-contain p-1" />}
            </div>
            <div className="flex-1">
              <Link href={`/shop/${i.slug}`} className="text-sm font-medium text-[#171614] no-underline hover:text-orange-500">
                {i.name}
              </Link>
              {i.variantName && <p className="text-xs text-[#8c8680]">{i.variantName}</p>}
              {i.shipsOnOrder && <p className="text-xs text-[#8c8680]">{SHIPS_ON_ORDER_NOTE}</p>}
              <p className="text-xs text-[#8c8680]">{inr(i.price)} each + {i.gstRate}% GST</p>
              <div className="mt-2 flex items-center gap-3">
                <input
                  type="number"
                  min={1}
                  max={9999}
                  value={i.qty}
                  onChange={(e) => setQty(i.key, Math.max(1, Number(e.target.value) || 1))}
                  className={`${inputClass} !w-20 py-1.5`}
                  aria-label="Quantity"
                />
                <button type="button" onClick={() => setQty(i.key, 0)} className="text-xs text-[#8c8680] hover:text-orange-500">
                  Remove
                </button>
              </div>
            </div>
            <p className="text-sm font-medium">{inr(i.price * i.qty)}</p>
          </li>
        ))}
      </ul>
      <aside className="h-fit rounded-sm border border-[#e8e0d4] bg-white p-5 text-sm">
        <div className="flex justify-between"><span className="text-[#8c8680]">Subtotal (excl. GST)</span><span>{inr(t.subtotal)}</span></div>
        <div className="mt-2 flex justify-between"><span className="text-[#8c8680]">GST</span><span>{inr(t.gst)}</span></div>
        <div className="mt-2 flex justify-between"><span className="text-[#8c8680]">Logistics</span><span>Confirmed on call</span></div>
        <div className="mt-3 flex justify-between border-t border-[#e8e0d4] pt-3 text-base font-semibold"><span>Total</span><span>{inr(t.total)}</span></div>
        <Link
          href="/shop/checkout"
          className="mt-5 flex min-h-[44px] items-center justify-center rounded-sm bg-orange-500 text-[12px] font-medium uppercase tracking-[0.14em] text-white no-underline hover:bg-orange-600"
        >
          Checkout
        </Link>
      </aside>
    </div>
    </div>
  );
}
