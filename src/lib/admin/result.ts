import { ISSUE_LABELS } from "../options";
export type Result<T = object> = ({ ok: true; message?: string } & T) | { ok: false; error: string; fields?: Record<string, string>; missing?: string[] };
/** Turns database errors into something a person can act on. */
export function fail(e: { message: string; code?: string } | string): Extract<Result, { ok: false }> {
  const m = typeof e === "string" ? e : e.message, code = typeof e === "string" ? "" : e.code;
  const inc = m.match(/PROPERTY_INCOMPLETE:([\w,]+)/);
  if (inc) { const missing = inc[1].split(",").map((k) => ISSUE_LABELS[k] ?? k); return { ok: false, error: `Before this home can be public, add: ${missing.join(", ")}.`, missing: inc[1].split(",") }; }
  if (m.includes("legal_review_before_publication")) return { ok: false, error: "Legal and tax guides need a recorded review, with name and date, before they can be published." };
  if (code === "23505") return { ok: false, error: "That name or web address is already in use. Choose another." };
  if (code === "23503") return { ok: false, error: "Something else still uses this record. Remove the link first." };
  if (code === "42501") return { ok: false, error: "Your account isn't allowed to do that." };
  if (code === "23514" || code === "22P02" || code === "22003") return { ok: false, error: "One of the values isn't valid. Check the numbers and dates." };
  if (typeof e !== "string") { console.error("[admin]", code, m); return { ok: false, error: "The change wasn't saved. Try again in a moment." }; }
  return { ok: false, error: m };
}
