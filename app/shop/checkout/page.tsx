import type { Metadata } from "next";
import CheckoutForm from "@/components/shop/CheckoutForm";
import ShopShell from "@/components/shop/ShopShell";
import { playfair } from "@/components/shop/styles";

export const metadata: Metadata = {
  title: "Checkout — The Pulse Pantry",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <ShopShell narrow>
      <h1 className="mb-2 text-3xl font-black md:text-4xl" style={playfair}>Checkout</h1>
      <p className="mb-8 text-sm text-[#6e6860]">No online payment. Place the order, pay by bank transfer, and our team will call to confirm the order and logistics cost.</p>
      <CheckoutForm />
    </ShopShell>
  );
}
