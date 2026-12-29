import { getDb } from "@/lib/admin/db";

export interface PublishedBlog {
  id: number;
  title: string;
  slug: string;
  lang: "en" | "hi";
  contentType: string;
  categoryId: number | null;
  excerpt: string;
  bodyHtml: string;
  featuredImage: string;
  featuredImageAlt: string;
  featured: boolean;
  category: string;
  tags: string[];
  authorName: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  noIndex: boolean;
  visibility: "PUBLIC" | "PRIVATE" | "UNLISTED";
  views: number;
  likeCount: number;
  scheduledAt: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  readingTime: number;
  wordCount: number;
}

const publicArticleQuery = `
  SELECT c.id, c.title, c.slug, c.lang, c.content_type, c.category_id,
         c.excerpt, c.body_html, c.featured_image,
         c.featured_image_alt,
         c.featured, c.tags, c.author_name, c.seo_title, c.seo_description,
         c.seo_keywords, c.canonical_url, c.og_title, c.og_description,
         c.og_image, c.no_index, c.visibility, c.views, c.scheduled_at,
         c.published_at, c.created_at, c.updated_at, c.reading_time,
         c.word_count,
         (SELECT COUNT(*) FROM blog_likes bl WHERE bl.content_id = c.id) AS like_count,
         cat.name_en AS category_en, cat.name_hi AS category_hi
  FROM contents c
  LEFT JOIN categories cat ON cat.id = c.category_id
  WHERE c.content_type = 'ARTICLE'
    AND c.status = 'PUBLISHED'
    AND (c.published_at IS NULL OR c.published_at <= $1)
`;

function mapArticle(row: Record<string, unknown>): PublishedBlog {
  return {
    id: Number(row.id),
    title: String(row.title || ""),
    slug: String(row.slug || ""),
    lang: row.lang === "hi" ? "hi" : "en",
    contentType: String(row.content_type || "ARTICLE"),
    categoryId: row.category_id === null || row.category_id === undefined ? null : Number(row.category_id),
    excerpt: String(row.excerpt || ""),
    bodyHtml: String(row.body_html || ""),
    featuredImage: String(row.featured_image || ""),
    featuredImageAlt: String(row.featured_image_alt || ""),
    featured: Boolean(row.featured),
    category: String(row.lang === "hi" ? row.category_hi || "" : row.category_en || ""),
    tags: String(row.tags || "").split(",").map((tag) => tag.trim()).filter(Boolean),
    authorName: String(row.author_name || ""),
    seoTitle: String(row.seo_title || ""),
    seoDescription: String(row.seo_description || ""),
    seoKeywords: String(row.seo_keywords || ""),
    canonicalUrl: String(row.canonical_url || ""),
    ogTitle: String(row.og_title || ""),
    ogDescription: String(row.og_description || ""),
    ogImage: String(row.og_image || ""),
    noIndex: Boolean(row.no_index),
    visibility: row.visibility === "PRIVATE" || row.visibility === "UNLISTED" ? row.visibility : "PUBLIC",
    views: Number(row.views) || 0,
    likeCount: Number(row.like_count) || 0,
    scheduledAt: row.scheduled_at ? String(row.scheduled_at) : null,
    publishedAt: row.published_at ? String(row.published_at) : null,
    createdAt: String(row.created_at || ""),
    updatedAt: String(row.updated_at || ""),
    readingTime: Math.max(1, Number(row.reading_time) || 1),
    wordCount: Number(row.word_count) || 0,
  };
}

export async function getPublishedBlogs(lang?: "en" | "hi"): Promise<PublishedBlog[]> {
  const db = await getDb();
  const conditions = ["c.visibility = 'PUBLIC'"];
  const params: unknown[] = [new Date().toISOString()];
  if (lang) {
    conditions.push(`c.lang = $${params.length + 1}`);
    params.push(lang);
  }
  const rows = (await db.query(
    `${publicArticleQuery} AND ${conditions.join(" AND ")} ORDER BY c.featured DESC, c.published_at DESC NULLS LAST, c.created_at DESC`,
    params
  )).rows;
  return rows.map((row) => mapArticle(row as Record<string, unknown>));
}

export async function getPublishedBlogBySlug(
  slug: string,
  lang?: "en" | "hi"
): Promise<PublishedBlog | null> {
  const db = await getDb();
  const row = (await db.query(
    `${publicArticleQuery} AND c.visibility IN ('PUBLIC', 'UNLISTED') AND c.slug = $2 ORDER BY CASE WHEN c.lang = $3 THEN 0 ELSE 1 END LIMIT 1`,
    [new Date().toISOString(), slug, lang || "en"]
  )).rows[0];
  return row ? mapArticle(row as Record<string, unknown>) : null;
}
