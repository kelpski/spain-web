/** Self-contained so a removed page answers with a real 410 without rendering the app. */
export function gonePage(site: string) {
  const country = site === "italy" ? "Italy" : "Spain";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>This page has been removed | Buy Property in ${country}</title>
<style>body{margin:0;font:18px/1.6 "Hanken Grotesk",system-ui,sans-serif;color:#1f223e;background:#f4f4f6}header{padding:28px 24px;font-weight:600;line-height:1}header a{color:#1f223e;text-decoration:none}header b{display:block;font-size:34px;letter-spacing:-.02em}main{padding:12vh 24px;max-width:720px;margin:0 auto}h1{font-weight:600;font-size:clamp(36px,6vw,60px);line-height:1;letter-spacing:-.02em;margin:0 0 20px}p{color:#555454;margin:0 0 32px}main a{color:#1f223e}main a.b{display:inline-block;background:#a71c22;color:#fff;text-decoration:none;font-weight:600;font-size:16px;padding:14px 26px;border-radius:99px;margin:0 16px 12px 0}</style></head>
<body><header><a href="/en/">Buy Property in<b>${country}</b></a></header><main><h1>This page has been removed.</h1><p>The home or page you were looking for is no longer listed here.</p><a class="b" href="/en/properties/">See current homes</a><a href="/en/">Go to the homepage</a></main></body></html>`;
}
