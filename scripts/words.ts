/** Lists the interface texts that the code asks for. The unit tests use it too: a text without a translation fails them. */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
const files = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(d, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []));
const CALL = /(?<![\w.])(?:_|c\._|say\(lang\))(?:\.n)?\(\s*("(?:[^"\\]|\\.)*")/g;
/** Text → whether the browser needs it. */
export function textsInCode(root = "src") {
  const found = new Map<string, boolean>();
  for (const f of files(root)) {
    if (f.includes(`${path.sep}admin${path.sep}`) || f.includes(`${path.sep}spain${path.sep}`)) continue;
    const s = readFileSync(f, "utf8"), client = s.startsWith('"use client"') || f.endsWith("search.ts");
    // Answers of the forms: checks in the browser, and refusals of the server.
    if (/lib.(submission|enquiry)\.ts$/.test(f)) for (const m of s.matchAll(/, "([A-Z][^"]{8,})"\)|message: "([^"]+)"/g)) found.set(m[1] ?? m[2], true);
    if (f.includes("api") || f.endsWith("form-guard.ts")) for (const m of s.matchAll(/no\(\d+, "([^"]+)"|(?:UNREADABLE|NOT_HUMAN) = "([^"]+)"/g)) if (!/^Unknown/.test(m[1] ?? "")) found.set(m[1] ?? m[2], true);
    for (const m of s.matchAll(CALL)) { const t = JSON.parse(m[1]) as string; found.set(t, found.get(t) || client); }
  }
  return found;
}
