"use server";
import { refresh as reload } from "next/cache";
import { ENTITIES } from "../i18n/localise";
import { LANGUAGES } from "../i18n/say";
import { cleanHtml } from "../sanitize";
import type { Json } from "../types";
import { fail, type Result } from "./result";
import { requireStaff } from "./session";
import { sourceTexts } from "./source-texts";
import { refresh } from "./shared";

/** Saves one language of one page, area, home… Texts left empty are shown in English. */
export async function saveTranslation(entity: string, id: string, lang: string, input: Record<string, string>): Promise<Result> {
  const s = await requireStaff();
  if (!Object.hasOwn(ENTITIES, entity) || lang === "en" || !LANGUAGES[lang]) return { ok: false, error: "This can't be translated." };
  const { data } = await s.db.from(entity).select("*").eq("id", id).maybeSingle();
  if (!data) return { ok: false, error: "This isn't available to your account." };
  const row = data as Json, fields: Record<string, string> = {};
  for (const t of await sourceTexts(entity, row)) { const v = String(input[t] ?? "").trim().slice(0, 8000); if (v) fields[t] = /<\w/.test(t) || /<\w/.test(v) ? cleanHtml(v) : v; }
  const { error } = await s.db.from("translations").upsert({ site_id: row.site_id, entity, entity_id: id, locale: lang, fields, status: "published" }, { onConflict: "entity,entity_id,locale" }); if (error) return fail(error);
  refresh(row.site_id); reload(); return { ok: true, message: `${LANGUAGES[lang]} saved` };
}
