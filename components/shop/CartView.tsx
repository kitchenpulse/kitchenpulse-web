"use client";

import ShopImage from "./ShopImage";
import Link from "next/link";
import { useCart } from "@/lib/shop/useCart";
import { setQty } from "@/lib/shop/cart";
import { computeCartPricing, lineDeliveryCharge } from "@/lib/shop/pricing";
import { inr } from "@/lib/shop/format";
import { inputClass } from "./styles";
import {
  BULK_CART_COPY,
  DELIVERY_CHARGE_BANDS,
  DELIVERY_NOTE_SHORT,
  SHOP_WHATSAPP_NUMBER,
  SHIPS_ON_ORDER_NOTE,
  cartQuoteMessage,
  isOnlineOrdersUiEnabled,
} from "@/lib/shop/config";
import BulkDiscountCallout from "./BulkDiscountCallout";

export default function CartView() {
  const { items, ready } = useCart();
  const onlineOrders = isOnlineOrdersUiEnabled();

  if (!ready) return null;
  if (!items.length)
    return (
      <p className="text-[#4a453f]">
        Your cart is empty. <Link href="/shop" className="text-orange-500">Browse The Pulse Pantry →</Link>
      </p>
    );

  const t = computeCartPricing(items, onlineOrders);

  return (
    <div className="space-y-6">
      <BulkDiscountCallout
        message={cartQuoteMessage(items)}
        copy={BULK_CART_COPY}
        tone="light"
      />
      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <ul className="divide-y divide-[#e8e0d4] border-y border-[#e8e0d4]">
          {items.map((i) => {
            const lineAmount = i.price * i.qty;
            const lineDelivery = onlineOrders ? lineDeliveryCharge(lineAmount) : 0;
            return (
              <li key={i.key} className="flex gap-4 py-4">
                <div className="relative h-20 w-20 shrink-0 bg-white">
                  {i.image && <ShopImage src={i.image} alt="" sizes="80px" loading="lazy" className="object-contain p-1" />}
                </div>
                <div className="flex-1">
                  <Link href={`/shop/${i.slug}`} className="text-sm font-medium text-[#171614] no-underline hover:text-orange-500">
                    {i.name}
                  </Link>
                  {i.variantName && <p className="text-xs text-[#8c8680]">{i.variantName}</p>}
                  {i.shipsOnOrder && <p className="text-xs text-[#8c8680]">{SHIPS_ON_ORDER_NOTE}</p>}
                  <p className="text-xs text-[#8c8680]">
                    {inr(i.price)} each + {i.gstRate}% GST
                    {onlineOrders ? ` · Delivery ${inr(lineDelivery)}` : ""}
                  </p>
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
                <div className="text-right">
                  <p className="text-sm font-medium">{inr(lineAmount)}</p>
                  {onlineOrders && (
                    <p className="mt-0.5 text-[11px] text-[#8c8680]">+{inr(lineDelivery)} delivery</p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <aside className="h-fit rounded-sm border border-[#e8e0d4] bg-white p-5 text-sm">
          <div className="flex justify-between">
            <span className="text-[#8c8680]">Subtotal (excl. GST)</span>
            <span>{inr(t.subtotal)}</span>
          </div>
          <div className="mt-2 flex justify-between">
            <span className="text-[#8c8680]">GST</span>
            <span>{inr(t.gst)}</span>
          </div>
          <div className="mt-2 flex justify-between">
            <span className="text-[#8c8680]">
              {onlineOrders ? "Delivery" : "Logistics"}
            </span>
            <span>{onlineOrders ? inr(t.deliveryCharge) : "Confirmed on call"}</span>
          </div>
          {onlineOrders && <p className="text-xs leading-relaxed text-[#6e6860]">{DELIVERY_NOTE_SHORT}. For an express delivery quote, contact us on{" "}
            <a href={"https://wa.me/" + SHOP_WHATSAPP_NUMBER} target="_blank" rel="noopener noreferrer" className="text-[#0f766e] underline">WhatsApp</a>.</p>}
          <div className="mt-3 flex justify-between border-t border-[#e8e0d4] pt-3 text-base font-semibold">
            <span>Total</span>
            <span>{inr(t.total)}</span>
          </div>
          {onlineOrders && (
            <div className="mt-3 rounded-sm bg-[#fbfaf6] p-3 text-[11px] leading-relaxed text-[#6e6860]">
              <p className="font-medium text-[#4a453f]">Delivery charge per item (excl. GST):</p>
              <ul className="mt-1 space-y-0.5">
                {DELIVERY_CHARGE_BANDS.map((b) => (
                  <li key={b.label}>• {b.label}</li>
                ))}
              </ul>
              <p className="mt-1.5">
                No returns. See{" "}
                <Link href="/shipping-policy" className="text-[#0f766e] underline">Shipping</Link> &amp;{" "}
                <Link href="/refund-policy" className="text-[#0f766e] underline">Refund Policy</Link>.
              </p>
            </div>
          )}
          <Link
            href="/shop/checkout"
            className="mt-5 flex min-h-[44px] items-center justify-center rounded-sm bg-orange-500 text-[12px] font-medium uppercase tracking-[0.14em] text-white no-underline hover:bg-orange-600"
          >
            {onlineOrders ? "Proceed to checkout" : "Checkout"}
          </Link>
        </aside>
      </div>
    </div>
  );
}
