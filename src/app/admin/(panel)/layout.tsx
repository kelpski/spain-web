import { Shell } from "@/components/admin/shell";
import { requireStaff } from "@/lib/admin/session";
export default async function Panel({ children }: { children: React.ReactNode }) {
  const s = await requireStaff();
  const waiting = (table: string, col: string) => s.db.from(table).select("id", { count: "exact", head: true }).eq(col, "new").in("site_id", s.siteIds);
  const [a, b] = s.isOwner ? await Promise.all([waiting("enquiries", "stage"), waiting("property_submissions", "status")]) : [];
  return <Shell sites={s.sites} site={s.site} owner={s.isOwner} name={s.name} unread={{ enquiries: a?.count ?? 0, submissions: b?.count ?? 0 }}>{children}</Shell>;
}
