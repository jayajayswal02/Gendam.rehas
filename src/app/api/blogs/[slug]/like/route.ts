import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/admin/db";
import { isSameOriginWrite } from "@/lib/admin/request-security";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const NO_STORE = { "Cache-Control": "no-store, private" };

async function findContent(
  db: Awaited<ReturnType<typeof getDb>>,
  slug: string,
  lang: "en" | "hi"
): Promise<number | null> {
  const row = (
    await db.query(
      `SELECT id FROM contents
       WHERE slug = $1 AND lang = $2 AND content_type = 'ARTICLE'
         AND status = 'PUBLISHED'
         AND visibility IN ('PUBLIC', 'UNLISTED')
       LIMIT 1`,
      [slug, lang]
    )
  ).rows[0];
  return row ? Number(row.id) : null;
}

async function getCount(
  db: Awaited<ReturnType<typeof getDb>>,
  contentId: number
): Promise<number> {
  const row = (
    await db.query("SELECT COUNT(*)::int AS count FROM blog_likes WHERE content_id = $1", [contentId])
  ).rows[0];
  return Number(row?.count) || 0;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const lang = request.nextUrl.searchParams.get("lang") === "hi" ? "hi" : "en";
  const likerKey = request.nextUrl.searchParams.get("likerKey") || "";
  if (!UUID_PATTERN.test(likerKey)) {
    return NextResponse.json({ error: "Invalid liker key." }, { status: 400, headers: NO_STORE });
  }
  try {
    const db = await getDb();
    const contentId = await findContent(db, slug, lang);
    if (!contentId) {
      return NextResponse.json({ error: "Article not found." }, { status: 404, headers: NO_STORE });
    }
    const likedRow = (
      await db.query(
        "SELECT 1 FROM blog_likes WHERE content_id = $1 AND liker_key = $2",
        [contentId, likerKey]
      )
    ).rows[0];
    return NextResponse.json(
      { liked: Boolean(likedRow), count: await getCount(db, contentId) },
      { headers: NO_STORE }
    );
  } catch (error) {
    console.error("Failed to load blog like status.", error);
    return NextResponse.json({ error: "Like status could not be loaded." }, { status: 500, headers: NO_STORE });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  if (!isSameOriginWrite(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403, headers: NO_STORE });
  }
  const { slug } = await params;
  try {
    const body = await request.json();
    const lang = body?.lang === "hi" ? "hi" : "en";
    const likerKey = typeof body?.likerKey === "string" ? body.likerKey : "";
    if (!UUID_PATTERN.test(likerKey)) {
      return NextResponse.json({ error: "Invalid liker key." }, { status: 400, headers: NO_STORE });
    }
    const db = await getDb();
    const contentId = await findContent(db, slug, lang);
    if (!contentId) {
      return NextResponse.json({ error: "Article not found." }, { status: 404, headers: NO_STORE });
    }
    const toggle = (
      await db.query(
        `WITH existing AS (
           SELECT 1 FROM blog_likes WHERE content_id = $1 AND liker_key = $2
         ),
         deleted AS (
           DELETE FROM blog_likes
           WHERE content_id = $1 AND liker_key = $2
             AND EXISTS (SELECT 1 FROM existing)
           RETURNING 1
         ),
         inserted AS (
           INSERT INTO blog_likes (content_id, liker_key, created_at)
           SELECT $1, $2, $3
           WHERE NOT EXISTS (SELECT 1 FROM existing)
           ON CONFLICT (content_id, liker_key) DO NOTHING
           RETURNING 1
         )
         SELECT EXISTS(SELECT 1 FROM inserted) AS liked`,
        [contentId, likerKey, new Date().toISOString()]
      )
    ).rows[0];
    return NextResponse.json(
      { liked: Boolean(toggle?.liked), count: await getCount(db, contentId) },
      { headers: NO_STORE }
    );
  } catch (error) {
    console.error("Failed to update blog like.", error);
    return NextResponse.json({ error: "Like could not be updated." }, { status: 500, headers: NO_STORE });
  }
}
