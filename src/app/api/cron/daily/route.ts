import { isCron } from "@/lib/cron";
import { sendDueEmails } from "@/lib/email";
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
  return Response.json({ properties: data.properties, enquiries: data.enquiries, email: await sendDueEmails(undefined, 40) });
}
