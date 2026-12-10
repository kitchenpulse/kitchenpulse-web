import { MessageCircle } from "lucide-react";
import { FABRICATED_COPY, FABRICATED_SIZE_NOTE, shopQuoteWhatsAppUrl } from "@/lib/shop/config";

export default function FabricatedQuote({
  message,
  compact = false,
  note,
}: {
  message: string;
  compact?: boolean;
  note?: string;
}) {
  const sizeNote = note ?? FABRICATED_SIZE_NOTE;
  const wa = shopQuoteWhatsAppUrl(message);
  if (compact) {
    return (
      <div className="mt-auto pt-2">
        <p className="text-base font-semibold text-[#171614]">{FABRICATED_COPY}</p>
        <p className="text-[11px] text-[#6e6860]">{sizeNote}</p>
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex min-h-[40px] items-center justify-center gap-1.5 rounded-sm bg-orange-500 px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-white no-underline hover:bg-orange-600"
        >
          <MessageCircle size={12} aria-hidden="true" />
          Get a quote
        </a>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div>
        <p className="text-3xl font-semibold text-[#171614]">{FABRICATED_COPY}</p>
        <p className="mt-1 text-sm text-[#8c8680]">{sizeNote}</p>
      </div>
      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-sm bg-orange-500 px-6 py-3 text-[12px] font-medium uppercase tracking-[0.14em] text-white no-underline hover:bg-orange-600"
      >
        <MessageCircle size={14} aria-hidden="true" />
        Get a quote
      </a>
    </div>
  );
}
