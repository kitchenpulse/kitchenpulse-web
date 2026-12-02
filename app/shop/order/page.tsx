import type { Metadata } from "next";
import OrderConfirmation from "@/components/shop/OrderConfirmation";
import ShopShell from "@/components/shop/ShopShell";

export const metadata: Metadata = { title: "Order confirmation — The Pulse Pantry", robots: { index: false, follow: false } };

export default function OrderPage() {
  return (
    <ShopShell narrow>
      <OrderConfirmation />
    </ShopShell>
  );
}
