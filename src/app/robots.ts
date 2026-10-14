import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/paths";
import { isTestSite } from "@/lib/site-env";

export default function robots(): MetadataRoute.Robots {
  if (isTestSite) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/admin"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
