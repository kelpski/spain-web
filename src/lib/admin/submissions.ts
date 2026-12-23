"use server";
import { refresh as reload } from "next/cache";
import { redirect } from "next/navigation";
import { sendDueEmails } from "../email";
import { plainText } from "../format";
import { vocabulary } from "../options";
import { cleanHtml } from "../sanitize";
import { MAX_PHOTOS, photoPaths } from "../submission";
import { serviceClient } from "../supabase/service";
import type { Json } from "../types";
import { publishImage } from "./media";
import { fail, type Result } from "./result";
import { requireOwner } from "./session";

async function own(id: string) {
  const s = await requireOwner(), { data } = await s.db.from("property_submissions").select("*").eq("id", id).maybeSingle();
  if (!data || !s.sites.some((x) => x.id === data.site_id)) throw new Error("This home isn't available to your account.");
  return { ...s, row: data as Json };
}
const html = (text: string) => cleanHtml(text.split(/\n\s*\n/).map((p) => `<p>${p.trim().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>")}</p>`).join(""));

/** Turns what a visitor sent into a draft property. It still has to be completed and published like any other home. */
export async function acceptSubmission(id: string): Promise<Result> {
  const { db, row, id: me } = await own(id), d = row.details as Json, site = row.site_id as string;
  if (row.status === "accepted" && row.property_id) redirect(`/admin/properties/${row.property_id}/`);
  // Taking the row first means two clicks can never make two properties.
  const taken = await db.from("property_submissions").update({ status: "accepted", reviewed_at: new Date().toISOString(), reviewed_by: me }).eq("id", id).neq("status", "accepted").select("id"); if (taken.error) return fail(taken.error);
  if (!taken.data.length) return { ok: false, error: "Someone else is accepting this home right now. Reload the page." };
  const undo = async (e: Parameters<typeof fail>[0]) => { await db.from("property_submissions").update({ status: row.status, reviewed_at: row.reviewed_at, reviewed_by: row.reviewed_by }).eq("id", id); return fail(e); };
  const kind = vocabulary(site).types[d.property_type] ?? "Home";
  const made = await db.from("properties").insert({ site_id: site, slug: "", title: `${kind}, ${d.location}`.slice(0, 140), type: d.property_type, condition: d.condition ?? null, description: html(d.description ?? ""), price: d.asking_price ?? null, bedrooms: d.bedrooms ?? null, bathrooms: d.bathrooms ?? null, living_area: d.living_area ?? null, land_area: d.land_area ?? null }).select("id").single();
  if (made.error) return undo(made.error);
  const property = made.data.id as string;
  const linked = await db.from("property_submissions").update({ property_id: property }).eq("id", id); if (linked.error) return fail(linked.error);
  const { data: known } = await db.from("features").select("slug").contains("site_ids", [site]), wanted = ((d.features ?? []) as string[]).filter((f) => known?.some((k) => k.slug === f));
  const jobs = await Promise.all([
    db.from("property_private").update({ exact_address: d.location, asking_price: d.asking_price ?? null, internal_notes: `Sent in by the seller on ${String(row.created_at).slice(0, 10)}.\n${row.name}\n${row.email}\n${row.phone}` }).eq("property_id", property),
    ...(wanted.length ? [db.from("property_features").insert(wanted.map((f) => ({ property_id: property, feature_slug: f })))] : []),
  ]);
  const bad = jobs.find((r) => r.error);
  // Photographs are checked and cleaned only now. One that never arrived is simply left out.
  const kept: Json[] = [], alt = plainText(`${kind}, ${d.location}`);
  for (let i = 0; i < row.photo_count; i += 3) {
    const done = await Promise.allSettled(photoPaths(id, row.photo_count).slice(i, i + 3).map((p) => publishImage(site, p)));
    for (const x of done) if (x.status === "fulfilled") kept.push(x.value);
  }
  if (kept.length) {
    await db.from("media_assets").insert(kept.map((x) => ({ path: x.path, width: x.width, height: x.height, size: x.size, alt, site_id: site })));
    const { error } = await db.from("property_photos").insert(kept.map((x, i) => ({ property_id: property, path: x.path, width: x.width, height: x.height, alt, position: i, is_cover: i === 0 }))); if (error) return fail(error);
  }
  if (bad?.error) return fail(bad.error);
  redirect(`/admin/properties/${property}/`);
}
export async function declineSubmission(id: string): Promise<Result> {
  const { db, id: me } = await own(id), { error } = await db.from("property_submissions").update({ status: "declined", reviewed_at: new Date().toISOString(), reviewed_by: me }).eq("id", id).eq("status", "new"); if (error) return fail(error);
  reload(); return { ok: true, message: "Declined. The sender is not told automatically." };
}
export async function reopenSubmission(id: string): Promise<Result> {
  const { db } = await own(id), { error } = await db.from("property_submissions").update({ status: "new", reviewed_at: null, reviewed_by: null }).eq("id", id).eq("status", "declined"); if (error) return fail(error);
  reload(); return { ok: true, message: "Back with the new ones" };
}
export async function noteSubmission(id: string, note: string): Promise<Result> {
  const { db } = await own(id), { error } = await db.from("property_submissions").update({ note: note.slice(0, 5000) }).eq("id", id); if (error) return fail(error);
  reload(); return { ok: true, message: "Note saved" };
}
export async function deleteSubmission(id: string): Promise<Result> {
  const { db } = await own(id), { error } = await db.from("property_submissions").delete().eq("id", id); if (error) return fail(error);
  await serviceClient().storage.from("uploads").remove(photoPaths(id, MAX_PHOTOS));
  return { ok: true, message: "Deleted, with its photographs" };
}
export async function retrySubmissionEmails(id: string): Promise<Result> {
  const { db } = await own(id), { error } = await db.from("email_jobs").update({ status: "queued", attempts: 0, next_attempt_at: new Date(Date.now() - 1000).toISOString() }).eq("submission_id", id).in("status", ["queued", "failed"]); if (error) return fail(error);
  const r = await sendDueEmails({ submission_id: id }); if (r.failed) return { ok: false, error: "The email service refused the message again. The reason is shown next to it." };
  reload(); return { ok: true, message: "Email sent" };
}
export async function removeSubscriber(id: string): Promise<Result> {
  const { db } = await requireOwner(), { error } = await db.from("newsletter_subscribers").delete().eq("id", id); if (error) return fail(error);
  reload(); return { ok: true, message: "Removed" };
}
