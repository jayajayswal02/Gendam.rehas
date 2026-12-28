import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb } from "@/lib/admin/db";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const range = req.nextUrl.searchParams.get("range") || "daily";
  const db = await getDb();

  let series: { label: string; visitors: number; en: number; hi: number }[] = [];

  if (range === "weekly") {
    const since = new Date(Date.now() - 84 * 86400000).toISOString();
    const rows = (await db.query(    `SELECT to_char(viewed_at::timestamp, 'IYYY-"W"IW') AS bucket,
                COUNT(*) AS total,
                SUM(CASE WHEN lang = 'en' THEN 1 ELSE 0 END) AS en_views,
                SUM(CASE WHEN lang = 'hi' THEN 1 ELSE 0 END) AS hi_views
         FROM page_views WHERE viewed_at >= $1
         GROUP BY bucket ORDER BY bucket ASC`, [since])).rows;
    series = rows.map((r) => ({
      label: String(r.bucket).slice(5),
      visitors: Number(r.total || 0),
      en: Number(r.en_views || 0),
      hi: Number(r.hi_views || 0),
    }));
  } else if (range === "monthly") {
    const rows = (await db.query(`SELECT substr(viewed_at, 1, 7) AS bucket,
                COUNT(*) AS total,
                SUM(CASE WHEN lang = 'en' THEN 1 ELSE 0 END) AS en_views,
                SUM(CASE WHEN lang = 'hi' THEN 1 ELSE 0 END) AS hi_views
         FROM page_views
         GROUP BY bucket ORDER BY bucket ASC`, [])).rows;
    series = rows.map((r) => ({
      label: String(r.bucket),
      visitors: Number(r.total || 0),
      en: Number(r.en_views || 0),
      hi: Number(r.hi_views || 0),
    }));
  } else {
    const since = new Date(Date.now() - 30 * 86400000).toISOString();
    const rows = (await db.query(`SELECT substr(viewed_at, 1, 10) AS bucket,
                COUNT(*) AS total,
                SUM(CASE WHEN lang = 'en' THEN 1 ELSE 0 END) AS en_views,
                SUM(CASE WHEN lang = 'hi' THEN 1 ELSE 0 END) AS hi_views
         FROM page_views WHERE viewed_at >= $1
         GROUP BY bucket ORDER BY bucket ASC`, [since])).rows;
    series = rows.map((r) => ({
      label: String(r.bucket).slice(5),
      visitors: Number(r.total || 0),
      en: Number(r.en_views || 0),
      hi: Number(r.hi_views || 0),
    }));
  }

  const topPages = (await db.query(`SELECT route, COUNT(*) AS views,
              SUM(CASE WHEN lang = 'hi' THEN 1 ELSE 0 END) AS hi_views,
              SUM(CASE WHEN lang = 'en' THEN 1 ELSE 0 END) AS en_views
       FROM page_views
       GROUP BY route
       ORDER BY views DESC
       LIMIT 10`, [])).rows.map((row) => ({
    ...row,
    views: Number(row.views),
    hi_views: Number(row.hi_views),
    en_views: Number(row.en_views),
  }));

  const popularContent = (await db.query(`SELECT id, title, slug, lang, content_type, views, status
       FROM contents
       WHERE status = 'PUBLISHED'
       ORDER BY views DESC
       LIMIT 8`, [])).rows;

  const trafficSources = (await db.query(`SELECT source AS name, COUNT(*) AS value
       FROM page_views GROUP BY source ORDER BY value DESC`, [])).rows.map((row) => ({
    ...row,
    value: Number(row.value),
  }));

  const totalViews = Number((await db.query("SELECT COUNT(*) AS cnt FROM page_views", [])).rows[0]?.cnt ?? 0);
  const enViews = Number(
    (await db.query("SELECT COUNT(*) AS cnt FROM page_views WHERE lang = 'en'", [])).rows[0]?.cnt ?? 0
  );
  const hiViews = Number(
    (await db.query("SELECT COUNT(*) AS cnt FROM page_views WHERE lang = 'hi'", [])).rows[0]?.cnt ?? 0
  );
  const publishedCount = Number(
    (await db.query("SELECT COUNT(*) AS cnt FROM contents WHERE status = 'PUBLISHED'", [])).rows[0]?.cnt ?? 0
  );

  return NextResponse.json({
    range,
    summary: {
      totalViews,
      enViews,
      hiViews,
      enShare: totalViews > 0 ? Math.round((enViews / totalViews) * 100) : 0,
      hiShare: totalViews > 0 ? Math.round((hiViews / totalViews) * 100) : 0,
      avgViewsPerArticle: publishedCount > 0 ? Math.round(totalViews / publishedCount) : 0,
    },
    series,
    topPages,
    popularContent,
    trafficSources,
  });
}
