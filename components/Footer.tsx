"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ctaPrimaryClass, ctaSecondaryClass, whatsappUrl } from "@/components/ui/CtaButtons";

const Footer = () => {
  const isShop = usePathname()?.startsWith("/shop");
  const [visible, setVisible] = useState(false);
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setVisible(true);
        });
      },
      { threshold: 0.05 }
    );

    if (footerRef.current) observer.observe(footerRef.current);
    return () => observer.disconnect();
  }, []);

  const fade = (delay = "") =>
    `transition-all duration-700 ease-out ${delay} ${
      visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
    }`;

  return (
    <>
      <style>{`

        .kp-footer-text {
          font-size: 13px;
          font-weight: 300;
          line-height: 1.85;
          color: #b0aaa2;
        }

        .kp-footer-heading {
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.24em;
          text-transform: uppercase;
          color: #f97316;
          margin-bottom: 14px;
        }

        .kp-footer-divider {
          border-top: 1px solid rgba(255,255,255,0.10);
        }
      `}</style>

      <footer
        ref={footerRef}
        className={isShop ? "border-t border-[#e0d8cc] bg-[#efe8dc] text-[#171614]" : "border-t border-white/[0.10] bg-[#0f0e0d] text-[#f2efe9]"}
        style={{ fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif" }}
      >
        <div className={`px-5 sm:px-12 lg:px-20 py-16 sm:py-20 ${fade()}`}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-14">
            <div>
              <h3
                className={`text-[28px] sm:text-[32px] leading-[1.25] max-w-[280px] ${isShop ? "text-[#171614]" : "text-[#f2efe9]"}`}
                style={{ fontFamily: "var(--font-playfair), 'Playfair Display', serif", fontWeight: 700 }}
              >
                Built to help F&amp;B brands scale with clarity and confidence.
              </h3>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/contact" className={ctaPrimaryClass}>
                  Book a consultation
                </Link>
                <a
                  href={whatsappUrl("Hi! I'd like to book a consultation with Kitchen Pulse.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={isShop
                    ? "inline-flex items-center justify-center gap-2 min-h-[44px] rounded-sm border border-[#171614] bg-transparent px-6 py-3 text-[12px] font-medium uppercase tracking-[0.14em] text-[#171614] no-underline hover:bg-[#171614] hover:text-white"
                    : ctaSecondaryClass}
                >
                  WhatsApp
                </a>
              </div>
            </div>

            <div>
              <p className="kp-footer-heading">Contact</p>
              <a
                href="mailto:info@kitchenpulse.in"
                className={`mt-3 inline-block font-medium no-underline hover:underline min-h-[44px] leading-[44px] ${isShop ? "text-[#c2410c]" : "kp-footer-text text-[#f97316]"}`}
              >
                info@kitchenpulse.in
              </a>
            </div>

            <div>
              <p className="kp-footer-heading">Phone</p>
              <a
                href="tel:+919082736776"
                className={`mt-3 inline-block font-medium no-underline hover:underline min-h-[44px] leading-[44px] ${isShop ? "text-[#c2410c]" : "kp-footer-text text-[#f97316]"}`}
              >
                +91 90827 36776
              </a>
            </div>
          </div>

          <div className={`mt-14 pt-8 ${isShop ? "border-t border-[#d8d0c4]" : "kp-footer-divider"} ${fade("delay-100")}`}>
            <div className={`flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] font-light tracking-[0.04em] ${isShop ? "text-[#5c564e]" : "text-[#8c8680]"}`}>
              <Link href="/services" className="no-underline hover:text-orange-500">
                Services
              </Link>
              <Link href="/locations" className="no-underline hover:text-orange-500">
                Locations
              </Link>
              <Link href="/shop" className="no-underline hover:text-orange-500">
                The Pulse Pantry
              </Link>
              <Link href="/catalogue" className="no-underline hover:text-orange-500">
                Catalogue
              </Link>
              <Link href="/guides" className="no-underline hover:text-orange-500">
                Guides
              </Link>
              <Link href="/equipment" className="no-underline hover:text-orange-500">
                Equipment guides
              </Link>
              <Link href="/services/commercial-kitchen-equipment" className="no-underline hover:text-orange-500">
                Equipment supply
              </Link>
              <Link href="/contact" className="no-underline hover:text-orange-500">
                Contact
              </Link>
              <Link href="/support" className="no-underline hover:text-orange-500">
                Support / Raise an Issue
              </Link>
              <Link href="/shipping-policy" className="no-underline hover:text-orange-500">
                Shipping Policy
              </Link>
              <Link href="/refund-policy" className="no-underline hover:text-orange-500">
                Refund Policy
              </Link>
              <Link href="/terms" className="no-underline hover:text-orange-500">
                Terms
              </Link>
              <Link href="/privacy" className="no-underline hover:text-orange-500">
                Privacy
              </Link>
            </div>
            <div className="mt-6 text-center">
              <p className={`text-[12px] font-light tracking-[0.05em] ${isShop ? "text-[#5c564e]" : "text-[#8c8680]"}`}>
                © {new Date().getFullYear()} Kitchen Pulse. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
