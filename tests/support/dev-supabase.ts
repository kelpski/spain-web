/**
 * LOCAL DEVELOPMENT AND TESTS ONLY. Not a replacement for Supabase and never deployed.
 *
 * Speaks the small part of the Supabase HTTP interface this project uses, in front of a plain PostgreSQL server, for machines where
 * `supabase start` cannot run. Every data request runs as anon / authenticated / service_role with the real JWT claims, so the
 * real migrations, grants, triggers and Row Level Security policies are what gets exercised.
 */
import { createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import path from "node:path";
import * as OTPAuth from "otpauth";
import { Pool, type PoolClient } from "pg";

if (process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_APP_ENV === "production") throw new Error("The development gateway must never run in production");

const PORT = Number(process.env.GATEWAY_PORT ?? 54321);
const DB = process.env.DEV_DATABASE_URL ?? "postgres://postgres@localhost:55432/bp";
const FILES = path.resolve(process.env.GATEWAY_FILES ?? ".dev-storage");
export const DEV_KEYS = { publishable: "dev-publishable-key", secret: "dev-secret-key" };
const SECRET = "development-only-signing-key";
const pool = new Pool({ connectionString: DB, max: 12 });
pool.on("error", () => {}); // a database reset cuts idle connections; the next query opens a new one
type Any = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
class HttpError extends Error { constructor(public status: number, public body: Any) { super(body.message ?? body.msg ?? "error"); } }

/* ── tokens ── */
const b64 = (v: unknown) => Buffer.from(JSON.stringify(v)).toString("base64url");
const mac = (s: string) => createHmac("sha256", SECRET).update(s).digest("base64url");
const sign = (claims: Any, seconds = 3600) => { const now = Math.floor(Date.now() / 1000), body = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ ...claims, iat: now, exp: now + seconds })}`; return `${body}.${mac(body)}`; };
function verify(t: string): Any | null {
  const [h, p, s] = t.split(".");
  if (!s || s !== mac(`${h}.${p}`)) return null;
  const c = JSON.parse(Buffer.from(p, "base64url").toString());
  return c.exp > Date.now() / 1000 ? c : null;
}
const hash = (pw: string) => { const salt = randomBytes(16).toString("hex"); return `${salt}:${scryptSync(pw, salt, 32).toString("hex")}`; };
const matches = (pw: string, stored: string | null) => { if (!stored) return false; const [salt, h] = stored.split(":"); return timingSafeEqual(scryptSync(pw, salt, 32), Buffer.from(h, "hex")); };

async function readBody(req: IncomingMessage) { const parts: Buffer[] = []; for await (const c of req) parts.push(c as Buffer); return Buffer.concat(parts); }
function identity(req: IncomingMessage): { role: string; claims: Any } {
  const bearer = req.headers.authorization?.replace(/^Bearer /, "") ?? "", key = String(req.headers.apikey ?? bearer);
  if (bearer && !Object.values(DEV_KEYS).includes(bearer)) { const c = verify(bearer); if (!c) throw new HttpError(401, { code: "PGRST301", message: "JWT expired or invalid" }); return { role: "authenticated", claims: c }; }
  if (bearer === DEV_KEYS.secret || (!bearer && key === DEV_KEYS.secret)) return { role: "service_role", claims: { role: "service_role" } };
  if (key === DEV_KEYS.publishable) return { role: "anon", claims: { role: "anon" } };
  throw new HttpError(401, { message: "Invalid API key" });
}

/* ── data (PostgREST subset) ── */
const id = (s: string) => { if (!/^[a-z_][a-z0-9_]*$/i.test(s)) throw new HttpError(400, { code: "PGRST100", message: `Unsupported identifier ${s}` }); return `"${s}"`; };
const split = (s: string) => { const out: string[] = []; let d = 0, q = false, cur = ""; for (const c of s) { if (c === '"') q = !q; if (!q && c === "(") d++; if (!q && c === ")") d--; if (c === "," && !d && !q) { out.push(cur); cur = ""; } else cur += c; } if (cur) out.push(cur); return out; };
const unq = (s: string) => (/^".*"$/s.test(s) ? s.slice(1, -1).replace(/\\(.)/g, "$1") : s);
function condition(table: string, col: string, expr: string, args: unknown[]): string {
  const c = `${id(table)}.${id(col)}`, add = (v: unknown) => `$${args.push(v)}`;
  if (expr.startsWith("not.")) return `not (${condition(table, col, expr.slice(4), args)})`;
  const dot = expr.indexOf("."), op = expr.slice(0, dot), v = expr.slice(dot + 1);
  switch (op) {
    case "eq": return `${c} = ${add(v)}`; case "neq": return `${c} <> ${add(v)}`; case "gt": return `${c} > ${add(v)}`; case "gte": return `${c} >= ${add(v)}`; case "lt": return `${c} < ${add(v)}`; case "lte": return `${c} <= ${add(v)}`;
    case "is": return `${c} is ${({ null: "null", true: "true", false: "false" } as Any)[v]}`;
    case "ilike": return `${c}::text ilike ${add(unq(v).replace(/\*/g, "%"))}`;
    case "cs": return `${c} @> ${add(v)}`; case "ov": return `${c} && ${add(v)}`;
    case "in": { const list = split(v.slice(1, -1)).map(unq); return list.length ? `${c} in (${list.map(add).join(",")})` : "false"; }
    default: throw new HttpError(400, { code: "PGRST100", message: `Operator ${op} is not supported by the development gateway` });
  }
}
function where(table: string, q: URLSearchParams, args: unknown[]) {
  const parts: string[] = [];
  for (const [k, v] of q) {
    if (["select", "order", "limit", "offset", "on_conflict", "columns"].includes(k)) continue;
    if (k === "or") parts.push(`(${split(v.slice(1, -1)).map((e) => { const i = e.indexOf("."); return condition(table, e.slice(0, i), e.slice(i + 1), args); }).join(" or ")})`);
    else parts.push(condition(table, k, v, args));
  }
  return parts.length ? ` where ${parts.join(" and ")}` : "";
}
const columns = (table: string, q: URLSearchParams) => { const s = q.get("select"); return !s || s === "*" ? `${id(table)}.*` : split(s).map((c) => `${id(table)}.${id(c.trim())}`).join(","); };
async function as<T>(who: { role: string; claims: Any }, fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await pool.connect();
  try {
    await c.query("begin"); await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(who.claims)]); await c.query(`set local role ${id(who.role)}`);
    const r = await fn(c); await c.query("commit"); return r;
  } catch (e) { await c.query("rollback").catch(() => {}); throw e; } finally { c.release(); }
}
const wrapJson = (sql: string) => `with r as (${sql}) select coalesce(json_agg(r), '[]') j, count(*)::int n from r`;
async function rest(req: IncomingMessage, res: ServerResponse, url: URL) {
  const who = identity(req), name = url.pathname.replace("/rest/v1/", ""), q = url.searchParams, prefer = String(req.headers.prefer ?? ""), method = req.method!;
  const raw = ["POST", "PATCH"].includes(method) ? (await readBody(req)).toString() : "", one = String(req.headers.accept ?? "").includes("vnd.pgrst.object");
  if (name.startsWith("rpc/")) {
    const fn = name.slice(4), body = JSON.parse(raw || "{}") as Any;
    const meta = (await pool.query("select proretset, prorettype::regtype::text ret, proargnames names, (select array_agg(t::regtype::text) from unnest(proargtypes) t) types from pg_proc where proname=$1 and pronamespace='public'::regnamespace", [fn])).rows[0];
    if (!meta) throw new HttpError(404, { code: "PGRST202", message: `No function ${fn}` });
    const args = Object.keys(body).map((k) => { const t = meta.types[meta.names.indexOf(k)]; return `${id(k)} := ${t === "jsonb" ? `(($1::jsonb)->'${k.replace(/\W/g, "")}')` : `(($1::jsonb)->>'${k.replace(/\W/g, "")}')::${t}`}`; }).join(", ");
    const out = await as(who, (c) => c.query(meta.proretset ? `select coalesce(json_agg(x),'[]') j from public.${id(fn)}(${args}) x` : `select to_json(public.${id(fn)}(${args})) j`, args ? [raw] : []));
    if (meta.ret === "void") return void res.writeHead(204).end();
    return json(res, 200, out.rows[0].j);
  }
  const t = name, args: unknown[] = [];
  let sql: string, total: number | null = null;
  const result = await as(who, async (c) => {
    const back = prefer.includes("return=representation") ? ` returning ${columns(t, q)}` : "";
    if (method === "GET" || method === "HEAD") {
      const w = where(t, q, args);
      if (prefer.includes("count=exact")) total = (await c.query(`select count(*)::int n from public.${id(t)}${w}`, args)).rows[0].n;
      if (method === "HEAD") return { j: [], n: 0 };
      const order = q.get("order")?.split(",").map((o) => { const [col, ...m] = o.split("."); return `${id(t)}.${id(col)} ${m.includes("desc") ? "desc" : "asc"}${m.includes("nullslast") ? " nulls last" : m.includes("nullsfirst") ? " nulls first" : ""}`; }).join(",");
      const limit = Math.min(Number(q.get("limit") ?? 1000), 1000), offset = Number(q.get("offset") ?? 0);
      if (total !== null && offset > 0 && offset >= total) throw new HttpError(416, { code: "PGRST103", message: "Requested range not satisfiable" });
      sql = `select ${columns(t, q)} from public.${id(t)}${w}${order ? ` order by ${order}` : ""} limit ${limit} offset ${offset}`;
      return (await c.query(wrapJson(sql), args)).rows[0];
    }
    if (method === "DELETE") sql = `delete from public.${id(t)}${where(t, q, args)}${back}`;
    else {
      const body = JSON.parse(raw), rows = Array.isArray(body) ? body : [body], keys = [...new Set(rows.flatMap((r: Any) => Object.keys(r)))];
      if (method === "PATCH") {
        args.push(raw);
        sql = `update public.${id(t)} set ${keys.map((k) => `${id(k)} = j.${id(k)}`).join(", ")} from json_populate_record(null::public.${id(t)}, $1) j${where(t, q, args)}${back}`;
      } else {
        args.push(JSON.stringify(rows));
        const list = keys.map(id).join(","), key = q.get("on_conflict") ?? (await c.query("select string_agg(a.attname, ',') k from pg_index i join pg_attribute a on a.attrelid=i.indrelid and a.attnum=any(i.indkey) where i.indrelid=$1::regclass and i.indisprimary", [`public.${t}`])).rows[0].k;
        const conflict = prefer.includes("merge-duplicates") ? ` on conflict (${key.split(",").map(id).join(",")}) do update set ${keys.map((k) => `${id(k)} = excluded.${id(k)}`).join(", ")}` : prefer.includes("ignore-duplicates") ? " on conflict do nothing" : "";
        sql = `insert into public.${id(t)} (${list}) select ${list} from json_populate_recordset(null::public.${id(t)}, $1)${conflict}${back}`;
      }
    }
    if (back) { const r = (await c.query(wrapJson(sql), args)).rows[0]; if (one && r.n !== 1) throw new HttpError(406, { code: "PGRST116", message: "Cannot coerce the result to a single JSON object", details: `The result contains ${r.n} rows` }); return r; }
    const r = await c.query(sql, args); return { j: null, n: r.rowCount };
  });
  if (total !== null) res.setHeader("Content-Range", `${result.n ? `0-${result.n - 1}` : "*"}/${total}`);
  if (result.j === null) return void res.writeHead(method === "POST" ? 201 : 204).end();
  if (one) { if (result.n !== 1) throw new HttpError(406, { code: "PGRST116", message: "Cannot coerce the result to a single JSON object", details: `The result contains ${result.n} rows` }); return json(res, 200, result.j[0]); }
  json(res, method === "POST" ? 201 : 200, method === "HEAD" ? undefined : result.j);
}

/* ── sign-in ── */
const mails: Any[] = []; let failMail = false;
const links = new Map<string, { user: string; type: string; exp: number }>(), refresh = new Map<string, { user: string; aal: string; amr: Any[]; sid: string }>(), challenges = new Map<string, string>();
async function user(uid: string) {
  const u = (await pool.query("select * from auth.users where id=$1", [uid])).rows[0];
  if (!u) throw new HttpError(404, { code: "user_not_found", msg: "User not found" });
  const f = (await pool.query("select id, friendly_name, 'totp' factor_type, status, created_at, created_at updated_at from auth.mfa_factors where user_id=$1", [uid])).rows;
  return { id: u.id, aud: "authenticated", role: "authenticated", email: u.email, email_confirmed_at: u.email_confirmed_at, invited_at: u.invited_at, last_sign_in_at: u.last_sign_in_at, app_metadata: { provider: "email" }, user_metadata: u.raw_user_meta_data, identities: [], factors: f, created_at: u.created_at, banned_until: u.banned_until };
}
async function session(uid: string, aal = "aal1", amr: Any[] = [{ method: "password", timestamp: Math.floor(Date.now() / 1000) }], sid: string = randomUUID()) {
  const u = await user(uid), rt = randomBytes(12).toString("hex");
  refresh.set(rt, { user: uid, aal, amr, sid });
  await pool.query("update auth.users set last_sign_in_at=now() where id=$1", [uid]);
  return { access_token: sign({ sub: uid, aud: "authenticated", role: "authenticated", email: u.email, aal, amr, session_id: sid }), token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: rt, user: u };
}
function mailLink(email: string, uid: string, type: "invite" | "recovery") {
  const token = randomBytes(24).toString("hex"), base = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
  links.set(token, { user: uid, type, exp: Date.now() + 3600_000 });
  mails.push({ id: randomUUID(), to: [email], subject: type === "invite" ? "You have been invited" : "Reset your password", link: `${base}/admin/confirm/?token_hash=${token}&type=${type}`, at: new Date().toISOString() });
}
async function auth(req: IncomingMessage, res: ServerResponse, url: URL) {
  const p = url.pathname.replace("/auth/v1", ""), m = req.method!, body = ["POST", "PUT"].includes(m) ? (JSON.parse((await readBody(req)).toString() || "{}") as Any) : {};
  const bad = (code: string, msg: string, status = 400) => new HttpError(status, { code: status, error_code: code, msg });
  if (p === "/token") {
    if (url.searchParams.get("grant_type") === "refresh_token") {
      const r = refresh.get(body.refresh_token); if (!r) throw bad("refresh_token_not_found", "Invalid Refresh Token");
      return json(res, 200, await session(r.user, r.aal, r.amr, r.sid)); // old token stays valid: parallel requests in development
    }
    const u = (await pool.query("select * from auth.users where email=lower($1)", [body.email])).rows[0];
    if (!u || !matches(body.password ?? "", u.password)) throw bad("invalid_credentials", "Invalid login credentials");
    if (u.banned_until && u.banned_until > new Date()) throw bad("user_banned", "User is banned");
    return json(res, 200, await session(u.id));
  }
  if (p === "/recover") { const u = (await pool.query("select id,email from auth.users where email=lower($1)", [body.email])).rows[0]; if (u) mailLink(u.email, u.id, "recovery"); return json(res, 200, {}); }
  if (p === "/verify" && m === "POST") {
    const l = links.get(body.token_hash); if (!l || l.type !== body.type || l.exp < Date.now()) throw bad("otp_expired", "Email link is invalid or has expired", 403);
    links.delete(body.token_hash); await pool.query("update auth.users set email_confirmed_at=coalesce(email_confirmed_at,now()) where id=$1", [l.user]);
    return json(res, 200, await session(l.user, "aal1", [{ method: "otp", timestamp: Math.floor(Date.now() / 1000) }]));
  }
  const who = identity(req);
  if (p === "/invite" || p.startsWith("/admin/")) {
    if (who.role !== "service_role") throw bad("not_admin", "User not allowed", 403);
    if (p === "/invite") {
      const dup = await pool.query("select 1 from auth.users where email=lower($1)", [body.email]); if (dup.rowCount) throw bad("email_exists", "A user with this email address has already been registered", 422);
      const u = (await pool.query("insert into auth.users (email, invited_at, raw_user_meta_data) values (lower($1), now(), $2) returning id,email", [body.email, body.data ?? {}])).rows[0];
      mailLink(u.email, u.id, "invite"); return json(res, 200, await user(u.id));
    }
    const uid = p.match(/^\/admin\/users\/([\w-]+)(\/factors(?:\/([\w-]+))?)?/);
    if (uid?.[2]) { if (m === "DELETE") { await pool.query("delete from auth.mfa_factors where id=$1 and user_id=$2", [uid[3], uid[1]]); return json(res, 200, { id: uid[3] }); } return json(res, 200, (await user(uid[1])).factors); }
    if (p === "/admin/users" && m === "POST") {
      const dup = await pool.query("select 1 from auth.users where email=lower($1)", [body.email]); if (dup.rowCount) throw bad("email_exists", "Already registered", 422);
      const u = (await pool.query("insert into auth.users (email,password,email_confirmed_at) values (lower($1),$2,now()) returning id", [body.email, body.password ? hash(body.password) : null])).rows[0]; return json(res, 200, await user(u.id));
    }
    if (p === "/admin/users") { const all = (await pool.query("select id from auth.users order by created_at")).rows; return json(res, 200, { users: await Promise.all(all.map((x) => user(x.id))), aud: "authenticated" }); }
    if (uid && m === "DELETE") { await pool.query("delete from auth.users where id=$1", [uid[1]]); return json(res, 200, {}); }
    if (uid && m === "PUT") {
      if (body.password) await pool.query("update auth.users set password=$2 where id=$1", [uid[1], hash(body.password)]);
      if (body.ban_duration) await pool.query("update auth.users set banned_until=$2 where id=$1", [uid[1], body.ban_duration === "none" ? null : new Date(Date.now() + 100 * 365 * 864e5)]);
    }
    if (uid) return json(res, 200, await user(uid[1]));
  }
  if (who.role !== "authenticated") throw bad("no_authorization", "This endpoint requires a session", 401);
  const uid = who.claims.sub as string, f = p.match(/^\/factors\/([\w-]+)(\/challenge|\/verify)?$/);
  if (p === "/logout") return void res.writeHead(204).end();
  if (p === "/user" && m === "GET") return json(res, 200, await user(uid));
  if (p === "/user" && m === "PUT") { if (body.password) { if (body.password.length < 12) throw bad("weak_password", "Password should be at least 12 characters", 422); await pool.query("update auth.users set password=$2 where id=$1", [uid, hash(body.password)]); } return json(res, 200, await user(uid)); }
  if (p === "/factors" && m === "POST") {
    const secret = new OTPAuth.Secret({ size: 20 }).base32, uri = new OTPAuth.TOTP({ issuer: body.issuer ?? "Admin", label: String(who.claims.email), secret }).toString();
    const r = (await pool.query("insert into auth.mfa_factors (user_id,friendly_name,secret) values ($1,$2,$3) returning id", [uid, body.friendly_name ?? null, secret])).rows[0];
    return json(res, 200, { id: r.id, type: "totp", friendly_name: body.friendly_name, totp: { qr_code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#e4f0f3"/><text x="100" y="95" font-family="sans-serif" font-size="13" text-anchor="middle">Development only</text><text x="100" y="115" font-family="sans-serif" font-size="13" text-anchor="middle">Use the key below</text></svg>`, secret, uri } });
  }
  if (f && m === "DELETE") { await pool.query("delete from auth.mfa_factors where id=$1 and user_id=$2", [f[1], uid]); return json(res, 200, { id: f[1] }); }
  if (f?.[2] === "/challenge") { const c = randomUUID() as string; challenges.set(c, f[1]); return json(res, 200, { id: c, type: "totp", expires_at: Math.floor(Date.now() / 1000) + 300 }); }
  if (f?.[2] === "/verify") {
    const fac = (await pool.query("select * from auth.mfa_factors where id=$1 and user_id=$2", [f[1], uid])).rows[0];
    if (!fac || challenges.get(body.challenge_id) !== f[1] || new OTPAuth.TOTP({ secret: fac.secret }).validate({ token: body.code, window: 1 }) === null) throw bad("mfa_verification_failed", "Invalid TOTP code entered", 422);
    challenges.delete(body.challenge_id); await pool.query("update auth.mfa_factors set status='verified' where id=$1", [f[1]]);
    return json(res, 200, await session(uid, "aal2", [...who.claims.amr, { method: "totp", timestamp: Math.floor(Date.now() / 1000) }], who.claims.session_id));
  }
  throw bad("not_found", `Not supported by the development gateway: ${m} ${p}`, 404);
}

