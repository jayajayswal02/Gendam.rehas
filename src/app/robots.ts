import type { MetadataRoute } from "next";
import { LIVE_SITE_URL } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const configuredUrl =
    process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || LIVE_SITE_URL;
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin/"],
    },
    ...(configuredUrl ? { sitemap: `${configuredUrl.replace(/\/+$/, "")}/sitemap.xml` } : {}),
  };
}
