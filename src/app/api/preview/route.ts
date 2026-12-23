import { cookies, draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { PREVIEW_SITE } from "@/lib/site-host";
import { sessionClient } from "@/lib/supabase/server";
/** Staff only. Preview pages read through the person's own session, so Row Level Security still applies. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, to = q.get("to") ?? "/en/";
  const target = /^\/[a-z]{2}\/[^\\]*$/.test(to) ? to : "/en/";
  if (q.get("off")) { (await draftMode()).disable(); (await cookies()).delete(PREVIEW_SITE); redirect(target); }
  const { data } = await (await sessionClient()).auth.getUser();
  if (!data.user) redirect("/admin/login/");
  const site = q.get("site");
  if (site && /^(spain|italy)$/.test(site)) (await cookies()).set(PREVIEW_SITE, site, { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production" && !/^(localhost|127\.|italy\.localhost)/.test(new URL(req.url).hostname) });
  (await draftMode()).enable();
  redirect(target);
}
