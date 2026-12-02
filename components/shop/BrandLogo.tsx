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
  return <img src={src} alt={alt ?? name} className={className} />;
}
