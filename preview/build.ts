/**
 * Makes a static copy of both public websites for GitHub Pages: `npm run preview:build`, result in .preview/site,
 * with the Italian website in its italy folder.
 * Needs the local gateway running with seeded data (docs/development.md). The admin panel, sending forms and
 * previewing drafts need a server, so they are not part of it.
 */
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
type Site = "spain" | "italy";
const ROOT = process.env.PREVIEW_BASE ?? "/spain-web", home = process.env.PREVIEW_ORIGIN ?? "https://kelpski.github.io", result = ".preview/site";
async function make(site: Site) {
  const BASE = site === "spain" ? ROOT : `${ROOT}/${site}`, PORT = site === "spain" ? 3100 : 3101, work = `.preview/app-${site}`, out = site === "spain" ? result : join(result, site), origin = `http://localhost:${PORT}`, name = site === "spain" ? "Buy Property in Spain" : "Buy Property in Italy";
  const env = { ...process.env, NEXT_PUBLIC_PREVIEW_BASE: BASE, NEXT_PUBLIC_APP_ENV: "staging", DEFAULT_SITE: site, NEXT_PUBLIC_BASE_URL: home + BASE, NEXT_PUBLIC_BASE_URL_ITALY: `${home}${ROOT}/italy` };
  const edit = (file: string, ...pairs: [string, string][]) => {
    let s = readFileSync(join(work, file), "utf8");
    for (const [a, b] of pairs) { if (!s.includes(a)) throw new Error(`${file} changed; update preview/build.ts: ${a}`); s = s.replaceAll(a, b); }
    writeFileSync(join(work, file), s);
  };
  mkdirSync(work, { recursive: true });
  for (const f of ["src", "public", "content", "package.json", "tsconfig.json", "next.config.ts", ".env.local"]) cpSync(f, join(work, f), { recursive: true });
  execFileSync("cp", ["-al", "node_modules", join(work, "node_modules")]);
  for (const f of ["src/app/admin", "src/app/api"]) rmSync(join(work, f), { recursive: true });
  const P = "src/app/s/[site]/[lang]/properties";
  cpSync("preview/properties-page.tsx", join(work, P, "page.tsx")); cpSync("preview/properties-client.tsx", join(work, P, "properties-client.tsx")); cpSync("preview/search.ts", join(work, "src/lib/preview-search.ts"));
  edit(`${P}/properties-client.tsx`, ['"./search"', '"@/lib/preview-search"']);
  edit("next.config.ts", ["  trailingSlash: true,", `  trailingSlash: true, basePath: "${BASE}",`], ["  images: {", "  images: { unoptimized: true,"]);
  edit("src/proxy.ts", ["new URL(`/s/", `new URL(\`${BASE}/s/`]);
  edit("src/lib/env.ts", ["`${SUPABASE_URL}/storage/v1/object/public/media/${path}`", `\`${BASE}/media/\${path}\``]);
  edit("src/app/s/[site]/[lang]/layout.tsx", ["url: `/brand/", `url: \`${BASE}/brand/`], ["apple: `/brand/", `apple: \`${BASE}/brand/`], ["Test version. Listings and people shown here are sample content, not real offers.", "Design preview. The homes are samples, and forms aren't connected yet."]);
  edit("src/brands/italy/layout.tsx", ["Test version. The homes shown here are samples, not real offers.", "Design preview. The homes are samples, and forms aren't connected yet."]);
  edit("src/brands/italy/place-map.tsx", ["href={`/${lang}/#enquire`}", `href={\`${BASE}/\${lang}/#enquire\`}`]);
  edit("src/components/shared/consent.tsx", ['fetch("/api/consent/", ', "Promise.resolve({ request: "], ["keepalive: true })", "keepalive: true } })"]);
  edit("src/components/shared/enquiry-form.tsx", ['await fetch("/api/enquiries/", {', 'await ((_: object) => Promise.resolve(Response.json({ error: "This is a design preview, so nothing was sent. The form works in the full version." }, { status: 503 })))({']);
  edit("src/components/shared/filters.tsx", ["fetch(`/api/properties/count/${toQuery({ ...draft, page: 1, view: \"grid\" })}`).then((r) => r.json())", "Promise.resolve({ total: find(draft).length })"], ["router.push(base + toQuery(f), { scroll: false })", `window.history.pushState(null, "", "${BASE}" + base + toQuery(f))`],
    ["router.push(`/${lang}/properties/${toQuery({ ...filters, page: 1, sort: e.target.value as Filters[\"sort\"] })}`, { scroll: false })", `window.history.pushState(null, "", \`${BASE}/\${lang}/properties/\${toQuery({ ...filters, page: 1, sort: e.target.value as Filters["sort"] })}\`)`], ['import { track } from "@/lib/track";', 'import { find } from "@/lib/preview-search";\nimport { track } from "@/lib/track";']);
  edit("src/components/shared/back-link.tsx", ["lastSearch = location.pathname + location.search", `lastSearch = location.pathname.replace("${BASE}", "") + location.search`], ["<a href={`/${lang}", `<a href={\`${BASE}/\${lang}`]);
  const next = join(process.cwd(), work, "node_modules/next/dist/bin/next");
  await new Promise<void>((ok, no) => spawn("node", [next, "build"], { cwd: work, env, stdio: ["ignore", "ignore", "inherit"] }).on("exit", (code) => (code ? no(new Error(`${site}: the build failed`)) : ok())));
  const server: ChildProcess = spawn("node", [next, "start", "-p", String(PORT)], { cwd: work, env, stdio: "ignore" });
  try {
    for (let i = 0; i < 60; i++) { if (await fetch(`${origin}${BASE}/en/`).then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 250)); }
    const save = (p: string, body: string | Uint8Array) => { const f = join(out, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, typeof body === "string" ? body.replaceAll(BASE + BASE, BASE).replaceAll('action="/en/', `action="${BASE}/en/`) : body); };
    const todo = [`${BASE}/en/`], seen = new Set(todo), media = new Set<string>(), broken: string[] = [];
    const scan = (html: string) => {
      for (const [, h] of html.matchAll(/href="([^"#?]+)/g)) if (h.startsWith(`${BASE}/en/`) && !seen.has(h)) { seen.add(h); todo.push(h); }
      for (const [m] of html.replaceAll('"])</script><script>self.__next_f.push([1,"', "").matchAll(new RegExp(`${BASE}/media/[\\w/.-]+`, "g"))) media.add(m.slice(`${BASE}/media/`.length));
    };
    while (todo.length) await Promise.all(todo.splice(0, 6).map(async (u) => { const r = await fetch(origin + u), html = await r.text(); if (!r.ok || r.redirected) { broken.push(`${r.status} ${u}`); return; } scan(html); save(`${u.slice(BASE.length)}index.html`, html); }));
    const lost = await (await fetch(`${origin}${BASE}/en/no-such-page/`)).text(); scan(lost); save("404.html", lost);
    for (const m of media) { const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321"}/storage/v1/object/public/media/${m}`); if (r.ok) save(`media/${m}`, new Uint8Array(await r.arrayBuffer())); else broken.push(`${r.status} media ${m}`); }
    cpSync(join(work, ".next/static"), join(out, "_next/static"), { recursive: true }); cpSync("public", out, { recursive: true });
    save("index.html", `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>${name}</title><meta http-equiv="refresh" content="0;url=${BASE}/en/"><a href="${BASE}/en/">Open the website</a>`);
    save(".nojekyll", "");
    if (broken.length || !existsSync(join(out, "en/index.html"))) throw new Error(`Broken links:\n${broken.join("\n")}`);
    console.log(`${name}: ${seen.size} pages, ${media.size} photographs`);
  } finally { server.kill(); }
}
async function main() {
  rmSync(".preview", { recursive: true, force: true });
  await Promise.all([make("spain"), make("italy")]);
  // GitHub Pages only ever shows the 404 page at the top, so that one passes Italian addresses on.
  const f = join(result, "404.html"), page = readFileSync(f, "utf8"), hand = `<script>if(location.pathname.startsWith("${ROOT}/italy"))location.replace("${ROOT}/italy/404.html")</script>`;
  writeFileSync(f, page.replace("<head>", `<head>${hand}`)); if (!readFileSync(f, "utf8").includes(hand)) throw new Error("404 page changed");
}
main().catch((e) => { console.error(e.message); process.exit(1); });
