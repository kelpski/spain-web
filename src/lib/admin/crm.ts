"use server";
import { refresh as reload } from "next/cache"; // sends the updated page back together with the answer
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { sendDueEmails } from "../email";
import { date } from "../format";
import { AGENCY_STATUS, DEAL_STAGES, PAYMENT, STAGES } from "../options";
import { serviceClient } from "../supabase/service";
import { issuesOf, toNumber } from "./property-input";
import { fail, type Result } from "./result";
import { requireOwner } from "./session";
import type { Json } from "../types";

const uuid = z.union([z.uuid(), z.literal(""), z.null()]).optional().transform((v) => v || null);
const opt = (n = 300) => z.string().trim().max(n, `Keep this under ${n} characters`).nullish().transform((v) => v || null);
const email = z.union([z.literal(""), z.null(), z.string().trim().pipe(z.email("Enter an email address like name@example.com"))]).optional().transform((v) => v || null);
const day = z.union([z.literal(""), z.null(), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date")]).optional().transform((v) => v || null);
const link = z.union([z.literal(""), z.null(), z.string().trim().regex(/^https?:\/\/\S+\.\S+$/, "Enter a full link that starts with https://")]).optional().transform((v) => v || null);
const key = <T extends object>(o: T) => z.string().refine((v) => v in o, "Choose one of the options");
const need = (m: string) => z.string().trim().min(1, m).max(200);
const bad = (e: z.ZodError): Extract<Result, { ok: false }> => ({ ok: false, error: "Some fields need attention.", fields: issuesOf(e) });
/** `gone`: the record of the page someone is on no longer exists, so that page must not be drawn again. */
const done = (error: { message: string; code?: string } | null, message: string, gone = false): Result => { if (error) return fail(error); if (!gone) reload(); return { ok: true, message }; };

/* Enquiries */
export async function setStage(id: string, stage: string): Promise<Result> {
  const { db } = await requireOwner(); if (!Object.hasOwn(STAGES, stage)) return { ok: false, error: "Choose one of the stages." };
  return done((await db.from("enquiries").update({ stage }).eq("id", id)).error, `Moved to ${STAGES[stage as keyof typeof STAGES]}`);
}
export async function assignEnquiry(id: string, user: string): Promise<Result> { const { db } = await requireOwner(); return done((await db.from("enquiries").update({ assigned_to: user || null }).eq("id", id)).error, "Assignment saved"); }
export async function addNote(id: string, body: string): Promise<Result> {
  const { db, id: me } = await requireOwner(); if (!body.trim()) return { ok: false, error: "Write the note first." };
  return done((await db.from("activities").insert({ enquiry_id: id, actor_id: me, kind: "note", body: body.trim().slice(0, 10000) })).error, "Note added");
}
export async function addReminder(id: string, v: Json): Promise<Result> {
  const { db, id: me } = await requireOwner(), p = z.object({ due_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"), body: need("Say what to do") }).safeParse(v); if (!p.success) return bad(p.error);
  const { error } = await db.from("reminders").insert({ ...p.data, enquiry_id: id }); if (error) return fail(error);
  await Promise.all([followUp(db, id), db.from("activities").insert({ enquiry_id: id, actor_id: me, kind: "reminder", body: `Reminder for ${date(p.data.due_on)}: ${p.data.body}` })]); reload(); return { ok: true, message: "Reminder added" };
}
type Db = Awaited<ReturnType<typeof requireOwner>>["db"];
/** The next follow-up shown in lists is always the earliest open reminder. */
async function followUp(db: Db, id: string) { const { data } = await db.from("reminders").select("due_on").eq("enquiry_id", id).is("done_at", null).order("due_on").limit(1); await db.from("enquiries").update({ next_follow_up: data?.[0]?.due_on ?? null }).eq("id", id); }
export async function finishReminder(id: string): Promise<Result> {
  const { db } = await requireOwner(), { data, error } = await db.from("reminders").update({ done_at: new Date().toISOString() }).eq("id", id).select("enquiry_id").single(); if (error) return fail(error);
  await followUp(db, data.enquiry_id); reload(); return { ok: true, message: "Done" };
}
export async function introduce(id: string, v: Json): Promise<Result> {
  const { db } = await requireOwner(), p = z.object({ agency_id: z.uuid("Choose an agency"), introduced_at: z.string().optional(), method: opt(100), notes: z.string().trim().max(4000).default("") }).safeParse(v); if (!p.success) return bad(p.error);
  const { data: e } = await db.from("enquiries").select("site_id,property_id").eq("id", id).single(); if (!e) return { ok: false, error: "This enquiry no longer exists." };
  const at = p.data.introduced_at ? new Date(p.data.introduced_at) : new Date(); if (Number.isNaN(+at)) return { ok: false, error: "Check the date and time." }; if (+at > Date.now() + 60000) return { ok: false, error: "An introduction can't be in the future." };
  return done((await db.from("introductions").insert({ ...p.data, introduced_at: at.toISOString(), enquiry_id: id, site_id: e.site_id, property_id: e.property_id })).error, "Introduction recorded");
}
export async function deleteEnquiry(id: string): Promise<Result> { const { db } = await requireOwner(); return done((await db.from("enquiries").delete().eq("id", id)).error, "Enquiry deleted", true); }
export async function retryEmails(id: string): Promise<Result> {
  const { db } = await requireOwner(), { error } = await db.from("email_jobs").update({ status: "queued", attempts: 0, next_attempt_at: new Date(Date.now() - 1000).toISOString() }).eq("enquiry_id", id).in("status", ["queued", "failed"]); if (error) return fail(error);
  const r = await sendDueEmails({ enquiry_id: id }); return r.failed ? { ok: false, error: "The email service refused the message again. The reason is shown next to it." } : (reload(), { ok: true, message: "Email sent" });
}

/* Contacts */
export async function saveContact(id: string, v: Json): Promise<Result> {
  const { db } = await requireOwner(), p = z.object({ name: need("Enter a name"), email, phone: opt(40), notes: z.string().max(10000).default(""), marketing_consent: z.boolean().default(false) }).safeParse(v); if (!p.success) return bad(p.error);
  const { data: old } = await db.from("contacts").select("marketing_consent,marketing_consent_at").eq("id", id).single();
  if (p.data.marketing_consent && !old?.marketing_consent) return { ok: false, error: "Only the person can give consent for marketing email. You can remove it, not add it." };
  return done((await db.from("contacts").update({ ...p.data, marketing_consent_at: p.data.marketing_consent ? old?.marketing_consent_at : null }).eq("id", id)).error, "Contact saved");
}
export async function mergeContacts(keep: string, drop: string): Promise<Result> {
  const { db } = await requireOwner(), { data } = await db.from("contacts").select("*").in("id", [keep, drop]), a = data?.find((x) => x.id === keep), b = data?.find((x) => x.id === drop); if (!a || !b || keep === drop) return { ok: false, error: "One of the contacts no longer exists." };
  for (const t of ["enquiries", "deals"]) { const { error } = await db.from(t).update({ contact_id: keep }).eq("contact_id", drop); if (error) return fail(error); }
  // The consent history belongs to the person, so it moves too. That table is closed to staff accounts.
  await serviceClient().from("consent_records").update({ contact_id: keep }).eq("contact_id", drop);
  const { error } = await db.from("contacts").update({ phone: a.phone ?? b.phone, notes: [a.notes, b.notes, b.email && b.email !== a.email ? `Also uses ${b.email}` : ""].filter(Boolean).join("\n\n") }).eq("id", keep); if (error) return fail(error);
  return done((await db.from("contacts").delete().eq("id", drop)).error, "Contacts merged");
}
export async function eraseContact(id: string): Promise<Result> { const { db } = await requireOwner(); return done((await db.rpc("erase_contact", { p_contact: id })).error, "Personal data erased", true); }

/* Agencies */
const agency = z.object({ site_id: need("Choose a website"), name: need("Enter the agency's name"), website: link, country: opt(80), email, phone: opt(40), status: key(AGENCY_STATUS), region_ids: z.array(z.uuid()).default([]), area_ids: z.array(z.uuid()).default([]), notes: z.string().max(10000).default("") });
export async function saveAgency(id: string | null, v: Json): Promise<Result<{ id?: string }>> {
  const { db } = await requireOwner(), p = agency.safeParse(v); if (!p.success) return bad(p.error);
  const r = id ? await db.from("agencies").update({ ...p.data, site_id: undefined }).eq("id", id).select("id").single() : await db.from("agencies").insert(p.data).select("id").single();
  if (r.error) return fail(r.error); if (id) reload(); return { ok: true, id: r.data.id, message: id ? "Agency saved" : "Agency added" };
}
export async function deleteAgency(id: string): Promise<Result> {
  const { db } = await requireOwner(), { data: docs } = await db.from("agency_documents").select("path").eq("agency_id", id), { error } = await db.from("agencies").delete().eq("id", id);
  if (error) return error.code === "23503" ? { ok: false, error: "Properties, introductions or deals still point to this agency. Set its status to Ended instead." } : fail(error);
  if (docs?.length) await serviceClient().storage.from("documents").remove(docs.map((d) => d.path)); return { ok: true, message: "Agency deleted" };
}
export async function saveAgencyContact(agency_id: string, id: string | null, v: Json): Promise<Result> {
  const { db } = await requireOwner(), p = z.object({ name: need("Enter a name"), position: opt(100), email, phone: opt(40), is_main: z.boolean().default(false) }).safeParse(v); if (!p.success) return bad(p.error);
  if (p.data.is_main) await db.from("agency_contacts").update({ is_main: false }).eq("agency_id", agency_id);
  return done((id ? await db.from("agency_contacts").update(p.data).eq("id", id) : await db.from("agency_contacts").insert({ ...p.data, agency_id })).error, "Contact person saved");
}
export async function deleteAgencyContact(id: string): Promise<Result> { const { db } = await requireOwner(); return done((await db.from("agency_contacts").delete().eq("id", id)).error, "Contact person removed"); }
const DOCS: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png", "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx" };
export async function signDocument(agency_id: string, type: string, size: number): Promise<Result<{ path: string; url: string }>> {
  await requireOwner(); if (!DOCS[type]) return { ok: false, error: "Use a PDF, Word (.docx), JPG or PNG file." }; if (size > 30 * 1024 * 1024) return { ok: false, error: "This file is larger than 30 MB." };
  const path = `${z.uuid().parse(agency_id)}/${randomUUID()}.${DOCS[type]}`, { data, error } = await serviceClient().storage.from("documents").createSignedUploadUrl(path); return error ? { ok: false, error: "Uploads aren't available right now." } : { ok: true, path, url: data.signedUrl };
}
export async function saveDocument(agency_id: string, d: { name: string; path: string; mime: string; size: number }): Promise<Result> {
  const { db } = await requireOwner(); if (!d.path.startsWith(`${agency_id}/`)) return { ok: false, error: "Upload the file again." };
  return done((await db.from("agency_documents").insert({ agency_id, name: d.name.slice(0, 200), path: d.path, mime: d.mime, size: d.size })).error, "Document stored");
}
export async function deleteDocument(id: string): Promise<Result> {
  const { db } = await requireOwner(), { data, error } = await db.from("agency_documents").delete().eq("id", id).select("path").single(); if (error) return fail(error);
  await serviceClient().storage.from("documents").remove([data.path]); reload(); return { ok: true, message: "Document deleted" };
}

/* Deals */
const amount = (max: number) => z.union([z.string(), z.number(), z.null()]).optional().transform((v, ctx) => { const n = toNumber(v); if (Number.isNaN(n)) ctx.addIssue({ code: "custom", message: "Enter a number" }); else if (n !== null && (n < 0 || n > max)) ctx.addIssue({ code: "custom", message: `Enter a number between 0 and ${max}` }); return n; });
const deal = z.object({ site_id: need("Choose a website"), title: need("Give the deal a name"), contact_id: uuid, enquiry_id: uuid, property_id: uuid, agency_id: uuid, stage: key(DEAL_STAGES), introduced_on: day, expected_completion: day, completed_on: day });
const money = z.object({ transaction_value: amount(999_999_999), percentage: amount(100), currency: z.string().regex(/^[A-Z]{3}$/).default("EUR"), payment_status: key(PAYMENT), payment_date: day, notes: z.string().max(10000).default("") });
export async function saveDeal(id: string | null, v: Json): Promise<Result<{ id?: string }>> {
  const { db } = await requireOwner(), a = deal.safeParse(v), b = money.safeParse(v); if (!a.success || !b.success) return { ok: false, error: "Some fields need attention.", fields: { ...(a.error && issuesOf(a.error)), ...(b.error && issuesOf(b.error)) } };
  if (a.data.stage === "completed" && !a.data.completed_on) return { ok: false, error: "Add the completion date.", fields: { completed_on: "Needed for a completed deal" } };
  const r = id ? await db.from("deals").update({ ...a.data, site_id: undefined }).eq("id", id).select("id").single() : await db.from("deals").insert(a.data).select("id").single(); if (r.error) return r.error.code === "23503" ? { ok: false, error: "The property, agency and enquiry must belong to the same website as the deal." } : fail(r.error);
  const f = await db.from("deal_financials").upsert({ deal_id: r.data.id, ...b.data }, { onConflict: "deal_id" }); if (f.error) return fail(f.error);
  if (id) reload(); return { ok: true, id: r.data.id, message: id ? "Deal saved" : "Deal added" };
}
export async function deleteDeal(id: string): Promise<Result> { const { db } = await requireOwner(); return done((await db.from("deals").delete().eq("id", id)).error, "Deal deleted", true); }
