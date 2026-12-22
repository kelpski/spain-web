import "server-only";
import { revalidateTag, updateTag } from "next/cache";
import { after } from "next/server";
import type { sessionClient } from "../supabase/server";
export type Db = Awaited<ReturnType<typeof sessionClient>>;
/**
 * Makes a saved change visible on the public website at once. A visitor's page that was already being built while the
 * change was saved could store the old text again, so everything is refreshed once more a moment later.
 */
export function refresh(site: string) {
  updateTag(`site:${site}`);
  after(async () => { await new Promise((r) => setTimeout(r, 2500)); revalidateTag(`site:${site}`, { expire: 0 }); });
}
/** When a public address changes, the old one keeps working. */
export async function moveUrl(db: Db, site: string, from: string, to: string) {
  if (from === to) return;
  await db.from("redirects").delete().eq("site_id", site).eq("source", to);
  await db.from("redirects").update({ target: to }).eq("site_id", site).eq("target", from);
  await db.from("redirects").upsert({ site_id: site, source: from, target: to, status_code: 301, match: "exact", note: "Added automatically when the address changed", is_active: true }, { onConflict: "site_id,source" });
}
/** The database API returns at most 1,000 rows a time, so complete lists are read in pages. */
export async function allRows<T>(page: (from: number, to: number) => PromiseLike<{ data: unknown; error: { message: string } | null }>, max = 20000): Promise<T[]> {
  const out: T[] = [];
  for (let i = 0; i < max; i += 1000) { const { data, error } = await page(i, i + 999); if (error) throw new Error(error.message); const l = (data ?? []) as T[]; out.push(...l); if (l.length < 1000) break; }
  return out;
}
