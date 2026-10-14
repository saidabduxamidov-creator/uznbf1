import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Native / WASM packages loaded at runtime rather than bundled.
  serverExternalPackages: ["@electric-sql/pglite", "pg", "sharp"],
  // SQL migrations are read from disk at runtime; ship them with the server bundle.
  outputFileTracingIncludes: { "/**": ["./drizzle/**/*"] },
  experimental: {
    // Admin uploads (images are resized in the browser first; PDFs up to ~12 MB).
    serverActions: { bodySizeLimit: "14mb" },
  },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // The Vercel test copy (SITE_ENV=test) must never appear in search results.
      ...(process.env.SITE_ENV === "test" ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }] : []),
    ];
  },
};

export default nextConfig;
