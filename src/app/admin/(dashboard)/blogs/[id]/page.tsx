import React from "react";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/admin/db";
import { getAdminSession } from "@/lib/admin/auth";
import { BlogDocumentEditor, type BlogInitialData } from "@/components/admin/BlogDocumentEditor";

export const dynamic = "force-dynamic";

export default async function AdminEditBlogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getAdminSession();
  const db = await getDb();
  const row = (await db.query(`SELECT c.*, COALESCE(NULLIF(c.author_name, ''), u.name) AS resolved_author
       FROM contents c
       LEFT JOIN users u ON u.id = c.author_id
       WHERE c.id = $1`, [Number(id)])).rows[0];

  if (!row) notFound();

  const initial: BlogInitialData = {
    id: Number(row.id),
    title: String(row.title || ""),
    slug: String(row.slug || ""),
    lang: row.lang === "hi" ? "hi" : "en",
    category_id: row.category_id ? Number(row.category_id) : null,
    excerpt: String(row.excerpt || ""),
    body_html: String(row.body_html || ""),
    featured_image: String(row.featured_image || ""),
    featured_image_alt: String(row.featured_image_alt || ""),
    status: String(row.status || "DRAFT") as BlogInitialData["status"],
    tags: String(row.tags || ""),
    author_name: String(row.resolved_author || user?.name || ""),
    seo_title: String(row.seo_title || ""),
    seo_description: String(row.seo_description || ""),
    seo_keywords: String(row.seo_keywords || ""),
    canonical_url: String(row.canonical_url || ""),
    og_title: String(row.og_title || ""),
    og_description: String(row.og_description || ""),
    og_image: String(row.og_image || ""),
    no_index: Boolean(row.no_index),
    visibility: String(row.visibility || "PUBLIC") as BlogInitialData["visibility"],
    published_at: row.published_at ? String(row.published_at) : null,
    scheduled_at: row.scheduled_at ? String(row.scheduled_at) : null,
  };

  return <BlogDocumentEditor initial={initial} defaultAuthor={user?.name || ""} />;
}
