import type { Metadata } from "next";
import { LifestyleForm } from "@/components/admin/lifestyle-form";
import { Card, Empty, Head } from "@/components/admin/ui";
import { oneSite } from "@/lib/admin/one-site";
import { requireStaff } from "@/lib/admin/session";
export const metadata: Metadata = { title: "Lifestyle collections" };
export default async function Page() { const s = await requireStaff(), site = oneSite(s).id, { data } = await s.db.from("lifestyles").select("*").eq("site_id", site).order("sort"); return <><Head title="Lifestyle collections" back={{ href: "/admin/content/", label: "Website content" }} note="Choose which homes belong to a collection in the property editor, under Features." />{data?.length ? <div className="max-w-3xl space-y-5">{data.map((l) => <Card key={l.id} title={l.name}><LifestyleForm site={site} value={l} /></Card>)}</div> : <div className="card"><Empty>This website has no collections yet.</Empty></div>}</>; }
