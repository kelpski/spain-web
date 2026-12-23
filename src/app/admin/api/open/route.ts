import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/admin/session";
import { siteOrigin } from "@/lib/env";
/** Opens a page on the website it belongs to; the admin panel itself may be on another address. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, s = await requireStaff(), site = s.sites.find((x) => x.id === q.get("site")), to = q.get("to") ?? "";
  if (!site || !/^\/en\/[\w/-]*$/.test(to)) return new Response("Not found", { status: 404 });
  const { data } = await s.db.from("site_domains").select("host").eq("site_id", site.id).eq("is_primary", true).maybeSingle();
  redirect(siteOrigin(site.id, data?.host) + to);
}
