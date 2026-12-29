"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/lib/shop/useCart";
import { clearCart } from "@/lib/shop/cart";
import { computeCartPricing, lineDeliveryCharge } from "@/lib/shop/pricing";
import { inr } from "@/lib/shop/format";
import { GSTIN_RE, type Address } from "@/lib/shop/order";
import {
  BULK_CART_COPY,
  DELIVERY_NOTE_SHORT,
  SHOP_WHATSAPP_NUMBER,
  INDIAN_STATES,
  SHIPS_ON_ORDER_NOTE,
  STORE_NAME,
  cartQuoteMessage,
  isOnlineOrdersUiEnabled,
  isRazorpayEnabled,
} from "@/lib/shop/config";
import BulkDiscountCallout from "./BulkDiscountCallout";
import { inputClass } from "./styles";

type RazorpayHandlerResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string; contact: string };
  notes?: Record<string, string>;
  theme?: { color: string };
  handler: (response: RazorpayHandlerResponse) => void;
  modal?: { ondismiss?: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void;
      on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
    };
  }
}

let razorpayScriptPromise: Promise<boolean> | null = null;
function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.async = true;
      s.onload = () => resolve(Boolean(window.Razorpay));
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });
  }
  return razorpayScriptPromise;
}

const emptyAddr: Address = { line1: "", line2: "", city: "", state: "", pincode: "" };

