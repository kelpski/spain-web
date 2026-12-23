import "server-only";
import { textsOfRow } from "../i18n/localise";
import type { Json } from "../types";
import { requireStaff } from "./session";

/** The English texts of a record. A home also has the descriptions of its photographs. */
export async function sourceTexts(entity: string, row: Json): Promise<string[]> {
  const list = textsOfRow(entity, row);
  if (entity !== "properties") return list;
  const s = await requireStaff(), { data } = await s.db.from("property_photos").select("alt,caption").eq("property_id", row.id).order("position");
  return [...new Set([...list, ...(data ?? []).flatMap((p) => [p.alt, p.caption]).map((x) => (x ?? "").trim()).filter((x) => /\p{L}{2,}/u.test(x))])];
}
