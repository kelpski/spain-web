import type { NextConfig } from "next";

const supabase = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || "http://127.0.0.1:54321");
const mapStyle = process.env.NEXT_PUBLIC_MAP_STYLE_URL ? new URL(process.env.NEXT_PUBLIC_MAP_STYLE_URL).origin : "";
const plausible = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ? new URL(process.env.NEXT_PUBLIC_PLAUSIBLE_SRC || "https://plausible.io").origin : "";
const local = ["127.0.0.1", "localhost"].includes(supabase.hostname);
const dev = process.env.NODE_ENV === "development";

// Pages are cached at the edge, so scripts are limited by origin rather than by a per-request nonce.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${dev ? "'unsafe-eval'" : ""} https://challenges.cloudflare.com ${plausible}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabase.origin} ${mapStyle}`,
  "font-src 'self'",
  `connect-src 'self' ${supabase.origin} ${mapStyle} ${plausible} ${dev ? "ws:" : ""}`,
  "worker-src 'self' blob:",
  "frame-src https://challenges.cloudflare.com https://www.youtube-nocookie.com https://player.vimeo.com",
  "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
  ...(local ? [] : ["upgrade-insecure-requests"]),
].map((s) => s.replace(/\s+/g, " ").trim()).join("; ");

const config: NextConfig = {
  serverExternalPackages: ["exceljs"], // its archive reader mentions an optional cloud library that is not installed
  poweredByHeader: false,
  trailingSlash: true,
  skipTrailingSlashRedirect: true, // proxy.ts adds the slash together with any other redirect, in one hop
  allowedDevOrigins: ["italy.localhost"],
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75],
    deviceSizes: [420, 640, 828, 1080, 1440, 1920, 2560],
    minimumCacheTTL: 2678400,
    remotePatterns: [{ protocol: supabase.protocol.replace(":", "") as "http" | "https", hostname: supabase.hostname, port: supabase.port, pathname: "/storage/v1/object/public/media/**" }],
    dangerouslyAllowLocalIP: local,
  },
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: csp },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ...(local ? [] : [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]),
      ],
    }];
  },
};
export default config;
