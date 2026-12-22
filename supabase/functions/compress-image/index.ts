/**
 * Compresses one image and stores it in the `media` bucket.
 *
 * POST /compress-image?folder=<uuid>   body: PNG, longest side at most 1920 px
 * -> { path, width, bytes }
 *
 * Runs with the caller's own token, never a service key: `is_admin()` is checked
 * first, and storage row level security applies to the write as well. The
 * gateway's JWT check is off because this function does its own.
 */
import { MAX_SIDE, pngSize, pngToWebp } from "./encode.ts";

const MAX_BYTES = 15 * 1024 * 1024;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const reply = (status: number, body: unknown) =>
  Response.json(body, { status, headers: cors });

/** Reads the body, giving up as soon as it is larger than allowed. */
async function readBody(req: Request): Promise<Uint8Array | null> {
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES || !req.body) {
    return null;
  }
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of req.body) {
    size += chunk.length;
    if (size > MAX_BYTES) return null;
    chunks.push(chunk);
  }
  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.length;
  }
  return body;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply(405, { error: "Use POST." });

  const authorization = req.headers.get("authorization");
  const apikey = req.headers.get("apikey");
  if (!authorization || !apikey) return reply(401, { error: "Sign in first." });

  try {
    const admin = await fetch(`${SUPABASE_URL}/rest/v1/rpc/is_admin`, {
      method: "POST",
      headers: { authorization, apikey, "content-type": "application/json" },
      body: "{}",
    });
    if (!admin.ok || (await admin.json()) !== true) {
      return reply(403, { error: "Admin access is required." });
    }

    const folder = new URL(req.url).searchParams.get("folder") ?? "";
    if (!UUID.test(folder)) return reply(400, { error: "Invalid folder." });

    const png = await readBody(req);
    if (!png) return reply(413, { error: "Image is too large." });
    const size = pngSize(png);
    if (!size) return reply(415, { error: "Expected a PNG image." });
    if (Math.max(size.width, size.height) > MAX_SIDE || !size.width || !size.height) {
      return reply(400, { error: "Image dimensions are not allowed." });
    }

    const webp = await pngToWebp(png);
    const path = `${folder}/w${size.width}.webp`;
    const stored = await fetch(`${SUPABASE_URL}/storage/v1/object/media/${path}`, {
      method: "POST",
      headers: {
        authorization,
        apikey,
        "content-type": "image/webp",
        "cache-control": "max-age=31536000",
        "x-upsert": "false",
      },
      body: webp as unknown as BodyInit,
    });
    if (!stored.ok) {
      console.error("storage", stored.status, await stored.text());
      return reply(502, { error: "Could not store the image." });
    }
    return reply(200, { path, width: size.width, bytes: webp.byteLength });
  } catch (error) {
    console.error(error);
    return reply(500, { error: "Could not process this image." });
  }
});
