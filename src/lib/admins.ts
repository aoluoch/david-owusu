/** Managing who can use the admin. The database only allows this for the owner. */
import { FunctionsHttpError } from "@supabase/supabase-js";
import { setupLink, supabase } from "./supabase";

export interface AdminAccount {
  id: string;
  email: string;
  isOwner: boolean;
  /** Has finished setting up two-step sign-in. */
  ready: boolean;
  lastSignInAt: string | null;
}

interface AdminRow {
  user_id: string;
  email: string;
  is_owner: boolean;
  ready: boolean;
  last_sign_in_at: string | null;
}

const NOT_ALLOWED =
  "Only the site owner can do this. If you signed in a while ago, sign in again.";

export async function listAdmins(): Promise<AdminAccount[]> {
  const { data, error } = await supabase.rpc("list_admins");
  if (error) {
    throw new Error(
      error.code === "42501" ? NOT_ALLOWED : "Could not load the admins.",
    );
  }
  return (data as AdminRow[]).map((row) => ({
    id: row.user_id,
    email: row.email,
    isOwner: row.is_owner,
    ready: row.ready,
    lastSignInAt: row.last_sign_in_at,
  }));
}

/**
 * Give someone admin access, or reset an admin who is locked out. Returns the
 * one-time link they set their password with.
 */
export async function inviteAdmin(email: string): Promise<string> {
  const { data, error } = await supabase.functions.invoke<{ token: string }>(
    "invite-admin",
    { body: { email } },
  );
  if (error instanceof FunctionsHttpError) {
    const body = await (error.context as Response).json().catch(() => null);
    throw new Error(body?.error ?? "Could not add this admin.");
  }
  if (error || !data) throw new Error("Could not add this admin. Try again.");
  return setupLink(data.token);
}

export async function removeAdmin(id: string): Promise<void> {
  const { error } = await supabase.rpc("remove_admin", { target: id });
  if (error) {
    throw new Error(
      error.code === "42501" ? NOT_ALLOWED : "Could not remove this admin.",
    );
  }
}
