import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { IS_PRODUCTION, SESSION_COOKIE, SUPABASE_KEY, SUPABASE_URL } from "@/lib/env";
import { gonePage } from "@/lib/gone";
import { resolvePath } from "@/lib/redirects";
import { routingTable, siteForRequest } from "@/lib/site-host";

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    // Keep the staff session fresh. Authorisation itself happens in the page and in the database.
    let res = NextResponse.next({ request: req });
    const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
      cookieOptions: SESSION_COOKIE,
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        },
      },
    });
    if (req.cookies.getAll().some((c) => c.name.startsWith("sb-"))) await supabase.auth.getUser();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }

  const table = await routingTable();
  const site = siteForRequest(req.headers.get("host") ?? "", table.domains, (n) => req.cookies.get(n)?.value);
  if (!site) return new NextResponse("Unknown website", { status: 404 });

  if (pathname === "/robots.txt" || pathname === "/sitemap.xml") return NextResponse.rewrite(new URL(`/s/${site}${pathname}`, req.url));

  const r = resolvePath(pathname, site, table.rules);
  if (r.kind === "gone") return new NextResponse(gonePage(site), { status: 410, headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex" } });
  if (r.kind === "redirect") {
    // Stay on the host the visitor used, whatever sits in front of the app.
    const proto = req.headers.get("x-forwarded-proto")?.split(",")[0] ?? req.nextUrl.protocol.replace(":", "");
    const url = new URL(r.to, `${proto}://${req.headers.get("host")}`);
    if (search && !url.search) url.search = search;
    return NextResponse.redirect(url, r.status);
  }
  const res = NextResponse.rewrite(new URL(`/s/${site}${pathname}${search}`, req.url));
  if (!IS_PRODUCTION) res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = { matcher: ["/((?!api/|_next/|brand/|favicon.ico|icon|apple-icon).*)"] };
