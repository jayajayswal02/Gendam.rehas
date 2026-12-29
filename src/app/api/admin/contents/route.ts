import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { createGeneratedFeaturedImage } from "@/lib/admin/generated-featured-image";
import { contentSchema } from "@/lib/admin/validators";

function computeWordStats(html: string): { wordCount: number; readingTime: number } {
  const plain = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;|&#\d+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  const wordCount = plain ? plain.split(" ").length : 0;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));
  return { wordCount, readingTime };
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const sp = req.nextUrl.searchParams;
  const lang = sp.get("lang") || "ALL";
  const status = sp.get("status") || "ALL";
  const type = sp.get("type") || "ALL";
  const search = (sp.get("search") || "").trim().toLowerCase();

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (lang !== "ALL") {
    conditions.push(`c.lang = $${params.length + 1}`);
    params.push(lang);
  }
  if (status !== "ALL") {
    conditions.push(`c.status = $${params.length + 1}`);
    params.push(status);
  }
  if (type !== "ALL") {
    conditions.push(`c.content_type = $${params.length + 1}`);
    params.push(type);
  }
  if (search) {
    conditions.push(
      `(lower(c.title) LIKE $${params.length + 1} OR lower(c.excerpt) LIKE $${params.length + 2} OR lower(c.slug) LIKE $${params.length + 3} OR lower(c.tags) LIKE $${params.length + 4})`
    );
    params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const db = await getDb();

  const items = (await db.query(`SELECT c.id, c.title, c.slug, c.lang, c.content_type, c.category_id,
              cat.name_en AS category_name_en, cat.name_hi AS category_name_hi,
              c.excerpt, c.body_html, c.featured_image, c.featured_image_alt, c.status, c.featured,
              c.views, c.tags, COALESCE(NULLIF(c.author_name, ''), u.name) AS author_name,
              c.seo_title, c.seo_description, c.seo_keywords, c.canonical_url,
              c.og_title, c.og_description, c.og_image, c.no_index,
              c.visibility, c.scheduled_at, c.word_count, c.reading_time,
              c.published_at, c.created_at, c.updated_at
       FROM contents c
       LEFT JOIN categories cat ON cat.id = c.category_id
       LEFT JOIN users u ON u.id = c.author_id
       ${where}
       ORDER BY c.updated_at DESC`, params)).rows;

  return NextResponse.json({ contents: items });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = contentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please review the highlighted fields and try again.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const db = await getDb();
    let finalSlug = parsed.data.slug;
    const dup = (await db.query("SELECT id FROM contents WHERE slug = $1 AND lang = $2", [finalSlug, parsed.data.lang])).rows[0];
    if (dup) {
      if (parsed.data.status === "DRAFT") {
        finalSlug = `${finalSlug}-${Date.now().toString(36).slice(-4)}`;
      } else {
        return NextResponse.json(
          {
            error: `A ${parsed.data.lang.toUpperCase()} entry with slug "${finalSlug}" already exists.`,
          },
          { status: 409 }
        );
      }
    }

    const now = new Date().toISOString();
    const stats = computeWordStats(parsed.data.bodyHtml || "");
    const wordCount = parsed.data.wordCount ?? stats.wordCount;
    const readingTime = parsed.data.readingTime ?? stats.readingTime;

    const publishedAt =
      parsed.data.publishedAt ||
      (parsed.data.status === "PUBLISHED" ? now : null);
    const scheduledAt =
      parsed.data.status === "SCHEDULED" ? parsed.data.scheduledAt || now : null;

    let featuredImage = parsed.data.featuredImage || "";
    let featuredImageAlt = parsed.data.featuredImageAlt || "";
    if (!featuredImage) {
      try {
        const generated = await createGeneratedFeaturedImage({
          title: parsed.data.title,
          excerpt: parsed.data.excerpt,
          lang: parsed.data.lang,
          uploadedBy: auth.user.id,
        });
        featuredImage = generated.url;
        featuredImageAlt = generated.alt;
      } catch (error) {
        console.error("Generated featured image failed; saving article without one:", error);
      }
    }

    const result = (await db.query(`INSERT INTO contents (
          title, slug, lang, content_type, category_id, excerpt, body_html,
          featured_image, featured_image_alt, status, featured, tags, author_name,
          seo_title, seo_description, seo_keywords, canonical_url,
          og_title, og_description, og_image, no_index,
          visibility, scheduled_at, word_count, reading_time,
          author_id, published_at, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29) RETURNING *`, [parsed.data.title, finalSlug, parsed.data.lang, parsed.data.contentType, parsed.data.categoryId ?? null, parsed.data.excerpt, parsed.data.bodyHtml, featuredImage, featuredImageAlt, parsed.data.status, parsed.data.featured, parsed.data.tags || "", parsed.data.authorName || auth.user.name, parsed.data.seoTitle || parsed.data.title, parsed.data.seoDescription || parsed.data.excerpt, parsed.data.seoKeywords || "", parsed.data.canonicalUrl || "", parsed.data.ogTitle || "", parsed.data.ogDescription || "", parsed.data.ogImage || featuredImage, parsed.data.noIndex, parsed.data.visibility || "PUBLIC", scheduledAt, wordCount, readingTime, auth.user.id, publishedAt, now, now])).rows[0];

    await logAdminActivity(
      auth.user.id,
      auth.user.name,
      parsed.data.status === "PUBLISHED"
        ? "PUBLISHED"
        : parsed.data.status === "SCHEDULED"
          ? "SCHEDULED"
          : "CREATED_DRAFT",
      `Blog (${parsed.data.lang.toUpperCase()})`,
      parsed.data.title
    );

    const created = (await db.query("SELECT * FROM contents WHERE id = $1", [Number(result.id)])).rows[0];

    return NextResponse.json({ content: created }, { status: 201 });
  } catch (error) {
    console.error("Failed to save blog content:", error);
    return NextResponse.json({ error: "Failed to save blog content." }, { status: 500 });
  }
}
