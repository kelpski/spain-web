import { randomUUID } from "node:crypto";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { publishImage } from "@/lib/admin/media";
import { getStaff } from "@/lib/admin/session";
import { serviceClient } from "@/lib/supabase/service";
export const maxDuration = 60;
const no = (error: string, status = 400) => Response.json({ error }, { status });
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const body = z.discriminatedUnion("op", [
  z.object({ op: z.literal("sign"), site: z.string(), type: z.string(), size: z.number().int().positive() }),
  z.object({ op: z.literal("finish"), site: z.string(), upload: z.string(), alt: z.string().max(300).default(""), property: z.uuid().optional(), position: z.number().int().min(0).default(0) }),
]);
/** Files go straight from the browser to private storage; this route hands out the address and then cleans and publishes the picture. */
export async function POST(req: Request) {
  if (req.headers.get("origin") && new URL(req.headers.get("origin")!).host !== req.headers.get("host")) return no("Not allowed", 403);
  const s = await getStaff();
  if (!s || (s.aal !== "aal2" && (s.isOwner || s.factors.length))) return no("Your session has ended. Sign in again.", 401);
  const p = body.safeParse(await req.json().catch(() => null)); if (!p.success) return no("The upload request wasn't complete.");
  const b = p.data, { data: allowed } = await s.db.from("sites").select("id").eq("id", b.site).maybeSingle();
  if (!allowed) return no("Your account can't add files to this website.", 403);
  if (b.op === "sign") {
    if (!TYPES[b.type]) return no("Use JPG, PNG or WebP photographs. iPhone HEIC files need to be converted first.");
    if (b.size > 30 * 1024 * 1024) return no("This file is larger than 30 MB.");
    const path = `${s.id}/${randomUUID()}.${TYPES[b.type]}`, { data, error } = await serviceClient().storage.from("uploads").createSignedUploadUrl(path);
    return error ? no("Uploads aren't available right now.", 502) : Response.json({ path, url: data.signedUrl });
  }
  if (!b.upload.startsWith(`${s.id}/`) || b.upload.includes("..")) return no("Not allowed", 403);
  try {
    if (b.property) { const { data } = await s.db.from("properties").select("id").eq("id", b.property).eq("site_id", b.site).maybeSingle(); if (!data) return no("This property isn't available.", 403); }
    const img = await publishImage(b.site, b.upload), row = { path: img.path, alt: b.alt, width: img.width, height: img.height };
    const lib = await s.db.from("media_assets").insert({ ...row, size: img.size, site_id: b.site }); if (lib.error) throw new Error("The photograph couldn't be saved. Try it again.");
    if (!b.property) return Response.json({ image: { ...row, credit: null } });
    const { data: photo, error } = await s.db.from("property_photos").insert({ ...row, property_id: b.property, position: b.position }).select("*").single();
    if (error) throw new Error("The photograph couldn't be added. Try it again.");
    // The first photograph becomes the cover. When several finish together only one can win, which is fine.
    const { data: cover } = await s.db.from("property_photos").select("id").eq("property_id", b.property).eq("is_cover", true).maybeSingle();
    if (!cover) { const r = await s.db.from("property_photos").update({ is_cover: true }).eq("id", photo.id); if (!r.error) photo.is_cover = true; }
    revalidateTag(`site:${b.site}`, "max");
    return Response.json({ photo });
  } catch (e) { return no((e as Error).message); }
}
