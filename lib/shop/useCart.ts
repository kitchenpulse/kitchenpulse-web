"use client";

import { useSyncExternalStore } from "react";
import { subscribeCart, type CartItem } from "./cart";

const EMPTY: CartItem[] = [];
let cacheRaw: string | null = null;
let cacheVal: CartItem[] = EMPTY;

function snapshot(): CartItem[] {
  const raw = window.localStorage.getItem("kp_cart_v1") || "[]";
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    try {
      const v = JSON.parse(raw);
      cacheVal = Array.isArray(v) ? v : EMPTY;
    } catch {
      cacheVal = EMPTY;
    }
  }
  return cacheVal;
}

export function useCart() {
  const items = useSyncExternalStore(subscribeCart, snapshot, () => EMPTY);
  const ready = useSyncExternalStore(subscribeCart, () => true, () => false);
  return { items, ready };
}
