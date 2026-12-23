import { after, NextResponse, type NextRequest } from "next/server";
import { sendDueEmails } from "@/lib/email";
import { formRequest, hashIp, human, no, NOT_HUMAN, UNREADABLE } from "@/lib/form-guard";
import { photoPaths, submissionEnvelope, submissionFor } from "@/lib/submission";
import { serviceClient } from "@/lib/supabase/service";

/** Saves a home someone offers for sale and hands out one upload address per photograph. Nothing here becomes public. */
export async function POST(req: NextRequest) {
  const form = await formRequest(req);
  if ("stop" in form) return form.stop;
  const { site, json, ip } = form, env = submissionEnvelope.safeParse(json);
  if (site !== "italy") return no(404, "Unknown website.");
  if (!env.success) return no(400, UNREADABLE);
  const input = env.data;
  if (input.website) return NextResponse.json({ ok: true, uploads: [] }); // a bot filled the hidden field
  const parsed = submissionFor(site).safeParse(input.fields);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] ??= i.message;
    return no(422, "Please check the highlighted fields.", { fields });
  }
  if (!(await human(input.turnstile, ip))) return no(403, NOT_HUMAN);
  const db = serviceClient(), { name, email, phone, allowed: _allowed, ...details } = parsed.data;
  void _allowed;
  const { data, error } = await db.rpc("submit_property", { p: { site_id: site, name, email, phone, details, locale: input.lang, photos: input.photos, policy_version: "2026-12", attribution: input.attribution, idempotency_key: input.idempotency_key, ip_hash: hashIp(ip) } });
  if (error) {
    if (error.message.includes("RATE_LIMITED")) return no(429, "You've sent several homes in a short time. Please wait an hour, or email us.");
    console.error("Submission not saved:", error.message);
    return no(500, "Your message wasn't saved. Please try again, or email us.");
  }
  const signed = await Promise.all(photoPaths(data.id, data.photos).map((p) => db.storage.from("uploads").createSignedUploadUrl(p, { upsert: true })));
  if (!data.duplicate) after(() => sendDueEmails({ submission_id: data.id }).catch((e) => console.error("Email:", e.message)));
  return NextResponse.json({ ok: true, uploads: signed.map((x) => x.data?.signedUrl ?? null) });
}
