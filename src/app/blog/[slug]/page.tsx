import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { BlogDetailView } from "@/components/BlogDetailView";
import { getPublishedBlogBySlug, getPublishedBlogs } from "@/lib/blog";
import { LIVE_SITE_URL } from "@/lib/site-url";

export const dynamic = "force-dynamic";

async function getSelectedLanguage(): Promise<"en" | "hi"> {
  const cookieStore = await cookies();
  return cookieStore.get("gendam-lang")?.value === "hi" ? "hi" : "en";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedBlogBySlug(slug, await getSelectedLanguage());
  if (!article) return { title: "Article Not Found" };

  const metadata: Metadata = {
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt || undefined,
    alternates: {
      canonical: article.canonicalUrl || `${LIVE_SITE_URL}/blog/${slug}`,
    },
    robots: article.noIndex ? { index: false, follow: false } : undefined,
  };
  if (article.ogTitle || article.ogDescription || article.ogImage || article.featuredImage) {
    metadata.openGraph = {
      title: article.ogTitle || article.seoTitle || article.title,
      description: article.ogDescription || article.seoDescription || article.excerpt,
      url: `${LIVE_SITE_URL}/blog/${slug}`,
      images: [`${LIVE_SITE_URL}/og-image.webp`],
      type: "article",
    };
    metadata.twitter = {
      card: "summary_large_image",
      title: article.ogTitle || article.seoTitle || article.title,
      description: article.ogDescription || article.seoDescription || article.excerpt,
      images: [`${LIVE_SITE_URL}/og-image.webp`],
    };
  }
  return metadata;
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lang = await getSelectedLanguage();
  const article = await getPublishedBlogBySlug(slug, lang);
  if (!article) notFound();

  const related = (await getPublishedBlogs(article.lang))
    .filter((item) => item.id !== article.id)
    .slice(0, 3);
  return <BlogDetailView article={article} related={related} />;
}
