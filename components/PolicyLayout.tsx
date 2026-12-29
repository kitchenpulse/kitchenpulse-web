import Link from "next/link";
import { BUSINESS_DETAILS } from "@/lib/shop/config";
import { playfair } from "@/components/shop/styles";

type Props = {
  title: string;
  subtitle: string;
  lastUpdated: string;
  children: React.ReactNode;
};

export default function PolicyLayout({ title, subtitle, lastUpdated, children }: Props) {
  return (
    <main className="min-h-screen bg-[#f6f1e8] pt-28 pb-20 text-[#171614]">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <nav className="mb-6 flex flex-wrap gap-x-4 gap-y-1 text-xs uppercase tracking-[0.14em] text-[#6e6860]">
          <Link href="/shop" className="no-underline hover:text-orange-600">The Pulse Pantry</Link>
          <span>·</span>
          <Link href="/shipping-policy" className="no-underline hover:text-orange-600">Shipping</Link>
          <Link href="/refund-policy" className="no-underline hover:text-orange-600">Refunds</Link>
          <Link href="/terms" className="no-underline hover:text-orange-600">Terms</Link>
          <Link href="/privacy" className="no-underline hover:text-orange-600">Privacy</Link>
        </nav>

        <header className="border-b border-[#e0d8cc] pb-6">
          <p className="text-xs uppercase tracking-[0.18em] text-[#0f766e]">{BUSINESS_DETAILS.brandName}</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight md:text-4xl" style={playfair}>
            {title}
          </h1>
          <p className="mt-2 text-sm text-[#4a453f]">{subtitle}</p>
          <p className="mt-3 text-xs text-[#8c8680]">Last updated: {lastUpdated}</p>
        </header>

        <article className="mt-8 space-y-6 text-[15px] leading-relaxed text-[#332f2a] [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#171614] [&_h3]:mt-5 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-[#171614] [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5">
          {children}
        </article>

        <section className="mt-12 rounded-sm border border-[#e0d8cc] bg-white p-5 text-sm text-[#4a453f]">
          <p className="font-semibold text-[#171614]">{BUSINESS_DETAILS.legalName}</p>
          <p className="mt-1">{BUSINESS_DETAILS.address}</p>
          <p className="mt-1">GSTIN: {BUSINESS_DETAILS.gstin}</p>
          <p className="mt-2">
            Email:{" "}
            <a href={`mailto:${BUSINESS_DETAILS.email}`} className="text-[#0f766e] underline">
              {BUSINESS_DETAILS.email}
            </a>{" "}
            · Phone / WhatsApp:{" "}
            <a href="tel:+919082736776" className="text-[#0f766e] underline">
              {BUSINESS_DETAILS.phone}
            </a>{" "}
            · Support:{" "}
            <Link href="/support" className="text-[#0f766e] underline">
              kitchenpulse.in/support
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
