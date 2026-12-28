import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL;
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin/"],
    },
    ...(configuredUrl ? { sitemap: `${configuredUrl.replace(/\/+$/, "")}/sitemap.xml` } : {}),
  };
}
