import { notFound } from "next/navigation";
import { NewsletterAnswer } from "@/components/shared/newsletter-answer";
import { context, meta, type Params } from "@/lib/context";

export const dynamic = "force-dynamic", fetchCache = "default-cache";
type P = Params & { searchParams: Promise<Record<string, string | string[] | undefined>> };
export async function generateMetadata({ params }: P) {
  const { site, lang } = await params, c = await context(site, lang);
  return meta(c, "/newsletter/", { title: c._("New homes by email"), index: false });
}
/** Opened from an email. The button does the work: mail programs open links by themselves to check them. */
export default async function NewsletterPage({ params, searchParams }: P) {
  const { site, lang } = await params, c = await context(site, lang), q = await searchParams, token = String(q.t ?? "");
  if (site !== "italy" || !/^[0-9a-f-]{36}$/.test(token)) notFound();
  return <div className="wrap section"><h1 className="t-page">{c._("New homes by email")}</h1><NewsletterAnswer lang={lang} token={token} stop={q.stop === "1"} /></div>;
}
