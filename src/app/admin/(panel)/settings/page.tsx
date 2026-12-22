import type { Metadata } from "next";
import { SettingsForms } from "@/components/admin/settings-form";
import { Head } from "@/components/admin/ui";
import { oneSite } from "@/lib/admin/one-site";
import { requireOwner } from "@/lib/admin/session";
export const metadata: Metadata = { title: "Settings" };
export default async function Page() { const s = await requireOwner(), site = oneSite(s), { data } = await s.db.from("site_settings").select("key,value").eq("site_id", site.id); return <><Head title="Settings" note={`${site.name}${s.sites.length > 1 ? ". Change the website in the menu." : ""}`} /><SettingsForms key={site.id} site={site.id} values={Object.fromEntries((data ?? []).map((x) => [x.key, x.value]))} /></>; }
