"use server";
import { refresh as reload } from "next/cache"; // sends the updated page back together with the answer
import { z } from "zod";
import { adminUrl } from "../email";
import { serviceClient } from "../supabase/service";
import { fail, type Result } from "./result";
import { requireOwner } from "./session";
import type { Json } from "../types";
const input = z.object({ email: z.string().trim().toLowerCase().pipe(z.email("Enter an email address like name@example.com")), full_name: z.string().trim().min(1, "Enter a name").max(100), role: z.enum(["owner", "editor"]), sites: z.array(z.string()).default([]) });
export async function inviteUser(v: Json): Promise<Result> {
  const { db } = await requireOwner(), p = input.safeParse(v); if (!p.success) return { ok: false, error: p.error.issues[0].message }; if (p.data.role === "editor" && !p.data.sites.length) return { ok: false, error: "Choose at least one website for an editor." };
  const svc = serviceClient(), { data, error } = await svc.auth.admin.inviteUserByEmail(p.data.email, { redirectTo: `${adminUrl()}/admin/confirm/` }); if (error) return { ok: false, error: error.code === "email_exists" || /already/i.test(error.message) ? "This person already has an account." : "The invitation wasn't sent. Check the email settings and try again." };
  const a = await db.from("profiles").upsert({ id: data.user.id, email: p.data.email, full_name: p.data.full_name, role: p.data.role, is_active: true }); if (a.error) { await svc.auth.admin.deleteUser(data.user.id); return fail(a.error); }
  if (p.data.role === "editor") { const b = await db.from("user_site_access").insert(p.data.sites.map((site_id) => ({ user_id: data.user.id, site_id }))); if (b.error) return fail(b.error); }
  reload(); return { ok: true, message: `Invitation sent to ${p.data.email}` };
}
async function lastOwner(db: Awaited<ReturnType<typeof requireOwner>>["db"], id: string) { const { data } = await db.from("profiles").select("id").eq("role", "owner").eq("is_active", true); return data?.length === 1 && data[0].id === id; }
export async function changeUser(id: string, v: Json): Promise<Result> {
  const { db, id: me } = await requireOwner(), p = input.omit({ email: true }).safeParse(v); if (!p.success) return { ok: false, error: p.error.issues[0].message }; if (p.data.role === "editor" && (id === me || (await lastOwner(db, id)))) return { ok: false, error: id === me ? "You can't take owner rights away from yourself." : "There must always be one owner." };
  const a = await db.from("profiles").update({ full_name: p.data.full_name, role: p.data.role }).eq("id", id); if (a.error) return fail(a.error);
  const b = await db.from("user_site_access").delete().eq("user_id", id); if (b.error) return fail(b.error); if (p.data.role === "editor" && p.data.sites.length) { const c = await db.from("user_site_access").insert(p.data.sites.map((site_id) => ({ user_id: id, site_id }))); if (c.error) return fail(c.error); }
  reload(); return { ok: true, message: "User saved" };
}
/** Closing an account takes effect at once: the database checks is_active on every request. */
export async function setActive(id: string, on: boolean): Promise<Result> {
  const { db, id: me } = await requireOwner(); if (!on && id === me) return { ok: false, error: "You can't close your own account." }; if (!on && (await lastOwner(db, id))) return { ok: false, error: "There must always be one owner." };
  const { error } = await db.from("profiles").update({ is_active: on }).eq("id", id); if (error) return fail(error); await serviceClient().auth.admin.updateUserById(id, { ban_duration: on ? "none" : "876000h" }); reload(); return { ok: true, message: on ? "Account opened again" : "Account closed" };
}
/** For a lost phone. The person sets up a new authenticator the next time they sign in. */
export async function resetFactors(id: string): Promise<Result> {
  const { id: me } = await requireOwner(); if (id === me) return { ok: false, error: "Another owner has to do this for you." }; const svc = serviceClient(), { data, error } = await svc.auth.admin.mfa.listFactors({ userId: id }); if (error) return { ok: false, error: "Two-factor couldn't be read. Try again." };
  for (const f of data.factors) { const r = await svc.auth.admin.mfa.deleteFactor({ id: f.id, userId: id }); if (r.error) return { ok: false, error: "Two-factor couldn't be removed. Try again." }; } reload(); return { ok: true, message: data.factors.length ? "Two-factor removed" : "This person has no two-factor yet" };
}
