/**
 * Kitchen Pulse e-store configuration.
 * Bank details shown on the order confirmation page and in order emails.
 */
export const BANK_DETAILS = {
  accountName: "Kitchen Pulse LLP",
  bankName: "Kotak Mahindra Bank",
  accountType: "Current",
  accountNumber: "6550788139",
  ifsc: "KKBK0001472",
} as const;

export const ORDER_EMAIL_TO = "info@kitchenpulse.in";
export const SHOP_WHATSAPP_NUMBER = "919167636653";
export const ORDER_CONFIRM_TEXT =
  "Our team will call you to confirm the order and logistics cost.";
export const SHOP_PAGE_SIZE = 24;
