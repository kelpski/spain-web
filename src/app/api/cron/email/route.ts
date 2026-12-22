import { isCron } from "@/lib/cron";
import { sendDueEmails } from "@/lib/email";
export const maxDuration = 60;
export async function GET(req: Request) {
  if (!isCron(req)) return new Response("Not allowed", { status: 401 });
  return Response.json(await sendDueEmails(undefined, 40));
}
