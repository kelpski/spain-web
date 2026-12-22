import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "../env";

/** Anonymous reads for public pages. Responses are cached per site and dropped the moment staff save something. */
export function publicClient(site: string, cached = true) {
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        fetch(input, cached ? { ...init, next: { tags: [`site:${site}`], revalidate: 3600 } } : { ...init, cache: "no-store" }),
    },
  });
}
