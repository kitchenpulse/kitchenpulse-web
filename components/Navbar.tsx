"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronDown, ShoppingBag } from "lucide-react";
import StoreHeader from "@/components/shop/StoreHeader";

const WHATSAPP_NUMBER = "919167636653";
const WHATSAPP_MESSAGE = "Hi! I'd like to book a consultation with Kitchen Pulse.";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/shop", label: "The Pulse Pantry" },
  { href: "/guides", label: "Guides" },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/contact", label: "Contact" },
];

const SERVICE_LINKS = [
  { href: "/services", label: "All Services" },
  { href: "/services/fnb-launch-consulting", label: "F&B Launch Consulting" },
  { href: "/services/commercial-kitchen-fit-out", label: "Commercial Kitchen Fit-Out" },
  { href: "/services/commercial-kitchen-equipment", label: "Commercial Kitchen Equipment" },
  { href: "/services/kitchen-hvac", label: "Kitchen HVAC & Exhaust" },
  { href: "/MainSection#location", label: "Location Intelligence" },
  { href: "/MainSection#talent", label: "Talent & Training" },
  { href: "/MainSection#digital", label: "Digital & Growth" },
];

const PANTRY_BAR_EVENT = "kp-pantry-bar";
function pantryBarSubscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(PANTRY_BAR_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(PANTRY_BAR_EVENT, onChange);
  };
}
function pantryBarShown() {
  try {
    return window.localStorage.getItem("kp_pantry_bar_dismissed") !== "1";
  } catch {
    return true;
  }
}
function pantryBarServer() {
  return true;
}

export default function Navbar() {
  const pathname = usePathname();
  if (pathname?.startsWith("/shop")) return <StoreHeader />;
  return <SiteNavbar />;
}

