import "server-only";
import { notFound } from "next/navigation";
import { context } from "@/lib/context";
/** Pages under this brand answer only on the Spanish website. */
export async function spain(params: Promise<{ site: string; lang: string }>) {
  const { site, lang } = await params;
  if (site !== "spain") notFound();
  return context(site, lang);
}
