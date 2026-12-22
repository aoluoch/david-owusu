/**
 * PNG in, WebP out.
 *
 * The browser sends each size as a lossless PNG, so the picture is compressed
 * exactly once, here. Two versions are considered: visually lossless WebP (best
 * for photos) and exactly lossless WebP (often smaller for logos and graphics).
 */
import { decode, init as initPng } from "@jsquash/png/decode.js";
import encodeWebp, { init as initWebp } from "@jsquash/webp/encode.js";

/** Longest side accepted. Keeps a request inside the function's CPU limit. */
export const MAX_SIDE = 1920;
/** Pictures this small are cheap enough to also try exactly lossless. */
const LOSSLESS_TRIAL_PIXELS = 700 * 700;

const PHOTO = { quality: 90, method: 4, use_sharp_yuv: 1 };
const LOSSLESS = { lossless: 1, quality: 60, method: 3, exact: 0 };

async function wasm(pkg: string, path: string) {
  const bytes = await Deno.readFile(new URL(path, import.meta.resolve(pkg)));
  return WebAssembly.compile(bytes);
}

await Promise.all([
  wasm("npm:@jsquash/png@3.1.1", "codec/pkg/squoosh_png_bg.wasm").then(initPng),
  wasm("npm:@jsquash/webp@1.5.0", "codec/enc/webp_enc_simd.wasm").then((m) =>
    initWebp(m)
  ),
]);

const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];

/** Size from the PNG header, read before decoding so a tiny file cannot expand into a huge one. */
export function pngSize(png: Uint8Array): { width: number; height: number } | null {
  if (png.length < 33 || PNG_SIGNATURE.some((byte, i) => png[i] !== byte)) {
    return null;
  }
  const view = new DataView(png.buffer, png.byteOffset);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

export async function pngToWebp(png: Uint8Array): Promise<Uint8Array> {
  const image = await decode(png as unknown as ArrayBuffer);
  const photo = await encodeWebp(image, PHOTO);
  if (image.width * image.height > LOSSLESS_TRIAL_PIXELS) return new Uint8Array(photo);
  const lossless = await encodeWebp(image, LOSSLESS);
  return new Uint8Array(lossless.byteLength < photo.byteLength ? lossless : photo);
}
