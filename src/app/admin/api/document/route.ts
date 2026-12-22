import { requireOwner } from "@/lib/admin/session";
import { serviceClient } from "@/lib/supabase/service";
/** Private agreements: the owner's own session must be able to read the record before a one-minute link is made. */
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") ?? "", { db } = await requireOwner(); if (!/^[0-9a-f-]{36}$/.test(id)) return new Response("Not found", { status: 404 });
  const { data } = await db.from("agency_documents").select("path,name").eq("id", id).maybeSingle(); if (!data) return new Response("Not found", { status: 404 });
  const { data: u, error } = await serviceClient().storage.from("documents").createSignedUrl(data.path, 60, { download: data.name }); if (error) return new Response("This document isn't available right now.", { status: 502 });
  return new Response(null, { status: 302, headers: { Location: u.signedUrl, "Cache-Control": "no-store" } });
}
