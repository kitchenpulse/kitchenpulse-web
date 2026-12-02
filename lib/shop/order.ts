export const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export type Address = { line1: string; line2?: string; city: string; state: string; pincode: string };

export type OrderRequest = {
  name: string;
  company?: string;
  phone: string;
  email: string;
  gstin?: string;
  billing: Address;
  shipping: Address;
  sameAsBilling?: boolean;
  notes?: string;
  items: { slug: string; variantId: string | null; qty: number }[];
};

export type OrderLine = {
  slug: string;
  name: string;
  variantName: string | null;
  sku: string | null;
  qty: number;
  price: number;
  gstRate: number;
  lineTotal: number;
  gst: number;
};

export type OrderResult = {
  orderId: string;
  createdAt: string;
  customer: Omit<OrderRequest, "items">;
  lines: OrderLine[];
  subtotal: number;
  gst: number;
  total: number;
  emailed: boolean;
  emailId?: string;
};

export function addressText(a: Address) {
  return [a.line1, a.line2, `${a.city}, ${a.state} ${a.pincode}`].filter(Boolean).join(", ");
}
