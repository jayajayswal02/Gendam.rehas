import type { MetadataRoute } from "next";
import { GENDAM_TYPES } from "@/lib/gendam-data";
import { getPublishedBlogs } from "@/lib/blog";
import { LIVE_SITE_URL } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const configuredUrl =
    process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || LIVE_SITE_URL;
  const baseUrl = configuredUrl.replace(/\/+$/, "");
  const now = new Date();
  const publishedBlogs = await getPublishedBlogs();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/en`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${baseUrl}/hi`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${baseUrl}/types`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/privacy-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/disclaimer`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const typeRoutes: MetadataRoute.Sitemap = GENDAM_TYPES.map((type) => ({
    url: `${baseUrl}/types/${type.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));
  const blogRoutes: MetadataRoute.Sitemap = publishedBlogs
    .filter((article) => !article.noIndex)
    .map((article) => ({
      url: `${baseUrl}/blog/${article.slug}`,
      lastModified: article.updatedAt ? new Date(article.updatedAt) : now,
      changeFrequency: "monthly",
      priority: 0.75,
    }));

  return [...staticRoutes, ...typeRoutes, ...blogRoutes];
}
