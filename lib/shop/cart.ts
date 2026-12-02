"use client";

export type CartItem = {
  key: string; // slug or slug::variantId
  slug: string;
  variantId: string | null;
  name: string;
  variantName: string | null;
  image: string | null;
  price: number; // excl. GST, per unit
  gstRate: number;
  qty: number;
  shipsOnOrder?: boolean;
};

const KEY = "kp_cart_v1";
const EVT = "kp-cart-change";

export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function writeCart(items: CartItem[]) {
  window.localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(EVT));
}

export function addToCart(item: Omit<CartItem, "key">) {
  const key = item.variantId ? `${item.slug}::${item.variantId}` : item.slug;
  const items = readCart();
  const found = items.find((i) => i.key === key);
  if (found) found.qty = Math.min(9999, found.qty + item.qty);
  else items.push({ ...item, key });
  writeCart(items);
}

export function setQty(key: string, qty: number) {
  const items = readCart()
    .map((i) => (i.key === key ? { ...i, qty: Math.max(0, Math.min(9999, qty)) } : i))
    .filter((i) => i.qty > 0);
  writeCart(items);
}

export function clearCart() {
  writeCart([]);
}

export function subscribeCart(cb: () => void) {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function cartTotals(items: CartItem[]) {
  let subtotal = 0;
  let gst = 0;
  for (const i of items) {
    subtotal += i.price * i.qty;
    gst += Math.round(i.price * i.qty * (i.gstRate / 100));
  }
  return { subtotal, gst, total: subtotal + gst, count: items.reduce((a, i) => a + i.qty, 0) };
}
