import type { Metadata } from "next";
import Link from "next/link";
import PolicyLayout from "@/components/PolicyLayout";
import { BUSINESS_DETAILS } from "@/lib/shop/config";

export const metadata: Metadata = {
  title: "Privacy Policy | Kitchen Pulse LLP",
  description:
    "How Kitchen Pulse LLP collects, uses, and protects customer and payment information on kitchenpulse.in and The Pulse Pantry.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      title="Privacy Policy"
      subtitle="How Kitchen Pulse LLP handles your business, order, and payment data."
      lastUpdated="29 December 2026"
    >
      <p>
        <strong>{BUSINESS_DETAILS.legalName}</strong> (&ldquo;Kitchen Pulse&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;)
        respects your privacy. This Privacy Policy explains how we collect, use, and safeguard information when you
        visit <strong>kitchenpulse.in</strong>, order from <strong>The Pulse Pantry</strong>, or use our support portal.
      </p>

      <h2>1. Information We Collect</h2>
      <ul>
        <li>
          <strong>Order &amp; billing information:</strong> Name, phone number, email address, company/outlet name,
          GSTIN (when provided), billing address, shipping address, and order notes.
        </li>
        <li>
          <strong>Payment metadata:</strong> Razorpay order IDs, payment IDs, and payment status.{" "}
          <strong>We do not collect or store your credit/debit card numbers, CVV, UPI PIN, or bank passwords.</strong>{" "}
          All online payments are processed directly by Razorpay in accordance with PCI-DSS security standards.
        </li>
        <li>
          <strong>Support &amp; inquiry records:</strong> Messages, project details, and photos you submit through our
          contact form, WhatsApp, email, or <Link href="/support" className="text-[#0f766e] underline">support portal</Link>.
        </li>
        <li>
          <strong>Browser storage:</strong> We use browser <code>localStorage</code> on your device to keep your
          shopping cart items and display your recent order receipt.
        </li>
      </ul>

      <h2>2. How We Use Your Information</h2>
      <ul>
        <li>To process, verify, and fulfill equipment orders and issue GST tax invoices.</li>
        <li>To coordinate pan-India logistics, dispatch updates, and after-sales support.</li>
        <li>To send transactional order confirmations and respond to quote or consulting inquiries.</li>
        <li>To comply with Indian tax, GST, and accounting record-keeping obligations.</li>
      </ul>

      <h2>3. Sharing of Information</h2>
      <p>
        We do not sell your personal or business contact data. We share necessary information only with trusted service
        providers required to operate your order—such as Razorpay (payment processing), logistics and courier partners
        (delivery), email delivery providers (order notifications), and statutory authorities when required by law.
      </p>

      <h2>4. Data Retention &amp; Security</h2>
      <p>
        We retain order and invoicing records for as long as required to fulfill your order, support warranty/service
        queries, and meet Indian GST and statutory retention requirements. We use HTTPS encryption and access controls
        to protect stored order records.
      </p>

      <h2>5. Contact &amp; Grievance Requests</h2>
      <p>
        To update or request deletion of non-statutory contact information, or to raise a privacy question, write to{" "}
        <a href="mailto:info@kitchenpulse.in" className="text-[#0f766e] underline">info@kitchenpulse.in</a>.{" "}

      </p>
      <p>
        <strong>Grievance Officer:</strong> Shubham Gupta, Designated Partner,{" "}
        <a href="mailto:info@kitchenpulse.in" className="text-[#0f766e] underline">info@kitchenpulse.in</a>
      </p>

    </PolicyLayout>
  );
}
