import { Scale } from "lucide-react";
import { shopQuoteWhatsAppUrl } from "@/lib/shop/config";

type Props = {
  message: string;
  tone?: "light" | "dark";
  className?: string;
};

export default function PriceMatchGuarantee({
  message,
  tone = "light",
  className = "",
}: Props) {
  const wa = shopQuoteWhatsAppUrl(message);
  const light = tone === "light";

  return (
    <div
      className={`flex gap-3 rounded-sm border px-4 py-3.5 ${
        light
          ? "border-[#e8e0d4] bg-white/70 text-[#171614]"
          : "border-white/10 bg-[#171614] text-[#d7d0c7]"
      } ${className}`}
    >
      <Scale
        size={18}
        className={`mt-0.5 shrink-0 ${light ? "text-[#0f766e]" : "text-[#5eead4]"}`}
        aria-hidden="true"
      />
      <div className="min-w-0">
        <p className={`text-sm font-medium ${light ? "text-[#171614]" : "text-[#f2efe9]"}`}>
          Price Match Guarantee
        </p>
        <p className={`mt-1 text-sm leading-relaxed ${light ? "text-[#4a453f]" : "text-[#b0aaa2]"}`}>
          Found a lower price? Share a quotation for the same equipment generated in the last 30
          days, and we&apos;ll match it.{" "}
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className={`font-medium underline-offset-2 hover:underline ${
              light ? "text-[#0f766e]" : "text-[#5eead4]"
            }`}
          >
            Share your quotation
          </a>
        </p>
        <p className={`mt-1.5 text-xs leading-relaxed ${light ? "text-[#8c8680]" : "text-[#a8a29a]"}`}>
          Same model and specifications; quotation dated within 30 days.
        </p>
      </div>
    </div>
  );
}
