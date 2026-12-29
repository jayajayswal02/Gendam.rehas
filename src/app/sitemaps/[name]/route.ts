import { NextRequest, NextResponse } from "next/server";
import { getPublishedBlogs } from "@/lib/blog";
import {
  getCountries,
  getStatesForCountry,
  getCitiesForState,
  locationPath,
  slugifyLocation,
} from "@/lib/location-seo";
import { LIVE_SITE_URL } from "@/lib/site-url";

export const dynamic = "force-dynamic";

const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const urlXml = (url: string, lastModified?: string) =>
  `  <url><loc>${escapeXml(url)}</loc>${lastModified ? `<lastmod>${escapeXml(lastModified)}</lastmod>` : ""}</url>`;

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ name: string }> },
) {
  const { name } = await context.params;
  const base = LIVE_SITE_URL.replace(/\/+$/, "");
  const now = new Date().toISOString();
  let urls: { url: string; lastModified?: string }[] = [];

  if (name === "pages.xml") {
    urls = [
      "/",
      "/en",
      "/hi",
      "/types",
      "/blog",
      "/locations",
      "/what-is-gendam",
      "/how-it-works",
      "/claims",
      "/comparison",
      "/psychology",
      "/testimonials",
      "/faq",
      "/contact",
      "/privacy-policy",
      "/terms",
      "/disclaimer",
    ].map((path) => ({ url: `${base}${path}`, lastModified: now }));
  } else if (name === "blogs.xml") {
    const blogs = await getPublishedBlogs();
    urls = blogs
      .filter((article) => !article.noIndex)
      .map((article) => ({
        url: `${base}/blog/${article.slug}`,
        lastModified: article.updatedAt || article.publishedAt || now,
      }));
  } else if (name === "services.xml") {
    urls = [
      "/what-is-gendam",
      "/how-it-works",
      "/types",
      "/claims",
      "/comparison",
      "/psychology",
      "/contact",
    ].map((path) => ({ url: `${base}${path}`, lastModified: now }));
  } else if (name === "countries.xml") {
    urls = getCountries().map((country) => ({
      url: `${base}/locations/${slugifyLocation(country)}`,
      lastModified: now,
    }));
  } else if (name === "states.xml") {
    urls = getCountries().flatMap((country) =>
      getStatesForCountry(country).map((state) => ({
        url: `${base}/locations/${slugifyLocation(country)}/${slugifyLocation(state)}`,
        lastModified: now,
      })),
    );
  } else if (name === "cities.xml") {
    urls = getCountries().flatMap((country) =>
      getStatesForCountry(country).flatMap((state) =>
        getCitiesForState(country, state).map((item) => ({
          url: `${base}${locationPath(item)}`,
          lastModified: now,
        })),
      ),
    );
  } else {
    return NextResponse.json({ error: "Unknown sitemap." }, { status: 404 });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((item) => urlXml(item.url, item.lastModified)).join("\n")}
</urlset>`;
  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
