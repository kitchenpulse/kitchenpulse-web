"use client";

import { useState } from "react";

export default function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [i, setI] = useState(0);
  if (!images.length) return <div className="flex aspect-square w-full items-center justify-center rounded-sm border border-[#e8e0d4] bg-[#fbfaf6] text-sm text-[#6e6860]">Photo on request</div>;
  return (
    <div>
      <div className="aspect-square w-full overflow-hidden rounded-sm bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[i]} alt={alt} className="h-full w-full object-contain p-4" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((src, k) => (
            <button
              key={src}
              type="button"
              onClick={() => setI(k)}
              className={`aspect-square overflow-hidden rounded-sm bg-white ${k === i ? "ring-2 ring-orange-500" : "opacity-80 hover:opacity-100"}`}
              aria-label={`Image ${k + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="lazy" className="h-full w-full object-contain p-1" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
