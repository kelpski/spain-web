/** Self-contained so a removed page answers with a real 410 without rendering the app. */
export function gonePage(site: string) {
  const spain = site === "spain";
  const name = spain ? "Buy Property in Spain" : "Buy Property in Italy";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>This page has been removed | ${name}</title>
<style>body{margin:0;font:18px/1.6 "Hanken Grotesk",system-ui,sans-serif;color:#1F223E;background:#fff}header{border-bottom:1px solid #dddddd;padding:24px}main{max-width:640px;margin:0 auto;padding:96px 24px}h1{font-size:clamp(36px,6vw,56px);line-height:1.08;letter-spacing:-.03em;margin:0 0 20px}p{color:#555454;margin:0 0 32px}a{color:#1F223E}a.b{display:inline-block;background:#A71C22;color:#fff;text-decoration:none;font-weight:600;font-size:16px;padding:14px 24px;border-radius:99px;margin:0 16px 12px 0}header a{color:#1F223E;text-decoration:none;font-weight:700}</style></head>
<body><header><a href="/en/">${name}</a></header><main><h1>This page has been removed.</h1><p>${spain ? "We now focus on homes in Spain, starting with Mallorca. The property you were looking for is no longer listed here." : "The page you were looking for no longer exists."}</p>${spain ? '<a class="b" href="/en/properties/">See current homes</a>' : ""}<a href="/en/">Go to the homepage</a></main></body></html>`;
}
