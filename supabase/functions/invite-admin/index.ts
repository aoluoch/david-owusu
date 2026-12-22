/**
 * Adds an admin, or resets one, and returns a one-time setup token.
 *
 * POST /invite-admin   body: { "email": "..." }   -> { token }
 *
 * Only the site owner may call it. `is_owner()` is checked with the caller's own
 * token before the secret key is used, and `grant_admin()` checks again in the
 * database. The secret key only creates the account and the token. No email is
 * sent: the owner passes the link on. The gateway's JWT check is off because
 * this function does its own.
 */
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const EMAIL = /^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const reply = (status: number, body: unknown) =>
  Response.json(body, { status, headers: { ...cors, "Cache-Control": "no-store" } });

/** Newer secret keys go in `apikey` alone; the legacy key is also a token. */
function secretHeaders(): Record<string, string> {
  const secret = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}").default;
  if (secret) return { apikey: secret };
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  return { apikey: legacy, authorization: `Bearer ${legacy}` };
}

const post = (path: string, headers: Record<string, string>, body: unknown) =>
  fetch(`${SUPABASE_URL}${path}`, {
    method: "POST",
    headers: { ...headers, "content-type": "application/json" },
    body: JSON.stringify(body),
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply(405, { error: "Use POST." });

  const authorization = req.headers.get("authorization");
  const apikey = req.headers.get("apikey");
  if (!authorization || !apikey) return reply(401, { error: "Sign in first." });
  const caller = { authorization, apikey };

  try {
    const owner = await post("/rest/v1/rpc/is_owner", caller, {});
    if (!owner.ok || (await owner.json()) !== true) {
      return reply(403, { error: "Only the site owner can add admins." });
    }

    const input = await req.json().catch(() => null);
    const email = typeof input?.email === "string" ? input.email.trim().toLowerCase() : "";
    if (email.length > 254 || !EMAIL.test(email)) {
      return reply(400, { error: "Enter a valid email address." });
    }

    const created = await post("/auth/v1/admin/users", secretHeaders(), {
      email,
      email_confirm: true,
    });
    if (!created.ok) {
      const { error_code } = await created.json().catch(() => ({}));
      // An account that already exists is taken over by grant_admin() below.
      if (error_code !== "email_exists") {
        console.error("create user", created.status, error_code);
        return reply(502, { error: "Could not create the account." });
      }
    }

    const granted = await post("/rest/v1/rpc/grant_admin", caller, { target_email: email });
    if (!granted.ok) {
      const { code } = await granted.json().catch(() => ({}));
      if (code === "42501") {
        return reply(403, { error: "The owner’s account cannot be changed here." });
      }
      console.error("grant", granted.status, code);
      return reply(502, { error: "Could not give this account admin access." });
    }

    const link = await post("/auth/v1/admin/generate_link", secretHeaders(), {
      type: "recovery",
      email,
    });
    const token = link.ok ? (await link.json()).hashed_token : null;
    if (!token) {
      console.error("link", link.status);
      return reply(502, {
        error: "The admin was added, but the setup link failed. Use “New setup link” on the list.",
      });
    }
    return reply(200, { token });
  } catch (error) {
    console.error(error);
    return reply(500, { error: "Something went wrong. Please try again." });
  }
});
