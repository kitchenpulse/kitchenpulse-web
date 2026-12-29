"use client";

import { useState } from "react";
import ShopImage from "./ShopImage";

export default function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [i, setI] = useState(0);
  if (!images.length) return <div className="flex aspect-square w-full items-center justify-center rounded-sm border border-[#e8e0d4] bg-[#fbfaf6] text-sm text-[#6e6860]">Photo on request</div>;
  return (
    <div>
      <div className="relative aspect-square w-full overflow-hidden rounded-sm bg-white">
        <ShopImage
          src={images[i]}
          alt={alt}
          sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1151px) 50vw, 560px"
          priority={i === 0}
          className="object-contain p-4"
        />
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((src, k) => (
            <button
              key={src}
              type="button"
              onClick={() => setI(k)}
              className={`relative aspect-square overflow-hidden rounded-sm bg-white ${k === i ? "ring-2 ring-orange-500" : "opacity-80 hover:opacity-100"}`}
              aria-label={`${alt}, photo ${k + 1}`}
            >
              <ShopImage src={src} alt={`${alt}, photo ${k + 1}`} sizes="120px" loading="lazy" className="object-contain p-1" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
