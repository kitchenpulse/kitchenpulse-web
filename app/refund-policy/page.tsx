import type { Metadata } from "next";
import Link from "next/link";
import PolicyLayout from "@/components/PolicyLayout";

export const metadata: Metadata = {
  title: "Refund, Return & Cancellation Policy | The Pulse Pantry by Kitchen Pulse",
  description:
    "Return, cancellation, and refund terms for commercial kitchen equipment ordered from The Pulse Pantry by Kitchen Pulse LLP.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  return (
    <PolicyLayout
      title="Refund, Return & Cancellation Policy"
      subtitle="Commercial B2B terms for returns, order cancellations, and refunds on The Pulse Pantry."
      lastUpdated="29 December 2026"
    >
      <p>
        This policy governs returns, cancellations, and refunds for orders placed on{" "}
        <strong>The Pulse Pantry</strong> (kitchenpulse.in/shop), operated by <strong>Kitchen Pulse LLP</strong>.
      </p>

      <h2>1. No Returns Policy</h2>
      <p>
        All commercial kitchen equipment, refrigeration units, stainless steel fabrication, and supplies sold on The
        Pulse Pantry are sold on a <strong>no-return basis</strong>. Because commercial equipment is
        shipped specifically for B2B installation and food-service use, we do not accept returns or exchanges after
        delivery.
      </p>

      <h2>2. Order Cancellations</h2>
      <ul>
        <li>
          Orders may be cancelled only before dispatch by contacting us immediately at{" "}
          <a href="mailto:info@kitchenpulse.in" className="text-[#0f766e] underline">info@kitchenpulse.in</a> or via{" "}
          <Link href="/support" className="text-[#0f766e] underline">kitchenpulse.in/support</Link>.{" "}
          If you cancel before dispatch, you will receive a full refund minus any payment gateway charges.
        </li>
        <li>
          Once an order has been dispatched, it cannot be cancelled.
        </li>
      </ul>

      <h2>3. Eligible Refunds</h2>
      <p>Refunds are issued only in the following cases:</p>
      <ul>
        <li>
          <strong>Approved pre-dispatch cancellation:</strong> Where Kitchen Pulse LLP confirms cancellation before the
          order is handed over to the carrier.
        </li>
        <li>
          <strong>Failed or duplicate online payment:</strong> Where your bank/UPI/card was debited for a failed or
          duplicate Razorpay transaction and no corresponding order was fulfilled.
        </li>
        <li>
          <strong>Non-delivered orders:</strong> Where Kitchen Pulse LLP is unable to fulfill or deliver a confirmed,
          paid order due to stock unavailability or carrier non-delivery.
        </li>
      </ul>
      <p>
        <strong>Transit-damaged or wrong items:</strong> These are handled by repair or replacement through the carrier
        or manufacturer, not by cash refunds.
      </p>

      <h2>4. Refund Processing</h2>
      <ul>
        <li>
          Approved refunds are initiated within 5–7 working days to the original payment method (UPI, card, or
          bank account).
        </li>
        <li>
          The timing of the credit to your account depends on the issuing bank.
        </li>
      </ul>

      <h2>5. How to Request a Cancellation or Refund</h2>
      <p>
        Please raise a request at{" "}
        <Link href="/support" className="text-[#0f766e] underline">kitchenpulse.in/support</Link> or email{" "}
        <a href="mailto:info@kitchenpulse.in" className="text-[#0f766e] underline">info@kitchenpulse.in</a> with your
        Order ID (e.g., <code>KP-...</code>), Razorpay Payment ID, and registered phone number.
      </p>
    </PolicyLayout>
  );
}
