import type { Metadata } from "next";
import CheckoutForm from "@/components/shop/CheckoutForm";
import ShopShell from "@/components/shop/ShopShell";
import { playfair } from "@/components/shop/styles";
import { isOnlineOrdersUiEnabled } from "@/lib/shop/config";

export const metadata: Metadata = {
  title: "Checkout — The Pulse Pantry",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  const onlineOrders = isOnlineOrdersUiEnabled();
  return (
    <ShopShell narrow>
      <h1 className="mb-2 text-3xl font-black md:text-4xl" style={playfair}>Checkout</h1>
      <p className="mb-8 text-sm text-[#6e6860]">
        {onlineOrders
          ? "Pay securely online via Razorpay (UPI, cards, net banking) or place an order by bank transfer. GST invoice issued for all orders."
          : "No online payment. Place the order, pay by bank transfer, and our team will call to confirm the order and logistics cost."}
      </p>
      <CheckoutForm />
    </ShopShell>
  );
}