function AddressFields({ label, value, onChange }: { label: string; value: Address; onChange: (a: Address) => void }) {
  const set = (k: keyof Address) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    onChange({ ...value, [k]: e.target.value });
  return (
    <fieldset className="space-y-3">
      <legend className="mb-2 text-sm font-medium text-[#171614]">{label}</legend>
      <input required placeholder="Address line 1" value={value.line1} onChange={set("line1")} className={inputClass} />
      <input placeholder="Address line 2 (optional)" value={value.line2} onChange={set("line2")} className={inputClass} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input required placeholder="City" value={value.city} onChange={set("city")} className={inputClass} />
        <select required value={value.state} onChange={set("state")} className={inputClass} aria-label="State">
          <option value="">Select state / UT</option>
          {INDIAN_STATES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <input
          required
          placeholder="PIN code"
          pattern="[1-9][0-9]{5}"
          inputMode="numeric"
          maxLength={6}
          value={value.pincode}
          onChange={set("pincode")}
          className={inputClass}
        />
      </div>
    </fieldset>
  );
}

export default function CheckoutForm() {
  const router = useRouter();
  const { items, ready } = useCart();
  const onlineOrdersUi = isOnlineOrdersUiEnabled();
  const razorpayReady = isRazorpayEnabled();

  const [f, setF] = useState({ name: "", company: "", phone: "", email: "", gstin: "", notes: "" });
  const [billing, setBilling] = useState<Address>(emptyAddr);
  const [shipping, setShipping] = useState<Address>(emptyAddr);
  const [same, setSame] = useState(true);
  const [err, setErr] = useState("");
  const [busyMode, setBusyMode] = useState<null | "razorpay" | "bank">(null);

  if (!ready) return null;
  if (!items.length)
    return (
      <p className="text-[#4a453f]">
        Your cart is empty. <Link href="/shop" className="text-orange-500">Browse The Pulse Pantry →</Link>
      </p>
    );

  const t = computeCartPricing(items, onlineOrdersUi);
  const gstinUpper = f.gstin.trim().toUpperCase();
  const gstinInvalid = gstinUpper.length > 0 && !GSTIN_RE.test(gstinUpper);
  const field = (k: keyof typeof f) => ({
    value: f[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value }),
  });

  function buildPayload() {
    return {
      ...f,
      gstin: gstinUpper,
      billing,
      shipping: same ? billing : shipping,
      sameAsBilling: same,
      items: items.map((i) => ({ slug: i.slug, variantId: i.variantId, qty: i.qty })),
    };
  }

  async function submitBankTransfer() {
    if (gstinInvalid) return setErr("GSTIN format is invalid (e.g. 27ABCDE1234F1Z5).");
    setBusyMode("bank");
    setErr("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not place the order");
      window.localStorage.setItem("kp_last_order", JSON.stringify(data));
      clearCart();
      router.push(`/shop/order?id=${encodeURIComponent(data.orderId)}`);
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Could not place the order");
      setBusyMode(null);
    }
  }

  async function submitRazorpay() {
    if (gstinInvalid) return setErr("GSTIN format is invalid (e.g. 27ABCDE1234F1Z5).");
    setBusyMode("razorpay");
    setErr("");
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error("Could not load Razorpay checkout. Please check your connection and try again.");
      }

      const createRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });
      const created = await createRes.json();
      if (!createRes.ok) throw new Error(created.error || "Could not start online payment.");

      const rzp = new window.Razorpay({
        key: created.keyId,
        amount: created.amountPaise,
        currency: created.currency || "INR",
        name: STORE_NAME,
        description: `Order ${created.orderId}`,
        order_id: created.razorpayOrderId,
        prefill: {
          name: f.name.trim(),
          email: f.email.trim(),
          contact: f.phone.trim(),
        },
        notes: { orderId: created.orderId },
        theme: { color: "#f97316" },
        modal: {
          ondismiss: () => {
            setBusyMode(null);
          },
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: created.orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verified = await verifyRes.json();
            if (!verifyRes.ok) throw new Error(verified.error || "Payment verification failed.");
            window.localStorage.setItem("kp_last_order", JSON.stringify(verified));
            clearCart();
            router.push(`/shop/order?id=${encodeURIComponent(verified.orderId)}`);
          } catch (verifyErr) {
            setErr(
              verifyErr instanceof Error
                ? verifyErr.message
                : "Payment succeeded but verification failed. Please contact info@kitchenpulse.in.",
            );
            setBusyMode(null);
          }
        },
      });

      rzp.on("payment.failed", (resp) => {
        setErr(resp?.error?.description || "Payment failed. Please try again or choose another payment method.");
        setBusyMode(null);
      });

      rzp.open();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Could not initialize payment.");
      setBusyMode(null);
    }
  }

  function onFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (onlineOrdersUi && razorpayReady) {
      void submitRazorpay();
    } else if (!onlineOrdersUi) {
      void submitBankTransfer();
    } else {
      setErr("Online payment is in preview mode (Razorpay keys are not configured yet).");
    }
  }

  return (
    <div className="space-y-6">
      <BulkDiscountCallout
        message={cartQuoteMessage(items)}
        copy={BULK_CART_COPY}
        tone="light"
      />
      {onlineOrdersUi && !razorpayReady && (
        <div className="rounded-sm border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <strong>Preview mode:</strong> Online payment UI and delivery charges are shown for review. Live Razorpay checkout activates automatically once Razorpay API keys are configured.
        </div>
      )}
      <form onSubmit={onFormSubmit} className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <input required placeholder="Full name" {...field("name")} className={inputClass} />
            <input placeholder="Company / outlet (optional, for GST invoice)" {...field("company")} className={inputClass} />
            <input required type="tel" placeholder="Mobile number" {...field("phone")} className={inputClass} />
            <input required type="email" placeholder="Email" {...field("email")} className={inputClass} />
            <div className="sm:col-span-2">
              <input placeholder="GSTIN (optional, for B2B GST invoice)" maxLength={15} {...field("gstin")} className={`${inputClass} uppercase`} />
              {gstinInvalid && <p className="mt-1 text-xs text-red-500">GSTIN should look like 27ABCDE1234F1Z5.</p>}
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
            {items.map((i) => {
              const lineAmount = i.price * i.qty;
              const lineDelivery = onlineOrdersUi ? lineDeliveryCharge(lineAmount) : 0;
              return (
                <li key={i.key} className="flex justify-between gap-3 text-xs">
                  <span className="text-[#4a453f]">
                    {i.qty} × {i.name}
                    {i.variantName ? ` (${i.variantName})` : ""}
                    {onlineOrdersUi && (
                      <span className="block text-[11px] text-[#8c8680]">Delivery: {inr(lineDelivery)}</span>
                    )}
                  </span>
                  <span className="shrink-0">{inr(lineAmount)}</span>
                </li>
              );
            })}
          </ul>
          <div className="flex justify-between">
            <span className="text-[#8c8680]">Subtotal (excl. GST)</span>
            <span>{inr(t.subtotal)}</span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-[#8c8680]">GST</span>
            <span>{inr(t.gst)}</span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-[#8c8680]">
              {onlineOrdersUi ? "Delivery" : "Logistics"}
            </span>
            <span>{onlineOrdersUi ? inr(t.deliveryCharge) : "Confirmed on call"}</span>
          </div>
          {onlineOrdersUi && <p className="text-xs leading-relaxed text-[#6e6860]">{DELIVERY_NOTE_SHORT}. For an express delivery quote, contact us on{" "}
            <a href={"https://wa.me/" + SHOP_WHATSAPP_NUMBER} target="_blank" rel="noopener noreferrer" className="text-[#0f766e] underline">WhatsApp</a>.</p>}
          <div className="mt-3 flex justify-between border-t border-[#e8e0d4] pt-3 text-base font-semibold">
            <span>Total</span>
            <span>{inr(t.total)}</span>
          </div>
          {items.some((i) => i.shipsOnOrder) && (
            <p className="mt-3 text-xs text-[#8c8680]">{SHIPS_ON_ORDER_NOTE}</p>
          )}
          {onlineOrdersUi ? (
            <p className="mt-3 text-xs text-[#6e6860]">
              Secure online payment via Razorpay (UPI, cards, net banking). By placing an order you agree to our{" "}
              <Link href="/terms" className="text-[#0f766e] underline">Terms</Link>,{" "}
              <Link href="/shipping-policy" className="text-[#0f766e] underline">Shipping</Link> and{" "}
              <Link href="/refund-policy" className="text-[#0f766e] underline">Refund Policy</Link> (no returns).
            </p>
          ) : (
            <p className="mt-3 text-xs text-[#8c8680]">
              Pay by bank transfer. Bank details are shown after you place the order. Nothing is charged online.
            </p>
          )}
          {err && <p className="mt-3 text-xs text-red-600">{err}</p>}
          {onlineOrdersUi ? (
            <div className="mt-4 space-y-2.5">
              <button
                type="submit"
                disabled={busyMode !== null || !razorpayReady}
                className="flex min-h-[44px] w-full items-center justify-center rounded-sm bg-orange-500 text-[12px] font-medium uppercase tracking-[0.14em] text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busyMode === "razorpay"
                  ? "Opening Razorpay…"
                  : razorpayReady
                    ? `Pay ${inr(t.total)} online`
                    : `Pay ${inr(t.total)} (Razorpay keys required)`}
              </button>
              <button
                type="button"
                disabled={busyMode !== null}
                onClick={(e) => {
                  const form = e.currentTarget.form;
                  if (form && !form.reportValidity()) return;
                  void submitBankTransfer();
                }}
                className="flex min-h-[40px] w-full items-center justify-center rounded-sm border border-[#d4ccc0] bg-white text-[11px] font-medium uppercase tracking-[0.12em] text-[#4a453f] hover:border-[#171614] hover:text-[#171614] disabled:opacity-60"
              >
                {busyMode === "bank" ? "Placing order…" : "Or place order via bank transfer"}
              </button>
            </div>
          ) : (
            <button
              disabled={busyMode !== null}
              className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-sm bg-orange-500 text-[12px] font-medium uppercase tracking-[0.14em] text-white hover:bg-orange-600 disabled:opacity-60"
            >
              {busyMode === "bank" ? "Placing order…" : "Place order"}
            </button>
          )}
        </aside>
      </form>
    </div>
  );
}
