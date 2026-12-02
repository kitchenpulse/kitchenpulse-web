import { MessageCircle } from "lucide-react";
import { shopQuoteWhatsAppUrl } from "@/lib/shop/config";

type Props = {
  message: string;
  tone?: "dark" | "light";
  layout?: "banner" | "line";
  copy?: string;
  className?: string;
};

export default function BulkDiscountCallout({
  message,
  tone = "dark",
  layout = "banner",
  copy,
  className = "",
}: Props) {
  const wa = shopQuoteWhatsAppUrl(message);
  const light = tone === "light";
  const linkClass = `inline-flex items-center gap-1.5 font-medium underline-offset-2 hover:underline ${
    light ? "text-orange-600" : "text-orange-500"
  }`;

  if (layout === "line") {
    return (
      <p
        className={`text-sm leading-relaxed ${light ? "text-[#3f3a36]" : "text-[#b0aaa2]"} ${className}`}
      >
        {copy ? `${copy} ` : null}
        <a href={wa} target="_blank" rel="noopener noreferrer" className={linkClass}>
          Get a quote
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
      {copy ? <p className="min-w-[12rem] flex-1 text-sm leading-snug">{copy}</p> : null}
      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-sm bg-orange-500 px-4 text-sm font-medium text-white no-underline transition-colors hover:bg-orange-600"
      >
        <MessageCircle size={14} aria-hidden="true" />
        Get a quote
      </a>
    </div>
  );
}
