import "server-only";
import { timingSafeEqual } from "node:crypto";
import { secrets } from "./env.server";
/** The hosting provider's scheduler sends "Authorization: Bearer CRON_SECRET". */
export function isCron(req: Request) {
  const a = Buffer.from(req.headers.get("authorization") ?? ""), b = Buffer.from(`Bearer ${secrets.cron}`);
  return !!secrets.cron && a.length === b.length && timingSafeEqual(a, b);
}
