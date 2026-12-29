import type { Metadata } from "next";
import Link from "next/link";
import PolicyLayout from "@/components/PolicyLayout";
import { DELIVERY_CHARGE_BANDS, SHOP_WHATSAPP_NUMBER } from "@/lib/shop/config";

export const metadata: Metadata = {
  title: "Shipping Policy | The Pulse Pantry by Kitchen Pulse",
  description:
    "Pan-India commercial kitchen equipment shipping timelines, delivery charge bands, and site handover terms for orders on The Pulse Pantry by Kitchen Pulse LLP.",
  alternates: { canonical: "/shipping-policy" },
};

export default function ShippingPolicyPage() {
  return (
    <PolicyLayout
      title="Shipping Policy"
      subtitle="Pan-India delivery timelines, shipping charges, and handover terms for commercial kitchen equipment."
      lastUpdated="29 December 2026"
    >
      <p>
        This Shipping Policy applies to commercial kitchen equipment and supplies ordered through{" "}
        <strong>The Pulse Pantry</strong> (kitchenpulse.in/shop), operated by <strong>Kitchen Pulse LLP</strong>.
      </p>

      <h2>1. Serviceable Locations</h2>
      <p>
        We deliver across India to restaurants, cloud kitchens, hotels, cafés, bakeries, caterers, and institutional
        kitchens. Serviceability for remote PIN codes or restricted commercial zones is confirmed based on carrier
        availability.
      </p>

      <h2>2. Dispatch &amp; Delivery Timeline</h2>
      <ul>
        <li>
          <strong>Delivery usually takes 3–5 days in metro cities and 5–7 days in other cities after dispatch confirmation. Express delivery options are available on request.</strong>
        </li>
        <li>
          For an express delivery quote, contact us on{" "}
          <a href={"https://wa.me/" + SHOP_WHATSAPP_NUMBER} className="text-[#0f766e] underline">WhatsApp</a>.
        </li>
        <li>
          <strong>Ships-on-order &amp; custom fabricated items:</strong> Stainless steel fabricated items, made-to-order
          sizes, and special-order commercial equipment have lead times confirmed on call or WhatsApp before dispatch.
        </li>
      </ul>

      <h2>3. Delivery Charges</h2>
      <p>
        Delivery charges for online orders are calculated per line item based on the item&apos;s ex-GST line total
        (unit price × quantity) and are shown transparently in your cart and at checkout before payment:
      </p>
      <ul>
        {DELIVERY_CHARGE_BANDS.map((b) => (
          <li key={b.label}>{b.label}</li>
        ))}
      </ul>
      <p>
        For bulk project orders, full kitchen fit-outs, or quote-only custom fabricated items, freight and logistics
        are quoted separately.{" "}
        Heavy or oversized machinery may need unloading support at site, which the customer arranges unless agreed otherwise.
      </p>

      <h2>4. Site Access, Unloading &amp; Inspection</h2>
      <ul>
        <li>
          Commercial kitchen equipment can be heavy or crated. The buyer is responsible for ensuring clear site access
          and unloading arrangements at the delivery address unless installation or turnkey fit-out has been separately
          contracted with Kitchen Pulse LLP.
        </li>
        <li>
          Please inspect packaging and equipment at the time of delivery. Report visible transit damage within
          48 hours of delivery, with photos, by raising a ticket on{" "}
          <Link href="/support" className="text-[#0f766e] underline">kitchenpulse.in/support</Link>. If you notice
          transit damage or a short delivery, also note it on the delivery receipt.
        </li>
      </ul>

      <h2>5. Order Tracking &amp; Support</h2>
      <p>
        Once your order is dispatched, our team shares carrier and dispatch details via email, phone, or WhatsApp. For
        delivery status or scheduling questions, contact us at{" "}
        <a href="mailto:info@kitchenpulse.in" className="text-[#0f766e] underline">info@kitchenpulse.in</a> or raise a
        ticket at <Link href="/support" className="text-[#0f766e] underline">kitchenpulse.in/support</Link>.
      </p>
    </PolicyLayout>
  );
}
