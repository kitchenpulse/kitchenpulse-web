import { MessageCircle, Phone } from "lucide-react";
import { whatsappUrl } from "@/components/ui/CtaButtons";
import {
  BULK_COPY,
  SHOP_PHONE_DISPLAY,
  SHOP_TEL_HREF,
  bulkQuoteMessage,
} from "@/lib/shop/config";

type Props = {
  subject: string;
  tone?: "dark" | "light";
  layout?: "banner" | "line";
  copy?: string;
  className?: string;
};

export default function BulkDiscountCallout({
  subject,
  tone = "dark",
  layout = "banner",
  copy = BULK_COPY,
  className = "",
}: Props) {
  const wa = whatsappUrl(bulkQuoteMessage(subject));
  const light = tone === "light";

  if (layout === "line") {
    return (
      <p
        className={`text-sm leading-relaxed ${light ? "text-[#3f3a36]" : "text-[#b0aaa2]"} ${className}`}
      >
        {copy}{" "}
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className={`font-medium underline-offset-2 hover:underline ${light ? "text-[#0f766e]" : "text-[#3cb87a]"}`}
        >
          WhatsApp
        </a>
        <span aria-hidden="true"> · </span>
        <a
          href={SHOP_TEL_HREF}
          className={`font-medium underline-offset-2 hover:underline ${light ? "text-[#171614]" : "text-[#f2efe9]"}`}
        >
          Call
        </a>
      </p>
    );
  }

  return (
    <div
      className={`flex flex-wrap items-center gap-x-4 gap-y-2 rounded-sm border px-4 py-3 ${
        light
          ? "border-[#171614]/12 bg-white/70 text-[#171614]"
          : "border-white/10 bg-[#171614] text-[#d7d0c7]"
      } ${className}`}
    >
      <p className="min-w-[12rem] flex-1 text-sm leading-snug">{copy}</p>
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-sm px-3 text-sm font-medium no-underline transition-colors ${
            light
              ? "bg-[#0f766e] text-white hover:bg-[#115e59]"
              : "bg-[#0f766e] text-white hover:bg-[#115e59]"
          }`}
        >
          <MessageCircle size={14} aria-hidden="true" />
          WhatsApp
        </a>
        <a
          href={SHOP_TEL_HREF}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-sm border px-3 text-sm font-medium no-underline transition-colors ${
            light
              ? "border-[#171614]/20 text-[#171614] hover:border-[#171614]"
              : "border-white/20 text-[#f2efe9] hover:border-orange-500/50 hover:text-orange-500"
          }`}
        >
          <Phone size={14} aria-hidden="true" />
          Call
          <span className="sr-only"> {SHOP_PHONE_DISPLAY}</span>
        </a>
      </div>
    </div>
  );
}

/** Build a concise WhatsApp subject from cart lines. */
export function bulkSubjectFromCart(
  items: { qty: number; name: string; variantName?: string | null }[],
): string {
  if (!items.length) return "The Pulse Pantry";
  const lines = items.slice(0, 8).map((i) => {
    const v = i.variantName ? ` (${i.variantName})` : "";
    return `${i.qty} × ${i.name}${v}`;
  });
  const more = items.length > 8 ? `, +${items.length - 8} more` : "";
  return `${lines.join(", ")}${more}`;
}
