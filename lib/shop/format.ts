export function inr(n: number) {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}
export function withGst(price: number, gstRate: number) {
  return Math.round(price * (1 + gstRate / 100));
}