function SiteNavbar() {

  const [isOpen, setIsOpen] = useState(false);
  const [isServicesOpen, setIsServicesOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [servicesHover, setServicesHover] = useState(false);
  const [navVisible, setNavVisible] = useState(true);
  const barOpen = useSyncExternalStore(pantryBarSubscribe, pantryBarShown, pantryBarServer);

  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    const handleScroll = () => {
      if (ticking.current) return;
      ticking.current = true;

      window.requestAnimationFrame(() => {
        const currentY = window.scrollY;

        if (currentY < 60 || currentY < lastScrollY.current) {
          // Scrolling up or near top — show navbar
          setNavVisible(true);
        } else if (currentY > lastScrollY.current && currentY > 60) {
          // Scrolling down past 60px — hide navbar & close mobile menu
          setNavVisible(false);
          setIsOpen(false);
        }

        setIsScrolled(currentY > 10);
        lastScrollY.current = currentY;
        ticking.current = false;
      });
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const dismissBar = () => {
    try {
      window.localStorage.setItem("kp_pantry_bar_dismissed", "1");
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event("kp-pantry-bar"));
  };

  const toggleMobileMenu = () => setIsOpen((prev) => !prev);
  const closeMobileMenu = () => {
    setIsOpen(false);
    setIsServicesOpen(false);
  };

  return (
    <div style={{ fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif" }}>
      <style>{`

        /* ── Slide in/out ── */
        .kp-nav-root {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 50;
          transform: translateY(0);
          transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1),
                      border-color 0.3s,
                      box-shadow 0.3s;
        }
        .kp-nav-root.nav-hidden {
          transform: translateY(-100%);
        }

        /* ── Link hover underline ── */
        .kp-link-underline { position: relative; }
        .kp-link-underline::after {
          content: '';
          position: absolute;
          bottom: 2px; left: 12px;
          width: 0; height: 1px;
          background: #f97316;
          transition: width 0.25s ease;
        }
        .kp-link-underline:hover::after { width: calc(100% - 24px); }

        /* ── Services dropdown ── */
        .kp-dropdown {
          position: absolute;
          top: calc(100% + 12px); left: 0;
          min-width: 220px;
          background: #171614;
          border: 1px solid rgba(255,255,255,0.10);
          border-top: 2px solid #f97316;
          box-shadow: 0 8px 32px rgba(0,0,0,0.45);
          opacity: 0; visibility: hidden;
          transform: translateY(-6px);
          transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s;
          z-index: 100;
        }
        .kp-dropdown.open {
          opacity: 1; visibility: visible;
          transform: translateY(0);
        }
        .kp-dropdown-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 11px 18px;
          font-size: 12px; font-weight: 400;
          letter-spacing: 0.04em;
          color: #a8a29a;
          text-decoration: none;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          transition: color 0.2s, background 0.2s, padding-left 0.2s;
        }
        .kp-dropdown-item:last-child { border-bottom: none; }
        .kp-dropdown-item:hover {
          color: #f97316; background: #1f1814; padding-left: 22px;
        }

        /* ── Primary solid orange CTA ── */
        .kp-cta-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 44px;
          padding: 10px 18px;
          background: #f97316;
          border: 1px solid #f97316;
          color: #fff;
          font-family: var(--font-dm-sans), 'DM Sans', sans-serif;
          font-size: 11px; font-weight: 500;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          text-decoration: none;
          cursor: pointer;
          transition: background 0.2s, border-color 0.2s;
        }
        .kp-cta-btn:hover { background: #ea580c; border-color: #ea580c; color: #fff; }

        /* Pulse Pantry CTA — cream fill + dark text, contrast against the dark bar.
           Consultation stays the rightmost solid orange primary. */
        .kp-shop-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          position: relative;
          margin-left: 12px;
          min-height: 40px;
          padding: 0 14px 0 12px;
          background: #f2efe9;
          border: 1px solid #f2efe9;
          color: #171614;
          font-family: var(--font-playfair), 'Playfair Display', Georgia, serif;
          font-size: 15px; font-weight: 700;
          letter-spacing: 0;
          text-transform: none;
          text-decoration: none;
          transition: background 0.2s, border-color 0.2s, color 0.2s;
        }
        .kp-shop-btn:hover { background: #fff; border-color: #fff; color: #171614; }
        .kp-shop-btn em { font-style: italic; font-weight: 700; }
        .kp-new-badge {
          display: inline-flex;
          align-items: center;
          padding: 2px 5px;
          background: #0f766e;
          color: #fff;
          font-family: var(--font-dm-sans), 'DM Sans', sans-serif;
          font-size: 8px; font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          line-height: 1.2;
        }
        .kp-shop-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          position: relative;
          min-width: 44px; min-height: 44px;
          width: 44px; height: 44px;
          border: 1px solid #f2efe9;
          background: #f2efe9;
          color: #171614;
          text-decoration: none;
          transition: background 0.2s, color 0.2s;
        }
        .kp-shop-icon:hover { background: #fff; color: #171614; }
        .kp-shop-dot {
          position: absolute;
          top: 5px; right: 5px;
          width: 8px; height: 8px;
          background: #0f766e;
          border: 2px solid #f2efe9;
          border-radius: 50%;
        }
        .kp-mobile-shop {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 4px;
          min-height: 48px;
          padding: 14px;
          background: #f2efe9;
          border: 1px solid #f2efe9;
          color: #171614;
          font-family: var(--font-playfair), 'Playfair Display', Georgia, serif;
          font-size: 18px; font-weight: 700;
          letter-spacing: 0;
          text-transform: none;
          text-decoration: none;
          transition: background 0.25s;
        }
        .kp-mobile-shop:hover { background: #fff; color: #171614; }
        .kp-mobile-shop em { font-style: italic; font-weight: 700; }
        .kp-announce {
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          min-height: 36px;
          padding: 6px 40px 6px 16px;
          background: #f2efe9;
          color: #171614;
          font-family: var(--font-dm-sans), 'DM Sans', sans-serif;
          font-size: 12px;
          line-height: 1.35;
          text-align: center;
        }
        .kp-announce a {
          color: #171614;
          text-decoration: none;
          font-weight: 500;
        }
        .kp-announce a:hover { text-decoration: underline; }
        .kp-announce-dismiss {
          position: absolute;
          right: 4px; top: 50%;
          transform: translateY(-50%);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 32px; height: 32px;
          border: 0;
          background: transparent;
          color: #171614;
          cursor: pointer;
          font-size: 18px;
          line-height: 1;
        }
        .kp-announce-dismiss:hover { color: #0f766e; }

        /* ── Mobile links ── */
        .kp-mobile-link {
          display: flex;
          align-items: center;
          gap: 10px;
          min-height: 44px;
          padding: 12px 14px;
          font-size: 13px; font-weight: 400;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #a8a29a;
          text-decoration: none;
          border-left: 2px solid transparent;
          border-radius: 0 4px 4px 0;
          transition: color 0.2s, border-color 0.2s, background 0.2s;
        }
        .kp-mobile-link:hover {
          color: #f2efe9;
          border-left-color: #f97316;
          background: #1f1814;
        }

        /* ── Mobile CTA (solid primary, 44px tap) ── */
        .kp-mobile-cta {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 4px;
          min-height: 48px;
          padding: 14px;
          background: #f97316;
          border: 1px solid #f97316;
          color: #fff;
          font-family: var(--font-dm-sans), 'DM Sans', sans-serif;
          font-size: 11px; font-weight: 500;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          text-decoration: none;
          transition: background 0.25s;
        }
        .kp-mobile-cta:hover { background: #ea580c; color: #fff; }
      `}</style>

      {/* Fixed navbar that slides up/down */}
      <nav
        className={`kp-nav-root bg-[#171614] ${navVisible ? "" : "nav-hidden"} ${
          isScrolled
            ? "border-b border-orange-500/40 shadow-[0_2px_20px_rgba(249,115,22,0.07)]"
            : "border-b border-white/[0.08]"
        }`}
        aria-label="Main navigation"
      >
        {barOpen && (
          <div className="kp-announce" role="region" aria-label="The Pulse Pantry announcement">
            <Link href="/shop" onClick={closeMobileMenu}>
              <span className="hidden sm:inline">The Pulse Pantry is live – shop commercial kitchen equipment &amp; smallwares</span>
              <span className="sm:hidden">The Pulse Pantry is live – shop equipment &amp; smallwares</span>
            </Link>
            <button
              type="button"
              className="kp-announce-dismiss"
              aria-label="Dismiss announcement"
              onClick={dismissBar}
            >
              ×
            </button>
          </div>
        )}
        <div className="flex items-center justify-between px-5 sm:px-12 lg:px-20 h-16">

          {/* Logo */}
                    <Link
            href="/"
            className="inline-flex items-center gap-2 no-underline flex-shrink-0"
            aria-label="Kitchen Pulse Home"
          >
            <Image
              src="/assets/bg.png"
              alt="Kitchen Pulse"
              width={160}
              height={160}
              sizes="80px"
              loading="eager"
              // className="h-20 w-auto -mt-2"
              className="kp-logo-dark h-20 w-auto object-contain"
            />
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.slice(0, 2).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="kp-link-underline relative px-3 py-2 text-[11px] font-medium tracking-[0.12em] uppercase text-[#a8a29a] no-underline hover:text-[#f2efe9] transition-colors duration-200"
              >
                {link.label}
              </Link>
            ))}

            {/* Services dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setServicesHover(true)}
              onMouseLeave={() => setServicesHover(false)}
            >
              <button
                type="button"
                className={`flex items-center gap-1 px-3 py-2 text-[11px] font-medium tracking-[0.12em] uppercase transition-colors duration-200 bg-transparent border-none cursor-pointer ${
                  servicesHover ? "text-[#f2efe9]" : "text-[#a8a29a]"
                }`}
                style={{ fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif" }}
                aria-haspopup="true"
                aria-expanded={servicesHover}
              >
                Services
                <ChevronDown
                  size={13}
                  className="opacity-60 transition-transform duration-200"
                  style={{ transform: servicesHover ? "rotate(180deg)" : "rotate(0deg)" }}
                  aria-hidden="true"
                />
              </button>

              <div className={`kp-dropdown ${servicesHover ? "open" : ""}`}>
                {SERVICE_LINKS.map((service) => (
                  <Link key={service.href} href={service.href} className="kp-dropdown-item">
                    {service.label}
                    <span className="text-orange-400 text-[10px]">→</span>
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href="/catalogue"
              className="kp-link-underline relative px-3 py-2 text-[11px] font-medium tracking-[0.12em] uppercase text-[#a8a29a] no-underline hover:text-[#f2efe9] transition-colors duration-200"
            >
              Catalogue
            </Link>

            {NAV_LINKS.slice(2).filter((link) => link.href !== "/shop").map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="kp-link-underline relative px-3 py-2 text-[11px] font-medium tracking-[0.12em] uppercase text-[#a8a29a] no-underline hover:text-[#f2efe9] transition-colors duration-200"
              >
                {link.label}
              </Link>
            ))}

            <Link href="/shop" className="kp-shop-btn" aria-label="Shop The Pulse Pantry">
              <ShoppingBag size={14} aria-hidden="true" />
              <span className="hidden xl:inline">The Pulse <em>Pantry</em></span>
              <span className="xl:hidden">Pulse <em>Pantry</em></span>
              <span className="kp-new-badge">New</span>
            </Link>

            {/* Orange CTA → WhatsApp — remains the primary action */}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="kp-cta-btn ml-3"
            >
              <span className="w-[4px] h-[4px] bg-current rotate-45 flex-shrink-0" />
              <span>Book a consultation</span>
            </a>
          </div>

          {/* Mobile: compact shop icon + menu toggle */}
          <div className="md:hidden flex items-center gap-2">
            <Link href="/shop" className="kp-shop-icon" aria-label="Shop The Pulse Pantry">
              <ShoppingBag size={17} />
              <span className="kp-shop-dot" />
            </Link>
            <button
              className="flex items-center justify-center min-w-[44px] min-h-[44px] w-11 h-11 border border-white/15 bg-[#0f0e0d] text-[#b0aaa2] hover:border-orange-500/40 hover:text-orange-500 transition-all duration-200"
              onClick={toggleMobileMenu}
              aria-label="Toggle navigation menu"
              aria-expanded={isOpen}
            >
              {isOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className="md:hidden border-t border-white/[0.08] bg-[#171614]">
            <div className="flex flex-col gap-1 px-4 py-5">
              <Link href="/" className="kp-mobile-link" onClick={closeMobileMenu}>Home</Link>
              <Link href="/about" className="kp-mobile-link" onClick={closeMobileMenu}>About</Link>

              {/* Services accordion */}
              <div>
                <button
                  type="button"
                  className={`w-full flex items-center justify-between px-3.5 py-3 text-[13px] font-light tracking-[0.08em] uppercase transition-colors duration-200 bg-transparent border-none border-l-2 cursor-pointer ${
                    isServicesOpen
                      ? "text-[#f2efe9] border-orange-500 bg-orange-500/10"
                      : "text-[#a8a29a] border-transparent"
                  }`}
                  style={{ fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif" }}
                  onClick={() => setIsServicesOpen((prev) => !prev)}
                >
                  Services
                  <ChevronDown
                    size={13}
                    className="opacity-60 transition-transform duration-200"
                    style={{ transform: isServicesOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                  />
                </button>
                {isServicesOpen && (
                  <div className="ml-4 pl-4 border-l border-white/[0.09] flex flex-col py-1">
                    {SERVICE_LINKS.map((s) => (
                      <Link
                        key={s.href}
                        href={s.href}
                        className="flex items-center gap-2 min-h-[44px] py-3 px-2 text-[11px] font-light tracking-[0.08em] uppercase text-[#8c8680] no-underline hover:text-orange-500 transition-colors duration-200"
                        onClick={closeMobileMenu}
                      >
                        <span className="w-3 h-px bg-current opacity-50 flex-shrink-0" />
                        {s.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link href="/shop" className="kp-mobile-link" onClick={closeMobileMenu}>The Pulse Pantry</Link>
              <Link href="/catalogue" className="kp-mobile-link" onClick={closeMobileMenu}>Catalogue</Link>
              <Link href="/guides" className="kp-mobile-link" onClick={closeMobileMenu}>Guides</Link>
              <Link href="/testimonials" className="kp-mobile-link" onClick={closeMobileMenu}>Testimonials</Link>
              <Link href="/contact" className="kp-mobile-link" onClick={closeMobileMenu}>Contact</Link>

              <div className="h-px bg-white/[0.08] my-2" />

              <Link href="/shop" className="kp-mobile-shop" onClick={closeMobileMenu} aria-label="Shop The Pulse Pantry">
                <ShoppingBag size={14} aria-hidden="true" />
                <span>The Pulse <em>Pantry</em></span>
                <span className="kp-new-badge">New</span>
              </Link>

              {/* Mobile CTA → WhatsApp — remains the primary action */}
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="kp-mobile-cta"
                onClick={closeMobileMenu}
              >
                <span className="w-[4px] h-[4px] bg-current rotate-45 flex-shrink-0" />
                Book a consultation
              </a>
            </div>
          </div>
        )}
      </nav>

      {/* Spacer — prevents content from sitting under the fixed nav */}
      <div style={{ height: barOpen ? 100 : 64 }} />
    </div>
  );
}