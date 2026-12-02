import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { whatsappUrl } from "@/components/ui/CtaButtons";
import { FABRICATED_COPY, FABRICATED_SIZE_NOTE, bulkQuoteMessage } from "@/lib/shop/config";

export default function FabricatedQuote({
  subject,
  compact = false,
}: {
  subject: string;
  compact?: boolean;
}) {
  const wa = whatsappUrl(bulkQuoteMessage(subject));
  if (compact) {
    return (
      <div className="mt-auto pt-2">
        <p className="text-base font-semibold text-[#171614]">{FABRICATED_COPY}</p>
        <p className="text-[11px] text-[#6e6860]">{FABRICATED_SIZE_NOTE}</p>
        <div className="mt-3 flex flex-col gap-2">
          <Link
            href="/contact"
            className="flex min-h-[40px] items-center justify-center rounded-sm bg-orange-500 px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-white no-underline hover:bg-orange-600"
          >
            Get a quote
          </Link>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-sm border border-[#171614] px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[#171614] no-underline hover:bg-[#171614] hover:text-white"
          >
            <MessageCircle size={12} aria-hidden="true" />
            WhatsApp
          </a>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div>
        <p className="text-3xl font-semibold text-[#171614]">{FABRICATED_COPY}</p>
        <p className="mt-1 text-sm text-[#8c8680]">{FABRICATED_SIZE_NOTE}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/contact"
          className="inline-flex min-h-[44px] items-center justify-center rounded-sm bg-orange-500 px-6 py-3 text-[12px] font-medium uppercase tracking-[0.14em] text-white no-underline hover:bg-orange-600"
        >
          Get a quote
        </Link>
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-sm border border-[#171614] px-5 py-3 text-[12px] font-medium uppercase tracking-[0.14em] text-[#171614] no-underline hover:bg-[#171614] hover:text-white"
        >
          <MessageCircle size={14} aria-hidden="true" />
          WhatsApp
        </a>
      </div>
    </div>
  );
}
