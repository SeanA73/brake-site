import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const nextConfig: NextConfig = {
  distDir: process.env.BRAKE_BUILD_DIR || ".next",
  turbopack: { root: path.dirname(fileURLToPath(import.meta.url)) },
  poweredByHeader: false,
  experimental: { serverActions: { bodySizeLimit: "25mb" } },
  async redirects() {
    return [
      { source: "/", destination: "/en", permanent: false },
      { source: "/products", destination: "/en/products", permanent: false },
      ...["en", "fr", "ar", "it"].flatMap((lang) => [
        { source: `/${lang}/quote`, destination: `/${lang}/contact`, permanent: true },
        { source: `/${lang}/distributors`, destination: `/${lang}/partner`, permanent: true },
      ]),
    ];
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }
      ]
    }];
  }
};
export default nextConfig;
