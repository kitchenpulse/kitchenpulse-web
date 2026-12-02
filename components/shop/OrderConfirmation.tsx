"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { BANK_DETAILS, ORDER_CONFIRM_TEXT, SHOP_WHATSAPP_NUMBER } from "@/lib/shop/config";
import { addressText, type OrderResult } from "@/lib/shop/order";
import { inr } from "@/lib/shop/format";
import { playfair } from "./styles";

export default function OrderConfirmation() {
  const raw = useSyncExternalStore(
    () => () => {},
    () => `${window.localStorage.getItem("kp_last_order") ?? ""}\u0000${window.location.search}`,
    () => null,
  );
  const ready = raw !== null;
  const order = useMemo<OrderResult | null>(() => {
    if (!raw) return null;
    const [json, search] = raw.split("\u0000");
    try {
      const o = JSON.parse(json || "null");
      const id = new URLSearchParams(search).get("id");
      return o && (!id || o.orderId === id) ? o : null;
    } catch {
      return null;
    }
  }, [raw]);
  if (!ready) return null;
  if (!order)
    return (
      <p className="text-[#b0aaa2]">
        We couldn&apos;t find this order on this device. <Link href="/shop" className="text-orange-500">Back to The Pulse Pantry</Link>
      </p>
    );
  const waText = [
    `Hi Kitchen Pulse, I placed order ${order.orderId}.`,
    ...order.lines.map((l) => `- ${l.qty} x ${l.name}${l.variantName ? ` (${l.variantName})` : ""} @ ${inr(l.price)} + GST`),
    `Total: ${inr(order.total)} incl. GST (logistics extra)`,
    `Name: ${order.customer.name}${order.customer.company ? `, ${order.customer.company}` : ""}`,
    `Phone: ${order.customer.phone}`,
    `GSTIN: ${order.customer.gstin || "-"}`,
    `Ship to: ${addressText(order.customer.shipping)}`,
  ].join("\n");
  const wa = `https://wa.me/${SHOP_WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;
  const rows: [string, string][] = [
    ["Account name", BANK_DETAILS.accountName],
    ["Bank", BANK_DETAILS.bankName],
    ["Account type", BANK_DETAILS.accountType],
    ["Account number", BANK_DETAILS.accountNumber],
    ["IFSC", BANK_DETAILS.ifsc],
  ];
  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-orange-500">The Pulse Pantry — Order received</p>
        <h1 className="mt-2 text-3xl font-black md:text-4xl" style={playfair}>Thank you, {order.customer.name}</h1>
        <p className="mt-3 text-lg">Order ID: <strong className="text-orange-500">{order.orderId}</strong></p>
        <p className="mt-2 text-[#b0aaa2]">{ORDER_CONFIRM_TEXT}</p>
      </div>
      <div className="rounded-sm border border-orange-500/40 bg-[#171614] p-5">
        <h2 className="mb-3 text-xl font-bold" style={playfair}>Bank transfer details</h2>
        <table className="text-sm">
          <tbody>
            {rows.map(([k, v]) => (
              <tr key={k}><th className="py-1 pr-6 text-left font-normal text-[#8c8680]">{k}</th><td className="font-medium">{v}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-[#8c8680]">
          Please use <strong>{order.orderId}</strong> as the payment reference. Logistics cost is not charged online; we&apos;ll confirm it on the call before you pay.
        </p>
      </div>
      <div className="text-sm">
        <ul className="divide-y divide-white/10 border-y border-white/10">
          {order.lines.map((l) => (
            <li key={l.slug + (l.variantName ?? "")} className="flex justify-between gap-4 py-2">
              <span className="text-[#b0aaa2]">{l.qty} × {l.name}{l.variantName ? ` (${l.variantName})` : ""}</span>
              <span>{inr(l.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 max-w-xs space-y-1">
          <div className="flex justify-between"><span className="text-[#8c8680]">Subtotal</span><span>{inr(order.subtotal)}</span></div>
          <div className="flex justify-between"><span className="text-[#8c8680]">GST</span><span>{inr(order.gst)}</span></div>
          <div className="flex justify-between font-semibold"><span>Total</span><span>{inr(order.total)}</span></div>
        </div>
      </div>
      <div>
        <a href={wa} className="inline-flex min-h-[44px] items-center rounded-sm border border-white/20 px-6 text-[12px] font-medium uppercase tracking-[0.14em] text-[#f2efe9] no-underline hover:border-orange-500/50 hover:text-orange-500">
          Send order details on WhatsApp
        </a>
        {!order.emailed && (
          <p className="mt-2 text-xs text-[#8c8680]">Tap the button above so our team gets your order details right away.</p>
        )}
      </div>
    </div>
  );
}
