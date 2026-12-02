import type { Metadata } from "next";
import OrderConfirmation from "@/components/shop/OrderConfirmation";

export const metadata: Metadata = { title: "Order confirmation — The Pulse Pantry", robots: { index: false, follow: false } };

export default function OrderPage() {
  return (
    <main className="w-full bg-[#0f0e0d] text-[#f2efe9]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <section className="mx-auto max-w-4xl px-6 pb-16 pt-28 md:pt-32">
        <OrderConfirmation />
      </section>
    </main>
  );
}
