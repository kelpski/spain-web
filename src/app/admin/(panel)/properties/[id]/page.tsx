import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PropertyEditor } from "@/components/admin/property-editor";
import { requireStaff } from "@/lib/admin/session";
import type { Json } from "@/lib/types";
export const metadata: Metadata = { title: "Property" };
export const maxDuration = 60;
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, { db, isOwner } = await requireStaff();
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data: p } = await db.from("properties").select("*").eq("id", id).maybeSingle(); if (!p) notFound();
  const q = (t: string, order = "sort") => db.from(t).select("*").eq("site_id", p.site_id).order(order);
  const [priv, photos, media, regions, areas, features, life, chosen, agencies, issues] = await Promise.all([
    db.from("property_private").select("*").eq("property_id", id).single(), db.from("property_photos").select("*").eq("property_id", id).order("position"), db.from("property_media").select("*").eq("property_id", id).order("created_at"),
    q("regions"), q("areas"), db.from("features").select("*").contains("site_ids", [p.site_id]).order("sort"), q("lifestyles"), db.from("property_lifestyles").select("lifestyle_id").eq("property_id", id), db.rpc("agency_options"), db.rpc("property_publication_issues", { p_id: id })]);
  return <PropertyEditor key={id} p={p} priv={priv.data ?? {}} photos={photos.data ?? []} media={media.data ?? []} regions={regions.data ?? []} areas={areas.data ?? []} features={features.data ?? []} lifestyles={life.data ?? []} chosenLifestyles={(chosen.data ?? []).map((x) => x.lifestyle_id)} agencies={((agencies.data ?? []) as Json[]).filter((a) => a.site_id === p.site_id) as { id: string; name: string }[]} issues={issues.data ?? []} owner={isOwner} />;
}
