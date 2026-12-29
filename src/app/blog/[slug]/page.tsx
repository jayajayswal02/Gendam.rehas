import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { BlogDetailView } from "@/components/BlogDetailView";
import { getPublishedBlogBySlug, getPublishedBlogs } from "@/lib/blog";
import { normalizeGoogleDriveImageUrl } from "@/lib/image-url";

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
    alternates: article.canonicalUrl ? { canonical: article.canonicalUrl } : undefined,
    robots: article.noIndex ? { index: false, follow: false } : undefined,
  };
  if (article.ogTitle || article.ogDescription || article.ogImage) {
    metadata.openGraph = {
      title: article.ogTitle || article.seoTitle || article.title,
      description: article.ogDescription || article.seoDescription || article.excerpt,
      images: article.ogImage
        ? [normalizeGoogleDriveImageUrl(article.ogImage)]
        : article.featuredImage
          ? [normalizeGoogleDriveImageUrl(article.featuredImage)]
          : undefined,
      type: "article",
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
