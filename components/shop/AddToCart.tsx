"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { addToCart } from "@/lib/shop/cart";
import { inr, withGst } from "@/lib/shop/format";
import { lineDeliveryCharge } from "@/lib/shop/pricing";
import type { ShopVariant } from "@/lib/shop/types";
import { inputClass } from "./styles";
import {
  DELIVERY_NOTE_SHORT,
  SHOP_WHATSAPP_NUMBER,
  SHIPS_ON_ORDER_NOTE,
  isOnlineOrdersUiEnabled,
} from "@/lib/shop/config";

type Props = {
  slug: string;
  name: string;
  image: string | null;
  price: number;
  mrp: number | null;
  gstRate: number;
  inStock: boolean;
  variants: ShopVariant[];
};

export default function AddToCart(props: Props) {
  const router = useRouter();
  const [vid, setVid] = useState(props.variants[0]?.id ?? "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const onlineOrders = isOnlineOrdersUiEnabled();

  const v = props.variants.find((x) => x.id === vid);
  const price = v?.price ?? props.price;
  const mrp = v ? v.mrp : props.mrp;
  const deliveryEst = onlineOrders ? lineDeliveryCharge(price * qty) : 0;

  function addCurrentItem() {
    addToCart({
      slug: props.slug,
      variantId: v?.id ?? null,
      name: props.name,
      variantName: v && props.variants.length > 1 ? v.name : null,
      image: v?.image ?? props.image,
      price,
      gstRate: props.gstRate,
      qty,
      shipsOnOrder: !props.inStock,
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-baseline gap-3">
          <span className="text-3xl font-semibold text-[#171614]">{inr(price)}</span>
          {mrp && mrp > price ? <span className="text-sm text-[#8c8680] line-through">{inr(mrp)}</span> : null}
        </div>
        <p className="text-sm text-[#8c8680]">
          {props.gstRate ? `+ ${props.gstRate}% GST · ${inr(withGst(price, props.gstRate))} incl. GST` : "No GST"}
          {onlineOrders
            ? ` · Delivery ${inr(deliveryEst)}`
            : " · Logistics confirmed on call"}
        </p>
        {onlineOrders && <p className="mt-1 text-sm text-[#4a453f]">{DELIVERY_NOTE_SHORT}. For an express delivery quote, contact us on{" "}
            <a href={"https://wa.me/" + SHOP_WHATSAPP_NUMBER} target="_blank" rel="noopener noreferrer" className="text-[#0f766e] underline">WhatsApp</a>.</p>}
      </div>
      {props.variants.length > 1 && (
        <label className="block text-xs uppercase tracking-[0.14em] text-[#8c8680]">
          Option
          <select value={vid} onChange={(e) => setVid(e.target.value)} className={`${inputClass} mt-1`}>
            {props.variants.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name} — {inr(x.price)}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-[#4a453f]">
          Qty
          <input
            type="number"
            min={1}
            max={9999}
            value={qty}
            onChange={(e) => setQty(Math.max(1, Math.min(9999, Number(e.target.value) || 1)))}
            className={`${inputClass} w-24`}
          />
        </label>
        <button
          type="button"
          onClick={() => {
            addCurrentItem();
            setAdded(true);
          }}
          className="min-h-[44px] rounded-sm bg-orange-500 px-6 py-3 text-[12px] font-medium uppercase tracking-[0.14em] text-white hover:bg-orange-600"
        >
          Add to cart
        </button>
        {onlineOrders && (
          <button
            type="button"
            onClick={() => {
              addCurrentItem();
              router.push("/shop/checkout");
            }}
            className="min-h-[44px] rounded-sm border border-[#171614] bg-[#171614] px-6 py-3 text-[12px] font-medium uppercase tracking-[0.14em] text-white hover:bg-[#2a2724]"
          >
            Buy now
          </button>
        )}
        {added && (
          <Link href="/shop/cart" className="text-sm text-orange-500">
            Added — view cart →
          </Link>
        )}
      </div>
      {!props.inStock && (
        <p className="text-sm text-[#4a453f]">{SHIPS_ON_ORDER_NOTE}</p>
      )}
    </div>
  );
}
