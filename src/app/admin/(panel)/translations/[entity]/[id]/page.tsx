import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TranslationForm } from "@/components/admin/translation-form";
import { Head } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/session";
import { sourceTexts } from "@/lib/admin/source-texts";
import { ENTITIES } from "@/lib/i18n/localise";
import { LANGUAGES } from "@/lib/i18n/say";
import { wordsFor } from "@/lib/i18n/server";
import type { Json } from "@/lib/types";
export const metadata: Metadata = { title: "Translation" };
export default async function Page({ params, searchParams }: { params: Promise<{ entity: string; id: string }>; searchParams: Promise<{ lang?: string }> }) {
  const { entity, id } = await params, s = await requireStaff(); if (!Object.hasOwn(ENTITIES, entity) || !/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data: row } = await s.db.from(entity).select("*").eq("id", id).maybeSingle(); if (!row) notFound();
  const [{ data: site }, { data: done }, texts] = await Promise.all([s.db.from("sites").select("published_locales").eq("id", (row as Json).site_id).single(), s.db.from("translations").select("locale,fields").eq("entity", entity).eq("entity_id", id), sourceTexts(entity, row as Json)]);
  const langs = ((site?.published_locales ?? []) as string[]).filter((l) => l !== "en"); if (!langs.length) notFound();
  const want = (await searchParams).lang, lang = langs.find((l) => l === want) ?? langs[0], fields = (done?.find((t) => t.locale === lang)?.fields ?? {}) as Record<string, string>;
  return <><Head title={(row as Json)[ENTITIES[entity].title]} back={{ href: "/admin/translations/", label: "All translations" }} note="English is on the left. Text between < and > is formatting: keep it as it is." />
    <TranslationForm key={lang} entity={entity} id={id} lang={lang} langs={langs.map((l) => [l, LANGUAGES[l]])} rows={texts.map((t) => ({ text: t, value: fields[t] ?? "", standard: wordsFor(lang)[t] ?? "" }))} /></>;
}
