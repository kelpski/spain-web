/** LOCAL ONLY: rebuilds the development database from the migrations. Refuses anything that is not on this machine. */
import { readdirSync, readFileSync, rmSync } from "node:fs";
import { Client } from "pg";
const cs = process.env.DEV_DATABASE_URL ?? "postgres://postgres@localhost:55432/bp", u = new URL(cs), name = u.pathname.slice(1);
if (!["localhost", "127.0.0.1"].includes(u.hostname) || !/^bp/.test(name)) throw new Error("dev-reset only works on a local database whose name starts with bp");
export async function reset() {
  u.pathname = "/postgres";
  const admin = new Client({ connectionString: u.href }); await admin.connect();
  await admin.query(`drop database if exists "${name}" with (force)`); await admin.query(`create database "${name}"`); await admin.end();
  const c = new Client({ connectionString: cs }); await c.connect();
  await c.query(readFileSync("tests/support/bootstrap.sql", "utf8"));
  for (const f of readdirSync("supabase/migrations").sort()) await c.query(readFileSync(`supabase/migrations/${f}`, "utf8"));
  await c.end();
}
if (process.argv[1]?.endsWith("dev-reset.ts")) reset().then(() => { // Files and Next.js copies of the old data go too: the new records have new ids.
  for (const d of [".dev-storage", ".next/cache/fetch-cache", ".next/dev/cache/fetch-cache"]) rmSync(d, { recursive: true, force: true }); console.log(`Database ${name} rebuilt`); });
