import { Shell } from "@/components/admin/shell";
import { requireStaff } from "@/lib/admin/session";
export default async function Panel({ children }: { children: React.ReactNode }) {
  const s = await requireStaff();
  const { count } = s.isOwner ? await s.db.from("enquiries").select("id", { count: "exact", head: true }).eq("stage", "new").in("site_id", s.siteIds) : { count: 0 };
  return <Shell sites={s.sites} site={s.site} owner={s.isOwner} name={s.name} unread={count ?? 0}>{children}</Shell>;
}
