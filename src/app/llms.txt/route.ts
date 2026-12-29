import { NextResponse } from "next/server";
import { getPublishedBlogs } from "@/lib/blog";
import { LIVE_SITE_URL } from "@/lib/site-url";

export async function GET() {
  const blogs = await getPublishedBlogs();
  const text = `# Rehas Gendam\n\n> Educational resource for Indonesian Gendam, Javanese cultural heritage, intention, awareness and psychology.\n\n## Official URLs\n- ${LIVE_SITE_URL}\n- ${LIVE_SITE_URL}/blog\n- ${LIVE_SITE_URL}/locations\n- ${LIVE_SITE_URL}/contact\n- ${LIVE_SITE_URL}/llms-full.txt\n\n## Key articles\n${blogs.slice(0, 30).map((item) => `- ${item.title}: ${LIVE_SITE_URL}/blog/${item.slug}`).join("\n")}\n\n## Contact\n- Email: gendam@rehas.in\n- Phone: +91 9517973153\n\n## Policy\nRehas Gendam provides educational cultural and informational content. It does not guarantee supernatural results or claim local offices/practitioners where none exist.\n`;
  return new NextResponse(text, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