/* ── files ── */
const MIME: Any = { webp: "image/webp", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", pdf: "application/pdf", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
const disk = (key: string) => { const f = path.join(FILES, path.normalize(decodeURIComponent(key))); if (!f.startsWith(FILES + path.sep)) throw new HttpError(400, { message: "Invalid path" }); return f; };
async function save(key: string, data: Buffer, type: string) {
  const b = (await pool.query("select * from storage.buckets where id=$1", [key.split("/")[0]])).rows[0];
  if (!b) throw new HttpError(404, { message: "Bucket not found" });
  if (data.length > b.file_size_limit) throw new HttpError(413, { statusCode: "413", message: "The object exceeded the maximum allowed size" });
  if (!b.allowed_mime_types.includes(type.split(";")[0])) throw new HttpError(415, { statusCode: "415", message: `mime type ${type} is not supported` });
  await mkdir(path.dirname(disk(key)), { recursive: true }); await writeFile(disk(key), data);
}
async function send(res: ServerResponse, key: string, download?: string | null) {
  if (!existsSync(disk(key))) throw new HttpError(404, { statusCode: "404", message: "Object not found" });
  res.writeHead(200, { "Content-Type": MIME[key.split(".").pop()!] ?? "application/octet-stream", "Cache-Control": "public, max-age=3600", ...(download != null && { "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(download || path.basename(key))}` }) }).end(await readFile(disk(key)));
}
async function storage(req: IncomingMessage, res: ServerResponse, url: URL) {
  const p = url.pathname.replace("/storage/v1/object/", ""), m = req.method!, token = url.searchParams.get("token");
  const upload = async (key: string) => {
    let data = await readBody(req), type = String(req.headers["content-type"] ?? "");
    if (type.startsWith("multipart/")) { const f = [...(await new Response(new Uint8Array(data), { headers: { "content-type": type } }).formData()).values()].find((v) => typeof v !== "string") as File; data = Buffer.from(await f.arrayBuffer()); type = f.type; }
    await save(key, data, type); json(res, 200, { Id: randomUUID(), Key: key });
  };
  if (p.startsWith("public/") && m === "GET") { const key = p.slice(7); if (!key.startsWith("media/")) throw new HttpError(400, { message: "Bucket is not public" }); return send(res, key); }
  if (p.startsWith("upload/sign/") && m === "PUT") { const key = p.slice(12); if (verify(token ?? "")?.up !== decodeURIComponent(key)) throw new HttpError(400, { message: "Invalid signature" }); return upload(key); }
  if (p.startsWith("sign/") && m === "GET") { const key = p.slice(5); if (verify(token ?? "")?.get !== decodeURIComponent(key)) throw new HttpError(400, { message: "Invalid signature" }); return send(res, key, url.searchParams.get("download")); }
  if (identity(req).role !== "service_role") throw new HttpError(403, { statusCode: "403", message: "new row violates row-level security policy" });
  if (p.startsWith("upload/sign/")) { const key = p.slice(12); return json(res, 200, { url: `/object/upload/sign/${key}?token=${sign({ up: decodeURIComponent(key) }, 7200)}` }); }
  if (p.startsWith("sign/")) {
    const key = decodeURIComponent(p.slice(5)), b = JSON.parse((await readBody(req)).toString());
    if (b.paths) return json(res, 200, b.paths.map((x: string) => ({ path: x, error: null, signedURL: `/object/sign/${key}/${x}?token=${sign({ get: `${key}/${x}` }, b.expiresIn)}` })));
    return json(res, 200, { signedURL: `/object/sign/${key}?token=${sign({ get: key }, b.expiresIn)}` });
  }
  if (m === "DELETE") { const b = JSON.parse((await readBody(req)).toString()); for (const x of b.prefixes) await rm(disk(`${p}/${x}`), { force: true }); return json(res, 200, b.prefixes.map((name: string) => ({ name }))); }
  if (m === "POST" || m === "PUT") return upload(p);
  return send(res, p.replace(/^authenticated\//, ""));
}

function json(res: ServerResponse, status: number, body: unknown) { res.writeHead(status, { "Content-Type": "application/json" }).end(body === undefined ? undefined : JSON.stringify(body)); }
const pgStatus = (code: string, role: string) => (code === "42501" ? (role === "anon" ? 401 : 403) : ["23505", "23503"].includes(code) ? 409 : 400);
createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*"); res.setHeader("Access-Control-Allow-Headers", "*, authorization, apikey, content-type, x-upsert, x-client-info"); res.setHeader("Access-Control-Allow-Methods", "*, PUT, PATCH, DELETE");
  if (req.method === "OPTIONS") return void res.writeHead(204).end();
  const url = new URL(req.url!, "http://x");
  try {
    if (url.pathname.startsWith("/rest/v1/")) return await rest(req, res, url);
    if (url.pathname.startsWith("/auth/v1/")) return await auth(req, res, url);
    if (url.pathname.startsWith("/storage/v1/object/")) return await storage(req, res, url);
    if (url.pathname === "/emails" && req.method === "POST") { const b = JSON.parse((await readBody(req)).toString()); if (failMail) return json(res, 500, { message: "Simulated outage" }); const mail = { id: randomUUID(), ...b, at: new Date().toISOString() }; mails.push(mail); return json(res, 200, { id: mail.id }); }
    if (url.pathname === "/_dev/mail") { if (req.method === "DELETE") mails.length = 0; return json(res, 200, mails); }
    if (url.pathname === "/_dev/mail-outage") { failMail = url.searchParams.get("on") === "1"; return json(res, 200, { failMail }); }
    if (url.pathname === "/_dev/health") return json(res, 200, { ok: true });
    json(res, 404, { message: "Not found" });
  } catch (e) {
    if (e instanceof HttpError) return json(res, e.status, e.body);
    const x = e as { code?: string; message: string; detail?: string; hint?: string };
    if (!x.code) console.error(req.method, req.url, e);
    json(res, x.code ? pgStatus(x.code, "authenticated") : 500, { code: x.code ?? "XX000", message: x.message, details: x.detail ?? null, hint: x.hint ?? null });
  }
}).listen(PORT, "127.0.0.1", () => console.log(`Development gateway on http://127.0.0.1:${PORT}`));
