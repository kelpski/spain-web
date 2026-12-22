"use server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { z } from "zod";
import { sessionClient } from "../supabase/server";
import { adminUrl } from "../email";
import { getStaff } from "./session";
import type { Result } from "./result";

const text = (f: FormData, k: string) => String(f.get(k) ?? "");
type S = Result | null;
export async function signIn(_: S, f: FormData): Promise<S> {
  const db = await sessionClient();
  const { error } = await db.auth.signInWithPassword({ email: text(f, "email").trim(), password: text(f, "password") });
  // The same answer for a wrong address, a wrong password and a closed account.
  if (error || !(await getStaff())) { if (!error) await db.auth.signOut(); return { ok: false, error: error?.status === 429 ? "Too many attempts. Wait a few minutes and try again." : "The email or password isn't right." }; }
  redirect("/admin/");
}
export async function signOut() { await (await sessionClient()).auth.signOut(); redirect("/admin/login/"); }
export async function requestReset(_: S, f: FormData): Promise<S> {
  const email = z.email().safeParse(text(f, "email").trim());
  if (!email.success) return { ok: false, error: "Enter an email address like name@example.com." };
  await (await sessionClient()).auth.resetPasswordForEmail(email.data, { redirectTo: `${adminUrl()}/admin/confirm/` });
  return { ok: true, message: "If that address has an account, an email with a link is on its way." };
}
export async function confirmLink(_: S, f: FormData): Promise<S> {
  const type = text(f, "type"); if (type !== "invite" && type !== "recovery") return { ok: false, error: "This link isn't complete. Open it again from the email." };
  const { error } = await (await sessionClient()).auth.verifyOtp({ type, token_hash: text(f, "token") });
  if (error) return { ok: false, error: "This link has expired or was already used. Ask for a new one." };
  redirect("/admin/password/");
}
export async function setPassword(_: S, f: FormData): Promise<S> {
  const p = text(f, "password");
  if (p.length < 12) return { ok: false, error: "Use at least 12 characters." };
  if (p !== text(f, "again")) return { ok: false, error: "The two passwords aren't the same." };
  const s = await getStaff();
  if (!s) redirect("/admin/login/");
  // A stolen mailbox must not be enough: with two-factor on, the code comes before a new password.
  if (s.factors.length && s.aal !== "aal2") redirect("/admin/security/?next=password");
  const { error } = await s.db.auth.updateUser({ password: p });
  if (error) return { ok: false, error: error.code === "same_password" ? "Choose a password you haven't used here before." : error.code === "weak_password" ? "That password is too easy to guess. Try a longer one." : "The password wasn't saved. Try again." };
  redirect("/admin/");
}
export async function startEnrolment(): Promise<Result<{ factor: string; qr: string; secret: string }>> {
  const s = await getStaff(); if (!s) return { ok: false, error: "Sign in again." };
  if (s.factors.length) return { ok: false, error: "Two-factor is already set up." };
  for (const f of s.user.factors ?? []) if (f.status !== "verified") await s.db.auth.mfa.unenroll({ factorId: f.id });
  const { data, error } = await s.db.auth.mfa.enroll({ factorType: "totp", issuer: "Buy Property admin", friendlyName: "Authenticator app" });
  return error ? { ok: false, error: "Two-factor setup didn't start. Reload the page and try again." } : { ok: true, factor: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
}
export async function verifyCode(_: S, f: FormData): Promise<S> {
  const s = await getStaff(); if (!s) redirect("/admin/login/");
  const { error } = await s.db.auth.mfa.challengeAndVerify({ factorId: text(f, "factor"), code: text(f, "code").replace(/\s/g, "") });
  if (error) return { ok: false, error: "That code isn't right. Codes change every 30 seconds, so try the next one." };
  redirect(text(f, "next") === "password" ? "/admin/password/" : "/admin/");
}
export async function chooseSite(site: string) {
  (await cookies()).set("admin_site", /^[a-z]+$/.test(site) ? site : "all", { path: "/admin", maxAge: 31536000, sameSite: "lax", httpOnly: true });
}
