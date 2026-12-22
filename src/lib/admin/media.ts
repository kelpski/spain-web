import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { serviceClient } from "../supabase/service";
export const MAX_IMAGE = 30 * 1024 * 1024;
/** Turns an upload into a web image: upright, at most 2560 px, and without camera data or GPS position. */
export async function publishImage(site: string, upload: string) {
  const store = serviceClient().storage;
  const { data, error } = await store.from("uploads").download(upload);
  if (error || !data) throw new Error("The file didn't arrive. Try it again.");
  try {
    const input = sharp(Buffer.from(await data.arrayBuffer()), { limitInputPixels: 120_000_000 });
    const meta = await input.metadata().catch(() => null);
    if (!meta || !["jpeg", "png", "webp"].includes(meta.format)) throw new Error("This isn't a JPG, PNG or WebP photograph.");
    if ((meta.width ?? 0) < 600) throw new Error("This photograph is too small. It needs to be at least 600 pixels wide.");
    const out = await input.rotate().resize({ width: 2560, height: 2560, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
    const path = `${site}/${randomUUID()}.webp`;
    const up = await store.from("media").upload(path, out.data, { contentType: "image/webp", cacheControl: "31536000" });
    if (up.error) throw new Error("The photograph couldn't be stored. Try it again.");
    return { path, width: out.info.width, height: out.info.height, size: out.data.length };
  } finally { await store.from("uploads").remove([upload]); }
}
/** Everywhere a stored picture is used, so nothing on the website loses its image. */
export async function mediaUsage(paths: string[]) {
  const db = serviceClient(), found = new Map<string, string[]>(), add = (p: string, w: string) => found.set(p, [...(found.get(p) ?? []), w]);
  const [ph, pm, ...docs] = await Promise.all([
    db.from("property_photos").select("path,property_id").in("path", paths), db.from("property_media").select("path").in("path", paths),
    db.from("regions").select("name,hero,content,seo"), db.from("areas").select("name,hero,content,seo"), db.from("guides").select("title,cover,seo"), db.from("lifestyles").select("name,image"), db.from("pages").select("title,content,draft_content,seo"), db.from("site_settings").select("key,value"),
  ]);
  for (const x of ph.data ?? []) add(x.path, "a property"); for (const x of pm.data ?? []) add(x.path, "a property");
  for (const d of docs) for (const row of (d.data ?? []) as unknown as Record<string, unknown>[]) { const s = JSON.stringify(row); for (const p of paths) if (s.includes(p)) add(p, String(row.name ?? row.title ?? "Settings")); }
  return found;
}
