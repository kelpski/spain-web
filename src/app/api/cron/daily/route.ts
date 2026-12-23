import { isCron } from "@/lib/cron";
import { sendDueEmails } from "@/lib/email";
import { IS_PRODUCTION } from "@/lib/env";
import { MAX_PHOTOS, photoPaths } from "@/lib/submission";
import { serviceClient } from "@/lib/supabase/service";
export const maxDuration = 60;
/** Empties the recycle bin after 30 days and applies the retention periods from Settings. */
export async function GET(req: Request) {
  if (!isCron(req)) return new Response("Not allowed", { status: 401 });
  const db = serviceClient();
  const { data, error } = await db.rpc("run_retention");
  if (error) return Response.json({ error: error.message }, { status: 500 });
  const paths: string[] = data.photo_paths;
  // Duplicated listings share files: remove only those nothing points to any more.
  if (paths.length) {
    const { data: used } = await db.from("property_photos").select("path").in("path", paths);
    const free = paths.filter((p) => !used?.some((u) => u.path === p));
    if (free.length) await db.storage.from("media").remove(free);
  }
  // Homes sent in by visitors are kept for 60 days after the decision, their photographs with them.
  const { data: gone, error: e2 } = await db.rpc("tidy_forms");
  if (e2) return Response.json({ error: e2.message }, { status: 500 });
  if (gone.length) await db.storage.from("uploads").remove((gone as string[]).flatMap((id) => photoPaths(id, MAX_PHOTOS)));
  const { data: letters, error: e3 } = await db.rpc("queue_newsletters", { p_tests: !IS_PRODUCTION });
  if (e3) return Response.json({ error: e3.message }, { status: 500 });
  return Response.json({ properties: data.properties, enquiries: data.enquiries, submissions: gone.length, newsletters: letters, email: await sendDueEmails({}, 40) });
}
