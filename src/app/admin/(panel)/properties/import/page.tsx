import type { Metadata } from "next";
import { Importer } from "@/components/admin/importer";
import { Head } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/session";
export const metadata: Metadata = { title: "Import properties" };
export const maxDuration = 60;
export default async function Page() { const s = await requireStaff(); return <><Head title="Import properties" back={{ href: "/admin/properties/", label: "Back to properties" }} /><Importer sites={s.sites} site={s.site} /></>; }
