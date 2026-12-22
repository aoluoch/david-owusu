/**
 * Supabase client + configuration.
 *
 * Only the project URL and the *publishable* key belong here: both are visible
 * to every visitor. Access is enforced in the database by row level security
 * (see `supabase/migrations`), never by this file.
 */

import { createClient } from "@supabase/supabase-js";

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const publishableKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined
)?.trim();

if (publishableKey?.startsWith("sb_secret_")) {
  throw new Error(
    "VITE_SUPABASE_PUBLISHABLE_KEY holds a secret key. Use the publishable key and rotate the secret one.",
  );
}

/** True when the site has a backend to talk to. */
export const isSupabaseConfigured = Boolean(url && publishableKey);

export const RESET_PASSWORD_PATH = "/admin/reset-password";

// An emailed link puts its result after the #. Supabase falls back to the home
// page when the address is not on its allow list, so send it on from there. This
// must run before the client below reads and clears the address.
const linkResult = new URLSearchParams(window.location.hash.slice(1));

/** When this browser last saw activity from a signed-in admin. */
export const ACTIVE_KEY = "admin-last-active";

/**
 * One-time token from a setup link the owner passed on. It sits after the # so
 * it never reaches a server, and is only used once the person presses a button,
 * so link previews in chat apps cannot use it up.
 */
export let setupToken =
  window.location.pathname === RESET_PASSWORD_PATH
    ? linkResult.get("setup")
    : null;
export const forgetSetupToken = () => {
  setupToken = null;
};
export const setupLink = (token: string) =>
  `${window.location.origin}${RESET_PASSWORD_PATH}#setup=${encodeURIComponent(token)}`;
if (setupToken) {
  window.history.replaceState(null, "", RESET_PASSWORD_PATH);
}

// A new link starts afresh, whatever an earlier visit left behind.
if (setupToken || linkResult.get("type") === "recovery") {
  localStorage.removeItem(ACTIVE_KEY);
}

/** True when an emailed link was expired or already used. */
export const authLinkFailed = linkResult.has("error_code");

if (
  (authLinkFailed || linkResult.get("type") === "recovery") &&
  window.location.pathname !== RESET_PASSWORD_PATH
) {
  window.history.replaceState(
    null,
    "",
    RESET_PASSWORD_PATH + window.location.hash,
  );
}

export const supabase = createClient(
  url || "http://localhost:54321",
  publishableKey || "not-configured",
);

// Development only: swapping this file in place would leave two clients, and
// parts of the page on the old sign-in state. Start the page afresh instead.
if (import.meta.hot) {
  import.meta.hot.accept(() => window.location.reload());
}

export const MEDIA_BUCKET = "media";

export type LiveTable = "site_content" | "events" | "blog_posts";

let channelCount = 0;

/**
 * Run `callback` whenever a row the current user may read changes in any of
 * `tables`. Returns an unsubscribe function; a no-op without configuration.
 */
export function subscribe(
  tables: LiveTable[],
  callback: () => void,
): () => void {
  if (!isSupabaseConfigured) return () => {};
  let channel = supabase.channel(`live-${++channelCount}`);
  for (const table of tables) {
    channel = channel.on(
      "postgres_changes",
      { event: "*", schema: "public", table },
      () => callback(),
    );
  }
  channel.subscribe();
  return () => {
    void supabase.removeChannel(channel);
  };
}
