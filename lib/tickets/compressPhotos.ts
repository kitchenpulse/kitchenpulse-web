/**
 * Browser-side photo preparation for the client support form.
 *
 * Vercel rejects request bodies larger than about 4.5 MB (HTTP 413, plain text),
 * so photos are resized and re-encoded as JPEG in the browser until the whole
 * upload fits safely under that limit. Nothing here runs on the server.
 */

/** Keep the whole multipart request under this (bytes). Leaves room for fields. */
export const MAX_TOTAL_UPLOAD_BYTES = 3.8 * 1024 * 1024;
/** Upper bound for a single photo we send without recompressing. */
const MAX_SINGLE_PASSTHROUGH_BYTES = 3.5 * 1024 * 1024;

const MAX_SIDE_STEPS = [2000, 1600, 1280, 1024, 800];
const QUALITY_STEPS = [0.82, 0.72, 0.62, 0.52, 0.42];

const SERVER_ACCEPTED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
]);

export function isHeicLike(file: File): boolean {
  const t = (file.type || "").toLowerCase();
  return t === "image/heic" || t === "image/heif" || /\.(heic|heif)$/i.test(file.name || "");
}

export function looksLikeImage(file: File): boolean {
  const t = (file.type || "").toLowerCase();
  if (t.startsWith("image/")) return true;
  // Some phones/file managers send an empty MIME type.
  if (!t && /\.(jpe?g|png|webp|gif|heic|heif|bmp|avif)$/i.test(file.name || "")) return true;
  return false;
}

type Decoded = {
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  close: () => void;
};

async function decodeImage(file: File): Promise<Decoded | null> {
  if (typeof createImageBitmap === "function") {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      if (bmp.width > 0 && bmp.height > 0) {
        return {
          width: bmp.width,
          height: bmp.height,
          draw: (ctx, w, h) => ctx.drawImage(bmp, 0, 0, w, h),
          close: () => bmp.close(),
        };
      }
    } catch {
      // fall through to <img> decoding
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error("decode failed"));
      i.src = url;
    });
    if (!img.naturalWidth || !img.naturalHeight) return null;
    return {
      width: img.naturalWidth,
      height: img.naturalHeight,
      draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      close: () => URL.revokeObjectURL(url),
    };
  } catch {
    URL.revokeObjectURL(url);
    return null;
  }
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/jpeg", quality));
}

function jpegName(name: string): string {
  const base = (name || "photo").replace(/\.[^.]+$/, "") || "photo";
  return `${base}.jpg`;
}

/** Resize + re-encode to JPEG, stepping down size/quality until <= targetBytes. */
async function compressDecoded(decoded: Decoded, originalName: string, targetBytes: number): Promise<File | null> {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  let smallest: Blob | null = null;
  const longSide = Math.max(decoded.width, decoded.height);

  for (const maxSide of MAX_SIDE_STEPS) {
    const scale = Math.min(1, maxSide / longSide);
    const w = Math.max(1, Math.round(decoded.width * scale));
    const h = Math.max(1, Math.round(decoded.height * scale));
    canvas.width = w;
    canvas.height = h;
    // White background so transparent PNGs don't turn black.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    decoded.draw(ctx, w, h);
    for (const q of QUALITY_STEPS) {
      const blob = await canvasToBlob(canvas, q);
      if (!blob) continue;
      if (!smallest || blob.size < smallest.size) smallest = blob;
      if (blob.size <= targetBytes) {
        return new File([blob], jpegName(originalName), { type: "image/jpeg", lastModified: Date.now() });
      }
    }
  }
  if (smallest && smallest.size <= targetBytes) {
    return new File([smallest], jpegName(originalName), { type: "image/jpeg", lastModified: Date.now() });
  }
  return null;
}

export interface PreparedPhotos {
  files: File[];
  error?: string;
}

/**
 * Returns photos ready to upload, compressed when needed so the total stays
 * under MAX_TOTAL_UPLOAD_BYTES. On failure returns a user-facing error.
 */
export async function preparePhotosForUpload(files: File[]): Promise<PreparedPhotos> {
  if (files.length === 0) return { files: [] };

  const total = files.reduce((s, f) => s + f.size, 0);
  const perPhotoBudget = Math.floor(MAX_TOTAL_UPLOAD_BYTES / files.length);

  // Fast path: everything already small and in a format the server accepts.
  const allPassThrough =
    total <= MAX_TOTAL_UPLOAD_BYTES &&
    files.every(
      (f) =>
        f.size <= MAX_SINGLE_PASSTHROUGH_BYTES &&
        SERVER_ACCEPTED_TYPES.has((f.type || "").toLowerCase()),
    );
  if (allPassThrough) return { files };

  const out: File[] = [];
  let usedUndecoded = 0;
  for (const file of files) {
    const type = (file.type || "").toLowerCase();
    const decoded = await decodeImage(file);

    if (!decoded) {
      // Could not decode (e.g. HEIC on a browser without HEIC support).
      // Allow an undecodable photo through if it fits in the space left by the others.
      const fitsAlone =
        file.size <= perPhotoBudget ||
        usedUndecoded + file.size + (files.length - 1) * 200 * 1024 <= MAX_TOTAL_UPLOAD_BYTES;
      if (fitsAlone && (SERVER_ACCEPTED_TYPES.has(type) || (isHeicLike(file) && (!type || type.includes("hei"))))) {
        out.push(
          type
            ? file
            : new File([file], file.name || "photo.heic", {
                type: /\.heif$/i.test(file.name) ? "image/heif" : "image/heic",
              }),
        );
        usedUndecoded += file.size;
        continue;
      }
      if (isHeicLike(file)) {
        return {
          files: [],
          error: `"${file.name}" is a HEIC photo that this browser can't compress, and it is too large to upload. Please convert it to JPG (or take a screenshot of it) and try again, or submit without this photo.`,
        };
      }
      return {
        files: [],
        error: `"${file.name}" could not be read as a photo. Please choose a JPG, PNG or WebP image, or submit without this photo.`,
      };
    }

    try {
      // Already small enough and acceptable? Keep original quality unless it is huge in pixels.
      const longSide = Math.max(decoded.width, decoded.height);
      if (
        file.size <= perPhotoBudget &&
        SERVER_ACCEPTED_TYPES.has(type) &&
        !isHeicLike(file) &&
        longSide <= 4000 &&
        total <= MAX_TOTAL_UPLOAD_BYTES
      ) {
        out.push(file);
        continue;
      }
      const compressed = await compressDecoded(decoded, file.name, perPhotoBudget);
      if (!compressed) {
        return {
          files: [],
          error: `"${file.name}" could not be compressed enough to upload. Please remove it or choose another photo.`,
        };
      }
      // If compression made it bigger and the original already fits, keep the original.
      if (
        compressed.size >= file.size &&
        file.size <= perPhotoBudget &&
        SERVER_ACCEPTED_TYPES.has(type)
      ) {
        out.push(file);
      } else {
        out.push(compressed);
      }
    } finally {
      decoded.close();
    }
  }

  const outTotal = out.reduce((s, f) => s + f.size, 0);
  if (outTotal > MAX_TOTAL_UPLOAD_BYTES) {
    return {
      files: [],
      error: "The attached photos are too large to upload together, even after compression. Please remove one photo and try again.",
    };
  }
  return { files: out };
}
