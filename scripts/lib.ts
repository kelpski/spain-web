import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
for (const f of [".env.local", ".env"]) if (existsSync(f)) process.loadEnvFile(f);
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) { console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY first (see .env.example)."); process.exit(1); }
export const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
export const isLocal = ["127.0.0.1", "localhost"].includes(new URL(url).hostname);
export const isProduction = process.env.NEXT_PUBLIC_APP_ENV === "production";
export function ok<T>(r: { data: T; error: { message: string } | null }): NonNullable<T> { if (r.error) throw new Error(r.error.message); return r.data as NonNullable<T>; }
type Source = Record<string, { alt: string; credit: string; author?: string; source?: string; licence?: string; license?: string }>;
/** Uploads a photo once per name and returns the reference stored with pages. */
export function photos(dir: string, list: string, site = "spain") {
  const meta = JSON.parse(readFileSync(list, "utf8")) as Source, done = new Map<string, { path: string; alt: string; credit: string; width: number; height: number }>();
  return async (name: string) => {
    if (done.has(name)) return done.get(name)!;
    const { data, info } = await sharp(`${dir}/${name}.jpg`).rotate().webp({ quality: 84 }).toBuffer({ resolveWithObject: true });
    const img = { path: `${site}/${randomUUID()}.webp`, alt: meta[name].alt, credit: meta[name].credit, width: info.width, height: info.height };
    ok(await db.storage.from("media").upload(img.path, data, { contentType: "image/webp", cacheControl: "31536000" }));
    ok(await db.from("media_assets").insert({ ...img, site_id: site, size: data.length, ...(meta[name].licence && { author: meta[name].author, source_url: meta[name].source, licence: meta[name].licence, licence_url: meta[name].license, depicts: meta[name].alt }) }).select("path"));
    done.set(name, img); return img;
  };
}
