"use server";
import { refresh as reload } from "next/cache"; // sends the updated page back together with the answer
import { mediaUsage } from "./media";
import { fail, type Result } from "./result";
import { requireStaff } from "./session";
import { serviceClient } from "../supabase/service";
import type { Img } from "../types";
export type Asset = Img & { site_id: string; size: number | null; created_at: string; author?: string | null; source_url?: string | null; licence?: string | null; licence_url?: string | null; depicts?: string | null };
export async function findMedia(site: string, q: string, page = 1): Promise<{ items: Asset[]; more: boolean }> {
  const s = await requireStaff(), size = 24;
  let r = s.db.from("media_assets").select("*").eq("site_id", site).order("created_at", { ascending: false });
  const t = q.replace(/[%_,()*\\"]/g, " ").trim(); if (t) r = r.ilike("alt", `%${t}%`);
  const { data } = await r.range((page - 1) * size, page * size);
  return { items: ((data ?? []) as Asset[]).slice(0, size), more: (data?.length ?? 0) > size };
}
export async function saveAsset(path: string, alt: string, credit: string, rights: Partial<Record<"author" | "source_url" | "licence" | "licence_url" | "depicts", string | null>> = {}): Promise<Result> {
  const extra: Record<string, string | null> = {}; for (const k of ["author", "source_url", "licence", "licence_url", "depicts"] as const) if (k in rights) extra[k] = rights[k]?.trim().slice(0, 300) || null;
  for (const k of ["source_url", "licence_url"]) if (extra[k] && !/^https?:\/\/\S+\.\S+/.test(extra[k])) return { ok: false, error: "Links must start with https://" };
  const s = await requireStaff(), { error } = await s.db.from("media_assets").update({ alt: alt.trim().slice(0, 300), credit: credit.trim().slice(0, 200) || null, ...extra }).eq("path", path);
  if (error) return fail(error); reload(); return { ok: true, message: "Saved" };
}
export async function deleteAsset(path: string): Promise<Result> {
  const s = await requireStaff(), { data } = await s.db.from("media_assets").select("path").eq("path", path).maybeSingle();
  if (!data) return fail({ message: "", code: "42501" });
  const used = (await mediaUsage([path])).get(path);
  if (used) return { ok: false, error: `This photograph is still used by ${[...new Set(used)].slice(0, 3).join(", ")}. Remove it there first.` };
  const { error } = await s.db.from("media_assets").delete().eq("path", path); if (error) return fail(error);
  await serviceClient().storage.from("media").remove([path]);
  reload(); return { ok: true, message: "Photograph deleted" };
}
