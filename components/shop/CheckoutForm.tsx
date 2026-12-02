"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/lib/shop/useCart";
import { cartTotals, clearCart } from "@/lib/shop/cart";
import { inr } from "@/lib/shop/format";
import { GSTIN_RE, type Address } from "@/lib/shop/order";
import { SHIPS_ON_ORDER_NOTE, BULK_CART_COPY } from "@/lib/shop/config";
import BulkDiscountCallout, { bulkSubjectFromCart } from "./BulkDiscountCallout";
import { inputClass } from "./styles";

const emptyAddr: Address = { line1: "", line2: "", city: "", state: "", pincode: "" };

function AddressFields({ label, value, onChange }: { label: string; value: Address; onChange: (a: Address) => void }) {
  const set = (k: keyof Address) => (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...value, [k]: e.target.value });
  return (
    <fieldset className="space-y-3">
      <legend className="mb-2 text-sm font-medium text-[#171614]">{label}</legend>
      <input required placeholder="Address line 1" value={value.line1} onChange={set("line1")} className={inputClass} />
      <input placeholder="Address line 2 (optional)" value={value.line2} onChange={set("line2")} className={inputClass} />
      <div className="grid grid-cols-3 gap-3">
        <input required placeholder="City" value={value.city} onChange={set("city")} className={inputClass} />
        <input required placeholder="State" value={value.state} onChange={set("state")} className={inputClass} />
        <input required placeholder="Pincode" pattern="[1-9][0-9]{5}" inputMode="numeric" value={value.pincode} onChange={set("pincode")} className={inputClass} />
      </div>
    </fieldset>
  );
}

export default function CheckoutForm() {
  const router = useRouter();
  const { items, ready } = useCart();
  const [f, setF] = useState({ name: "", company: "", phone: "", email: "", gstin: "", notes: "" });
  const [billing, setBilling] = useState<Address>(emptyAddr);
  const [shipping, setShipping] = useState<Address>(emptyAddr);
  const [same, setSame] = useState(true);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  if (!ready) return null;
  if (!items.length)
    return (
      <p className="text-[#4a453f]">
        Your cart is empty. <Link href="/shop" className="text-orange-500">Browse The Pulse Pantry →</Link>
      </p>
    );
  const t = cartTotals(items);
  const gstinUpper = f.gstin.trim().toUpperCase();
  const gstinInvalid = gstinUpper.length > 0 && !GSTIN_RE.test(gstinUpper);
  const field = (k: keyof typeof f) => ({
    value: f[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value }),
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (gstinInvalid) return setErr("GSTIN format is invalid (e.g. 27ABCDE1234F1Z5).");
    setBusy(true);
    setErr("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...f,
          gstin: gstinUpper,
          billing,
          shipping: same ? billing : shipping,
          sameAsBilling: same,
          items: items.map((i) => ({ slug: i.slug, variantId: i.variantId, qty: i.qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not place the order");
      window.localStorage.setItem("kp_last_order", JSON.stringify(data));
      clearCart();
      router.push(`/shop/order?id=${encodeURIComponent(data.orderId)}`);
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Could not place the order");
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
    <BulkDiscountCallout
      subject={bulkSubjectFromCart(items)}
      copy={BULK_CART_COPY}
      tone="light"
    />
    <form onSubmit={submit} className="grid gap-10 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <input required placeholder="Full name" {...field("name")} className={inputClass} />
          <input placeholder="Company / outlet (optional)" {...field("company")} className={inputClass} />
          <input required type="tel" placeholder="Mobile number" {...field("phone")} className={inputClass} />
          <input required type="email" placeholder="Email" {...field("email")} className={inputClass} />
          <div className="sm:col-span-2">
            <input placeholder="GSTIN (optional)" maxLength={15} {...field("gstin")} className={`${inputClass} uppercase`} />
            {gstinInvalid && <p className="mt-1 text-xs text-red-400">GSTIN should look like 27ABCDE1234F1Z5.</p>}
          </div>
        </div>
        <AddressFields label="Billing address" value={billing} onChange={setBilling} />
        <label className="flex items-center gap-2 text-sm text-[#4a453f]">
          <input type="checkbox" checked={same} onChange={(e) => setSame(e.target.checked)} /> Shipping address same as billing
        </label>
        {!same && <AddressFields label="Shipping address" value={shipping} onChange={setShipping} />}
        <textarea placeholder="Notes (delivery timing, site access, etc.)" rows={4} {...field("notes")} className={inputClass} />
      </div>
      <aside className="h-fit rounded-sm border border-[#e8e0d4] bg-white p-5 text-sm">
        <p className="mb-3 font-medium">Order summary</p>
        <ul className="mb-4 space-y-2">
          {items.map((i) => (
            <li key={i.key} className="flex justify-between gap-3 text-xs">
              <span className="text-[#4a453f]">{i.qty} × {i.name}{i.variantName ? ` (${i.variantName})` : ""}</span>
              <span>{inr(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between"><span className="text-[#8c8680]">Subtotal</span><span>{inr(t.subtotal)}</span></div>
        <div className="mt-1 flex justify-between"><span className="text-[#8c8680]">GST</span><span>{inr(t.gst)}</span></div>
        <div className="mt-1 flex justify-between"><span className="text-[#8c8680]">Logistics</span><span>Confirmed on call</span></div>
        <div className="mt-3 flex justify-between border-t border-[#e8e0d4] pt-3 text-base font-semibold"><span>Total</span><span>{inr(t.total)}</span></div>
        {items.some((i) => i.shipsOnOrder) && (
          <p className="mt-3 text-xs text-[#8c8680]">{SHIPS_ON_ORDER_NOTE}</p>
        )}
        <p className="mt-3 text-xs text-[#8c8680]">Pay by bank transfer. Bank details are shown after you place the order. Nothing is charged online.</p>
        {err && <p className="mt-3 text-xs text-red-400">{err}</p>}
        <button
          disabled={busy}
          className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-sm bg-orange-500 text-[12px] font-medium uppercase tracking-[0.14em] text-white hover:bg-orange-600 disabled:opacity-60"
        >
          {busy ? "Placing order…" : "Place order"}
        </button>
      </aside>
    </form>
    </div>
  );
}
