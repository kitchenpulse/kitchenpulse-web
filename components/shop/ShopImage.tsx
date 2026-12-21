import Image from "next/image";

/**
 * Store image served through next/image (resized AVIF/WebP, lazy by default).
 * Always rendered with `fill` inside a positioned container that already fixes
 * the box size (aspect-square / aspect-[4/3]), so layout is unchanged and stable.
 * SVGs are passed through unoptimized.
 */
export default function ShopImage({
  src,
  alt,
  sizes,
  className,
  priority = false,
  loading,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  loading?: "lazy" | "eager";
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      priority={priority}
      loading={priority ? undefined : loading}
      unoptimized={src.endsWith(".svg")}
    />
  );
}
