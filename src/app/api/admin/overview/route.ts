import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb } from "@/lib/admin/db";

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const db = await getDb();

  const totalUsers = Number((await db.query("SELECT COUNT(*) AS cnt FROM users", [])).rows[0]?.cnt ?? 0);
  const activeUsers = Number(
    (await db.query("SELECT COUNT(*) AS cnt FROM users WHERE status = 'ACTIVE'", [])).rows[0]?.cnt ?? 0
  );
  const totalVisitors = Number((await db.query("SELECT COUNT(*) AS cnt FROM page_views", [])).rows[0]?.cnt ?? 0);
  const publishedContent = Number(
    (await db.query("SELECT COUNT(*) AS cnt FROM contents WHERE status = 'PUBLISHED'", [])).rows[0]?.cnt ?? 0
  );
  const draftContent = Number(
    (await db.query("SELECT COUNT(*) AS cnt FROM contents WHERE status = 'DRAFT'", [])).rows[0]?.cnt ?? 0
  );
  const activeServices = Number(
    (await db.query("SELECT COUNT(*) AS cnt FROM contents WHERE content_type = 'SERVICE' AND status = 'PUBLISHED'", [])).rows[0]?.cnt ?? 0
  );
  const unreadMessages = Number(
    (await db.query("SELECT COUNT(*) AS cnt FROM contact_messages WHERE status = 'UNREAD'", [])).rows[0]?.cnt ?? 0
  );
  const enPublished = Number(
    (await db.query("SELECT COUNT(*) AS cnt FROM contents WHERE lang = 'en' AND status = 'PUBLISHED'", [])).rows[0]?.cnt ?? 0
  );
  const hiPublished = Number(
    (await db.query("SELECT COUNT(*) AS cnt FROM contents WHERE lang = 'hi' AND status = 'PUBLISHED'", [])).rows[0]?.cnt ?? 0
  );

  const recentRegistrations = (await db.query(`SELECT id, name, email, role, status, preferred_lang, created_at
       FROM users ORDER BY created_at DESC LIMIT 5`, [])).rows;

  const recentActivities = (await db.query(`SELECT id, actor_name, action, entity_type, entity_label, created_at
       FROM activity_logs ORDER BY created_at DESC LIMIT 8`, [])).rows;

  // Last 14 days traffic chart
  const since = new Date(Date.now() - 14 * 86400000).toISOString();
  const dailyRows = (await db.query(`SELECT substr(viewed_at, 1, 10) AS day,
              COUNT(*) AS total,
              SUM(CASE WHEN lang = 'en' THEN 1 ELSE 0 END) AS en_views,
              SUM(CASE WHEN lang = 'hi' THEN 1 ELSE 0 END) AS hi_views
       FROM page_views
       WHERE viewed_at >= $1
       GROUP BY day
       ORDER BY day ASC`, [since])).rows;

  const trafficChart = dailyRows.map((r) => ({
    day: String(r.day).slice(5),
    visitors: Number(r.total || 0),
    en: Number(r.en_views || 0),
    hi: Number(r.hi_views || 0),
  }));

  const sourceRows = (await db.query(`SELECT source, COUNT(*) AS count
       FROM page_views
       GROUP BY source
       ORDER BY count DESC`, [])).rows;

  const trafficSources = sourceRows.map((r) => ({
    name: String(r.source),
    value: Number(r.count || 0),
  }));

  return NextResponse.json({
    stats: {
      totalUsers,
      activeUsers,
      totalVisitors,
      publishedContent,
      draftContent,
      activeServices,
      unreadMessages,
      enPublished,
      hiPublished,
    },
    recentRegistrations,
    recentActivities,
    trafficChart,
    trafficSources,
  });
}
