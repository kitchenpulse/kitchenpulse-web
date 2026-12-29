import Image from "next/image";
import { brandLogoSrc } from "@/lib/shop/storefront";

export function BrandLogo({
  name,
  alt,
  className = "h-10 w-auto max-w-[9.5rem] object-contain",
}: {
  name: string;
  alt?: string;
  className?: string;
}) {
  const src = brandLogoSrc(name);
  if (!src) return null;

  // Official Kitchen Pulse mark at full contrast and full opacity, tinted with
  // currentColor so it stays visible on both light and dark surfaces. No greyscale
  // or fade is applied. Other brand logos are unchanged.
  if (name === "Kitchen Pulse") {
    const hidden = alt === "";
    const large = /h-12|md:h-14/.test(className);
    const size = large ? "h-12 w-12 md:h-14 md:w-14" : "h-12 w-12";
    const maskPos = className.includes("object-left") ? "left center" : "center";
    return (
      <span
        role="img"
        aria-label={hidden ? undefined : (alt ?? name)}
        aria-hidden={hidden ? true : undefined}
        className={`inline-block shrink-0 bg-current opacity-100 ${size}`}
        style={{
          backgroundColor: "currentColor",
          opacity: 1,
          filter: "none",
          WebkitMaskImage: "url(/brands/kitchen-pulse-mask.png)",
          maskImage: "url(/brands/kitchen-pulse-mask.png)",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskPosition: maskPos,
          maskPosition: maskPos,
          WebkitMaskSize: "contain",
          maskSize: "contain",
        }}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt ?? (name === "Western" ? "Western Refrigeration" : name)}
      width={304}
      height={80}
      sizes="(max-width: 640px) 160px, 240px"
      loading="lazy"
      unoptimized={src.endsWith(".svg")}
      className={className}
    />
  );
}
