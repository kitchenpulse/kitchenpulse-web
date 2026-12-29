import type { Metadata } from "next";
import Link from "next/link";
import PolicyLayout from "@/components/PolicyLayout";
import { BUSINESS_DETAILS } from "@/lib/shop/config";

export const metadata: Metadata = {
  title: "Terms & Conditions | Kitchen Pulse LLP",
  description:
    "Terms and conditions governing use of kitchenpulse.in and commercial kitchen equipment purchases on The Pulse Pantry by Kitchen Pulse LLP.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <PolicyLayout
      title="Terms & Conditions"
      subtitle="Terms of use and commercial sale for kitchenpulse.in and The Pulse Pantry."
      lastUpdated="29 December 2026"
    >
      <p>
        Welcome to <strong>kitchenpulse.in</strong> and <strong>The Pulse Pantry</strong>, operated by{" "}
        <strong>{BUSINESS_DETAILS.legalName}</strong> (GSTIN: {BUSINESS_DETAILS.gstin}). By accessing this website or
        placing an order, you agree to these Terms &amp; Conditions.
      </p>

      <h2>1. Commercial B2B Nature of Sales</h2>
      <p>
        Equipment and services offered by Kitchen Pulse LLP are intended for commercial food-service buyers including
        restaurants, cloud kitchens, hotels, cafés, bakeries, caterers, and institutional kitchens. Buyers are
        responsible for verifying electrical load, gas connection, ventilation/HVAC, plumbing, and space dimensions
        prior to ordering.
      </p>

      <h2>2. Product Listings, Pricing &amp; GST</h2>
      <ul>
        <li>
          Product prices shown on The Pulse Pantry are customer prices <strong>excluding GST</strong> unless explicitly
          stated otherwise. Applicable GST (typically 18% or 5% depending on the product category) and delivery charges
          are calculated and displayed at checkout before payment.
        </li>
        <li>
          We issue GST tax invoices for all completed orders. If you require B2B input tax credit, please provide your
          accurate legal company name and 15-digit GSTIN at checkout.
        </li>
        <li>
          Certain custom stainless steel fabricated items and specialized machines are quote-only; final pricing,
          specifications, and lead times for those items are confirmed via written quotation.
        </li>
        <li>
          Product photographs are representative of the listed commercial model. Minor finish or design updates by
          manufacturers do not constitute a defect.
        </li>
      </ul>

      <h2>3. Payments</h2>
      <p>
        Online payments are processed securely through <strong>Razorpay</strong> (UPI, credit/debit cards, net banking,
        and supported wallets). Orders may also be placed via bank transfer (NEFT/RTGS/IMPS) where offered. An order is
        confirmed only upon payment verification and acceptance by Kitchen Pulse LLP.
      </p>

      <h2>4. Shipping, Returns &amp; Refunds</h2>
      <p>
        Delivery timelines, delivery charge bands, and site-handover terms are governed by our{" "}
        <Link href="/shipping-policy" className="text-[#0f766e] underline">Shipping Policy</Link>. All sales are subject
        to our{" "}
        <Link href="/refund-policy" className="text-[#0f766e] underline">Refund, Return &amp; Cancellation Policy</Link>{" "}
        (no returns after delivery).
      </p>

      <h2>5. Warranty &amp; After-Sales Support</h2>
      <p>
        Branded commercial equipment carries the respective manufacturer&apos;s warranty subject to manufacturer terms
        and proper commercial installation.{" "}
        <em>[TO CONFIRM: Kitchen Pulse own-brand equipment warranty duration and service coverage terms]</em>. For
        service or issue tracking, use our support portal at{" "}
        <Link href="/support" className="text-[#0f766e] underline">kitchenpulse.in/support</Link>.
      </p>

      <h2>6. Limitation of Liability</h2>
      <p>
        To the maximum extent permitted by applicable Indian law, Kitchen Pulse LLP shall not be liable for indirect,
        incidental, or consequential damages including loss of kitchen revenue, downtime, or site readiness delays. Our
        aggregate liability for any order shall not exceed the amount actually paid for that order.
      </p>

      <h2>7. Governing Law &amp; Jurisdiction</h2>
      <p>
        These Terms are governed by the laws of India. Any disputes arising out of or relating to orders placed on
        kitchenpulse.in shall be subject to the exclusive jurisdiction of the courts in Maharashtra, India{" "}
        <em>[TO CONFIRM: specific city/court jurisdiction, e.g., Panvel / Navi Mumbai / Mumbai]</em>.
      </p>
    </PolicyLayout>
  );
}
