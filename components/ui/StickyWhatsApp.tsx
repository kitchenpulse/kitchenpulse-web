"use client";

import { usePathname } from "next/navigation";
import { whatsappUrl } from "@/components/ui/CtaButtons";

const MESSAGE = "Hi! I'd like to book a consultation with Kitchen Pulse.";

/**
 * Fixed WhatsApp FAB — dark-theme pill that stays clear of primary CTAs
 * (bottom-right, above typical footer bands; 44px+ tap target).
 */
export default function StickyWhatsApp() {
  const pathname = usePathname();
  // On phones the floating button overlaps the "Submit Issue Ticket" button on
  // /support, so a tap there opens WhatsApp instead of submitting the ticket.
  if (pathname === "/support" || pathname?.startsWith("/support/")) return null;
  return (
    <a
      href={whatsappUrl(MESSAGE)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Kitchen Pulse on WhatsApp"
      className="kp-sticky-wa group fixed z-[60] inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#171614]/95 px-3.5 py-3 text-[#f2efe9] shadow-[0_8px_28px_rgba(0,0,0,0.45)] backdrop-blur-md transition-colors duration-200 hover:border-[#25D366]/50 hover:bg-[#1c1916] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] sm:bottom-6 sm:right-6"
    >
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white"
        aria-hidden="true"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      </span>
      <span className="pr-1 text-[12px] font-medium uppercase tracking-[0.12em] text-[#f2efe9] group-hover:text-[#25D366] transition-colors duration-200 max-[360px]:sr-only">
        WhatsApp
      </span>
    </a>
  );
}
