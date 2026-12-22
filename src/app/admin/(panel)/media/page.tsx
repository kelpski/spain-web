import type { Metadata } from "next";
import { MediaLibrary } from "@/components/admin/media-library";
import { findMedia } from "@/lib/admin/library";
import { oneSite } from "@/lib/admin/one-site";
import { requireStaff } from "@/lib/admin/session";
export const metadata: Metadata = { title: "Media library" };
export default async function Page() { const s = await requireStaff(), site = oneSite(s), r = await findMedia(site.id, ""); return <MediaLibrary key={site.id} site={site.id} first={r.items} more={r.more} note={s.sites.length > 1 ? site.name : undefined} />; }
