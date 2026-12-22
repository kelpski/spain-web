import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { sessionClient } from "@/lib/supabase/server";
/** Staff only. Preview pages read through the person's own session, so Row Level Security still applies. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, to = q.get("to") ?? "/en/";
  const target = /^\/[a-z]{2}\/[^\\]*$/.test(to) ? to : "/en/";
  if (q.get("off")) { (await draftMode()).disable(); redirect(target); }
  const { data } = await (await sessionClient()).auth.getUser();
  if (!data.user) redirect("/admin/login/");
  (await draftMode()).enable();
  redirect(target);
}
