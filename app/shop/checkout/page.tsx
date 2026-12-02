import type { Metadata } from "next";
import CheckoutForm from "@/components/shop/CheckoutForm";
import { playfair } from "@/components/shop/styles";
import { PulsePantryMark } from "@/components/shop/PulsePantryMark";

export const metadata: Metadata = {
  title: "Checkout — The Pulse Pantry",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <main className="w-full bg-[#0f0e0d] text-[#f2efe9]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-28 md:pt-32">
        <PulsePantryMark as="p" className="mb-2 text-2xl font-bold tracking-tight text-[#f2efe9]" />
        <h1 className="mb-2 text-3xl font-black md:text-4xl" style={playfair}>Checkout</h1>
        <p className="mb-8 text-sm text-[#8c8680]">No online payment. Place the order, pay by bank transfer, and our team will call to confirm the order and logistics cost.</p>
        <CheckoutForm />
      </section>
    </main>
  );
}
