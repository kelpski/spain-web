import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Head, Table, Tag } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/session";
import { allRows } from "@/lib/admin/shared";
import { ENTITIES, textsOfRow } from "@/lib/i18n/localise";
import { LANGUAGES } from "@/lib/i18n/say";
import { wordsFor } from "@/lib/i18n/server";
import type { Json } from "@/lib/types";
export const metadata: Metadata = { title: "Translations" };
/** Everything on a website with several languages, and how much of it each language has. */
export default async function Page() {
  const s = await requireStaff(), { data: sites } = await s.db.from("sites").select("id,name,published_locales").in("id", s.siteIds), site = sites?.find((x) => x.published_locales.length > 1);
  if (!site) return <><Head title="Translations" /><div className="card"><Empty>This website is only published in English.</Empty></div></>;
  const langs = (site.published_locales as string[]).filter((l) => l !== "en"), names = Object.keys(ENTITIES);
  const [done, ...lists] = await Promise.all([allRows<Json>((a, b) => s.db.from("translations").select("entity_id,locale,fields").eq("site_id", site.id).order("id").range(a, b)), ...names.map((e) => allRows<Json>((a, b) => { let q = s.db.from(e).select("*").eq("site_id", site.id); if (e === "properties") q = q.is("deleted_at", null).neq("status", "draft"); return q.order("id").range(a, b); }))]);
  const have = new Map(done.map((t) => [`${t.entity_id} ${t.locale}`, t.fields as Record<string, string>]));
  return <><Head title="Translations" note={`${site.name}. English is the original. A text without a translation is shown in English, and so is one whose English was changed later.`} /><div className="space-y-6">
    {names.map((e, i) => { const rows = lists[i].map((r) => ({ r, texts: textsOfRow(e, r) })).filter((x) => x.texts.length); return rows.length > 0 && <section key={e}><h2 className="mb-2 text-lg font-bold">{ENTITIES[e].label}</h2><Table label={ENTITIES[e].label} head={["Text", ...langs.map((l) => LANGUAGES[l])]} rows={rows.map(({ r, texts }) => ({ key: r.id, cells: [<Link key="n" className="font-semibold hover:underline" href={`/admin/translations/${e}/${r.id}/`}>{r[ENTITIES[e].title]}</Link>, ...langs.map((l) => { const t = have.get(`${r.id} ${l}`), n = texts.filter((x) => t?.[x] || wordsFor(l)[x]).length; return <Tag key={l} tone={n === texts.length ? "available" : "reserved"}>{n === texts.length ? "Complete" : `${n} of ${texts.length}`}</Tag>; })] }))} /></section>; })}</div></>;
}
