import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "../env";
import { secrets } from "../env.server";

/** Bypasses Row Level Security. Only for: saving enquiries, sending email, storage signing, invitations, scheduled jobs. */
export function serviceClient() {
  if (!secrets.supabaseKey) throw new Error("SUPABASE_SECRET_KEY is not configured");
  return createClient(SUPABASE_URL, secrets.supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (i, init) => fetch(i, { ...init, cache: "no-store" }) },
  });
}
