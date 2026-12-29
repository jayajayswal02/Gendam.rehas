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

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const db = await getDb();
  const content = (await db.query(`SELECT c.*, COALESCE(NULLIF(c.author_name, ''), u.name) AS resolved_author
       FROM contents c
       LEFT JOIN users u ON u.id = c.author_id
       WHERE c.id = $1`, [Number(id)])).rows[0];
  if (!content) {
    return NextResponse.json({ error: "Content not found." }, { status: 404 });
  }
  return NextResponse.json({ content });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const contentId = Number(id);
  const db = await getDb();
  const existing = (await db.query("SELECT * FROM contents WHERE id = $1", [contentId])).rows[0];
  if (!existing) {
    return NextResponse.json({ error: "Content not found." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = contentSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid content fields.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    let nextSlug = parsed.data.slug ?? String(existing.slug);
    const nextLang = parsed.data.lang ?? String(existing.lang);
    const nextStatus = parsed.data.status ?? String(existing.status);
    const dup = (await db.query("SELECT id FROM contents WHERE slug = $1 AND lang = $2 AND id != $3", [nextSlug, nextLang, contentId])).rows[0];
    if (dup && body?.silent && nextStatus === "DRAFT") {
      nextSlug = `${nextSlug}-${Date.now().toString(36).slice(-4)}`;
    } else if (dup) {
      return NextResponse.json(
        { error: `Another ${nextLang.toUpperCase()} entry already uses slug "${nextSlug}".` },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const nextBody = parsed.data.bodyHtml ?? String(existing.body_html || "");
    const stats = computeWordStats(nextBody);

    const publishedAt =
      parsed.data.publishedAt !== undefined
        ? parsed.data.publishedAt
        : nextStatus === "PUBLISHED"
          ? (existing.published_at as string | null) || now
          : (existing.published_at as string | null);

    const scheduledAt =
      parsed.data.scheduledAt !== undefined
        ? parsed.data.scheduledAt
        : (existing.scheduled_at as string | null);

    let nextFeaturedImage = parsed.data.featuredImage ?? existing.featured_image ?? "";
    let nextFeaturedImageAlt = parsed.data.featuredImageAlt ?? existing.featured_image_alt ?? "";
    if (!nextFeaturedImage) {
      try {
        const generated = await createGeneratedFeaturedImage({
          title: String(parsed.data.title ?? existing.title),
          excerpt: String(parsed.data.excerpt ?? existing.excerpt ?? ""),
          lang: nextLang === "hi" ? "hi" : "en",
          uploadedBy: auth.user.id,
        });
        nextFeaturedImage = generated.url;
        nextFeaturedImageAlt = generated.alt;
      } catch (error) {
        console.error("Generated featured image failed; updating article without one:", error);
      }
    }

    const nextOgImage = parsed.data.ogImage || nextFeaturedImage || String(existing.og_image || "");

    await db.query(`UPDATE contents SET
         title = $1, slug = $2, lang = $3, content_type = $4, category_id = $5,
         excerpt = $6, body_html = $7, featured_image = $8, featured_image_alt = $9, status = $10,
         featured = $11, tags = $12, author_name = $13,
         seo_title = $14, seo_description = $15, seo_keywords = $16, canonical_url = $17,
         og_title = $18, og_description = $19, og_image = $20, no_index = $21,
         visibility = $22, scheduled_at = $23, word_count = $24, reading_time = $25,
         published_at = $26, updated_at = $27
       WHERE id = $28`, [parsed.data.title ?? existing.title, nextSlug, nextLang, parsed.data.contentType ?? existing.content_type, parsed.data.categoryId !== undefined ? parsed.data.categoryId : existing.category_id, parsed.data.excerpt ?? existing.excerpt, nextBody, nextFeaturedImage, nextFeaturedImageAlt, nextStatus, parsed.data.featured !== undefined ? parsed.data.featured : existing.featured, parsed.data.tags ?? existing.tags ?? "", parsed.data.authorName ?? existing.author_name ?? "", parsed.data.seoTitle ?? existing.seo_title, parsed.data.seoDescription ?? existing.seo_description, parsed.data.seoKeywords ?? existing.seo_keywords ?? "", parsed.data.canonicalUrl ?? existing.canonical_url ?? "", parsed.data.ogTitle ?? existing.og_title ?? "", parsed.data.ogDescription ?? existing.og_description ?? "", nextOgImage, parsed.data.noIndex ?? existing.no_index ?? false, parsed.data.visibility ?? existing.visibility ?? "PUBLIC", scheduledAt, parsed.data.wordCount ?? stats.wordCount, parsed.data.readingTime ?? stats.readingTime, publishedAt, now, contentId]);

    if (!body?.silent) {
      await logAdminActivity(
        auth.user.id,
        auth.user.name,
        nextStatus === "PUBLISHED" && existing.status !== "PUBLISHED"
          ? "PUBLISHED"
          : nextStatus === "SCHEDULED"
            ? "SCHEDULED"
            : "UPDATED",
        `Blog (${nextLang.toUpperCase()})`,
        String(parsed.data.title ?? existing.title)
      );
    }

    const updated = (await db.query("SELECT * FROM contents WHERE id = $1", [contentId])).rows[0];
    return NextResponse.json({ content: updated });
  } catch (error) {
    console.error("Failed to update content:", error);
    return NextResponse.json({ error: "Failed to update content." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const contentId = Number(id);
  const db = await getDb();
  const existing = (await db.query("SELECT id, title, lang FROM contents WHERE id = $1", [contentId])).rows[0];
  if (!existing) {
    return NextResponse.json({ error: "Content not found." }, { status: 404 });
  }

  await db.query("DELETE FROM contents WHERE id = $1", [contentId]);
  await logAdminActivity(
    auth.user.id,
    auth.user.name,
    "DELETED",
    `Blog (${String(existing.lang).toUpperCase()})`,
    String(existing.title)
  );
  return NextResponse.json({ success: true });
}
