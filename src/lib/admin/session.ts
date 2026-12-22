import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { sessionClient } from "../supabase/server";
import type { SiteId } from "../types";

type Level = "aal1" | "aal2";
/** Who is asking. The database makes the final decision on every query; this decides which screen to show. */
export const getStaff = cache(async () => {
  const db = await sessionClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return null;
  const { data: profile } = await db.from("profiles").select("id,email,full_name,role,is_active").eq("id", user.id).maybeSingle();
  if (!profile?.is_active) return null;
  const { data: { session } } = await db.auth.getSession();
  const claims = session ? JSON.parse(Buffer.from(session.access_token.split(".")[1], "base64url").toString()) : {};
  return { db, user, id: user.id, email: profile.email as string, name: (profile.full_name || profile.email) as string, role: profile.role as "owner" | "editor", isOwner: profile.role === "owner", aal: (claims.aal ?? "aal1") as Level, factors: (user.factors ?? []).filter((f) => f.status === "verified") };
});
export type SiteRow = { id: SiteId; name: string; country: string; is_live: boolean; currency: string };
export const requireStaff = cache(async () => {
  const s = await getStaff();
  if (!s) redirect("/admin/login/");
  // Owners must use two-factor. Anyone who has set it up must pass it.
  if (s.aal !== "aal2" && (s.isOwner || s.factors.length)) redirect("/admin/security/");
  const { data } = await s.db.from("sites").select("id,name,country,is_live,currency").order("reference_prefix");
  const sites = (data ?? []) as SiteRow[], chosen = (await cookies()).get("admin_site")?.value;
  const site = sites.length === 1 ? sites[0].id : (sites.find((x) => x.id === chosen)?.id ?? null);
  return { ...s, sites, site, siteIds: site ? [site] : sites.map((x) => x.id) };
});
export type Staff = Awaited<ReturnType<typeof requireStaff>>;
export async function requireOwner() {
  const s = await requireStaff();
  if (!s.isOwner) redirect("/admin/");
  return s;
}
