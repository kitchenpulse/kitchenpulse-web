import type { Metadata } from "next";
import CartView from "@/components/shop/CartView";
import ShopShell from "@/components/shop/ShopShell";
import { playfair } from "@/components/shop/styles";

export const metadata: Metadata = {
  title: "Your cart — The Pulse Pantry",
  robots: { index: false, follow: true },
  alternates: { canonical: "/shop/cart" },
};

export default function CartPage() {
  return (
    <ShopShell narrow>
      <h1 className="mb-8 text-3xl font-black md:text-4xl" style={playfair}>Your cart</h1>
      <CartView />
    </ShopShell>
  );
}
