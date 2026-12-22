/**
 * Responsive images.
 *
 * The browser scales an upload to the sizes below and sends each one, still
 * lossless, to the `compress-image` Edge Function, which turns it into WebP and
 * stores it as `<id>/w480.webp`, `<id>/w960.webp`, … Re-encoding also strips
 * metadata such as GPS coordinates. Content stores the largest file's URL; the
 * smaller ones are derived from it.
 */

const SMALLER_WIDTHS = [480, 960];
/** Longest side of the largest file; the Edge Function accepts no more. */
const MAX_SIDE = 1920;
const MAX_SOURCE_BYTES = 25 * 1024 * 1024;

export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

/** `<folder>/w<width>.webp`, in the media bucket or in `public/media`. */
const VARIANT_URL = /^(.*\/media\/[^/]+\/w)(\d+)(\.webp)$/;

/** `/<folder>/` part of a stored image's URL, the same for all its sizes. */
export function variantFolder(url: string): string {
  return url.match(/\/media(\/[^/]+\/)w\d+\.webp$/)?.[1] ?? url;
}

/**
 * Widths stored for an image whose largest file is `full` wide. A smaller size is
 * skipped when it would save next to nothing over the full one.
 */
function variantWidths(full: number): number[] {
  return [...SMALLER_WIDTHS.filter((width) => width < full * 0.8), full];
}

/** The smallest stored file at least `width` wide; other URLs are unchanged. */
export function imageUrl(url: string, width: number): string {
  const match = url.match(VARIANT_URL);
  if (!match) return url;
  const full = Number(match[2]);
  const variant = variantWidths(full).find((w) => w >= width) ?? full;
  return `${match[1]}${variant}${match[3]}`;
}

export function imageSrcSet(url: string): string | undefined {
  const match = url.match(VARIANT_URL);
  if (!match) return undefined;
  return variantWidths(Number(match[2]))
    .map((w) => `${match[1]}${w}${match[3]} ${w}w`)
    .join(", ");
}

function scaleToPng(bitmap: ImageBitmap, width: number): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.max(1, Math.round((bitmap.height * width) / bitmap.width));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser cannot process images.");
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Could not process this image.")),
      "image/png",
    ),
  );
}

/** Validate an upload and scale it to each stored size, largest last. */
export async function createImageVariants(file: File): Promise<Blob[]> {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    throw new Error("Please choose a JPEG, PNG, WebP, or AVIF image.");
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error("Image is too large. The limit is 25 MB.");
  }
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("This file could not be read as an image.");
  }
  try {
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const full = Math.max(1, Math.round(bitmap.width * scale));
    const variants: Blob[] = [];
    for (const width of variantWidths(full)) {
      variants.push(await scaleToPng(bitmap, width));
    }
    return variants;
  } finally {
    bitmap.close();
  }
}
