import { NextResponse } from "next/server";
import { LIVE_SITE_URL } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export async function GET() {
  const files = [
    "pages.xml",
    "blogs.xml",
    "services.xml",
    "countries.xml",
    "states.xml",
    "cities.xml",
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${files.map((file) => `  <sitemap><loc>${LIVE_SITE_URL}/sitemaps/${file}</loc></sitemap>`).join("\n")}
</sitemapindex>`;
  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
