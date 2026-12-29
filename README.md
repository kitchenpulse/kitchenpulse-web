This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Shop (/shop)

- Catalogue data: `data/shop/products.json` and `data/shop/categories.json` (generated; read at runtime by `lib/shop/data.ts`).
- Internal SKU/slug history lives in `data/internal/sku-map.json` and is not served publicly. Shop SKUs use `KP-<DEPT>-<NNNN>`.
- Prices are Kitchen Pulse prices **excluding GST** (GST rate per product shown separately). Logistics is not charged online.
- Cart lives in `localStorage` (`kp_cart_v1`). Checkout posts to `/api/orders`, which re-prices items server-side,
  generates an order ID and emails the order to `info@kitchenpulse.in`.
- Bank details shown after checkout: `BANK_DETAILS` in `lib/shop/config.ts`.
- Order email env vars (Vercel → Project → Settings → Environment Variables):
  - `RESEND_API_KEY` (required for email; free Resend plan is enough)
  - `ORDER_FROM_EMAIL` (optional, e.g. `Kitchen Pulse Shop <orders@kitchenpulse.in>` once the domain is verified in Resend; also enables the customer copy)
  - Without the key, orders are still logged in the Vercel function logs (`KP_ORDER`) and the customer gets a WhatsApp button with the full order.
- Product images are served from the source CDN except cleaned images in `public/shop-img/`.
