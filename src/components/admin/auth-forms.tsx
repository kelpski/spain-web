"use client";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { confirmLink, requestReset, setPassword, signIn, startEnrolment, verifyCode } from "@/lib/admin/auth-actions";
import type { Result } from "@/lib/admin/result";

const Problem = ({ r }: { r: Result | null }) => r && (r.ok ? <p role="status" className="rounded-brand bg-pale p-3 font-semibold">{r.message}</p> : <p role="alert" className="rounded-brand border border-danger/40 p-3 font-semibold text-danger">{r.error}</p>);
export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return <main className="grid min-h-dvh place-items-center p-5"><div className="card w-full max-w-md p-6 md:p-8"><p className="mb-6 font-semibold text-primary">Buy Property admin</p><h1 className="mb-5 text-2xl font-bold tracking-tight">{title}</h1>{children}</div></main>;
}
export function LoginForm() {
  const [r, act, busy] = useActionState(signIn, null);
  return <form action={act} className="space-y-4"><Field label="Email"><input className="field" name="email" type="email" autoComplete="username" required /></Field><Field label="Password"><input className="field" name="password" type="password" autoComplete="current-password" required /></Field><Problem r={r} /><Button type="submit" className="w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button><p><Link className="link" href="/admin/forgot/">I forgot my password</Link></p></form>;
}
export function ForgotForm() {
  const [r, act, busy] = useActionState(requestReset, null);
  return <form action={act} className="space-y-4"><Field label="Email"><input className="field" name="email" type="email" autoComplete="username" required /></Field><Problem r={r} /><Button type="submit" className="w-full" disabled={busy}>Send me a link</Button><p><Link className="link" href="/admin/login/">Back to sign in</Link></p></form>;
}
export function ConfirmForm({ token, type }: { token: string; type: string }) {
  const [r, act, busy] = useActionState(confirmLink, null);
  return <form action={act} className="space-y-4"><input type="hidden" name="token" value={token} /><input type="hidden" name="type" value={type} /><p className="text-muted">Continue to choose your password.</p><Problem r={r} /><Button type="submit" className="w-full" disabled={busy}>Continue</Button>{r && !r.ok && <p><Link className="link" href="/admin/forgot/">Ask for a new link</Link></p>}</form>;
}
export function PasswordForm() {
  const [r, act, busy] = useActionState(setPassword, null);
  return <form action={act} className="space-y-4"><Field label="New password" hint="At least 12 characters. A few random words work well."><input className="field" name="password" type="password" autoComplete="new-password" minLength={12} required /></Field><Field label="Repeat the password"><input className="field" name="again" type="password" autoComplete="new-password" required /></Field><Problem r={r} /><Button type="submit" className="w-full" disabled={busy}>Save password</Button></form>;
}
export function SecurityForm({ factor, next }: { factor: string | null; next?: string }) {
  const [r, act, busy] = useActionState(verifyCode, null);
  const [setup, setSetup] = useState<{ factor: string; qr: string; secret: string } | null>(null), [problem, setProblem] = useState("");
  const started = useRef(false);
  useEffect(() => { if (factor || started.current) return; started.current = true; void startEnrolment().then((x) => (x.ok ? setSetup(x) : setProblem(x.error))); }, [factor]);
  return (
    <form action={act} className="space-y-4">
      {!factor && <><p className="text-muted">Owner accounts need a second step. Scan this with an authenticator app such as Google Authenticator, 1Password or Microsoft Authenticator.</p>
        {problem && <Problem r={{ ok: false, error: problem }} />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {setup && <div className="flex flex-col items-center gap-3 rounded-brand bg-sand p-4"><img src={setup.qr.startsWith("data:") ? setup.qr : `data:image/svg+xml;utf-8,${encodeURIComponent(setup.qr)}`} alt="QR code for your authenticator app" width={180} height={180} className="bg-white" /><p className="text-center text-sm">Can&apos;t scan it? Enter this key:<br /><code data-testid="totp-secret" className="break-all font-mono font-semibold">{setup.secret}</code></p></div>}</>}
      <input type="hidden" name="factor" value={factor ?? setup?.factor ?? ""} /><input type="hidden" name="next" value={next ?? ""} />
      <Field label="6-digit code from the app"><input className="field text-lg tracking-[.3em]" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]*" maxLength={7} required autoFocus /></Field>
      <Problem r={r} /><Button type="submit" className="w-full" disabled={busy || (!factor && !setup)}>{factor ? "Verify" : "Turn on two-factor"}</Button>
    </form>
  );
}
