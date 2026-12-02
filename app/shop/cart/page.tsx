import type { Metadata } from "next";
import CartView from "@/components/shop/CartView";
import { playfair } from "@/components/shop/styles";
import { PulsePantryMark } from "@/components/shop/PulsePantryMark";

export const metadata: Metadata = {
  title: "Your cart — The Pulse Pantry",
  robots: { index: false, follow: true },
  alternates: { canonical: "/shop/cart" },
};

export default function CartPage() {
  return (
    <main className="w-full bg-[#0f0e0d] text-[#f2efe9]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-28 md:pt-32">
        <PulsePantryMark as="p" className="mb-2 text-2xl font-bold tracking-tight text-[#f2efe9]" />
        <h1 className="mb-8 text-3xl font-black md:text-4xl" style={playfair}>Your cart</h1>
        <CartView />
      </section>
    </main>
  );
}
