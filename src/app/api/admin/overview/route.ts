import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb } from "@/lib/admin/db";

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const db = await getDb();

  const since = new Date(Date.now() - 14 * 86400000).toISOString();
  const [statsResult, registrationsResult, activitiesResult, dailyResult, sourcesResult] =
    await Promise.all([
      db.query(`SELECT
        (SELECT COUNT(*) FROM users) AS total_users,
        (SELECT COUNT(*) FROM users WHERE status = 'ACTIVE') AS active_users,
        (SELECT COUNT(*) FROM page_views) AS total_visitors,
        (SELECT COUNT(*) FROM contents WHERE status = 'PUBLISHED') AS published_content,
        (SELECT COUNT(*) FROM contents WHERE status = 'DRAFT') AS draft_content,
        (SELECT COUNT(*) FROM contents WHERE content_type = 'SERVICE' AND status = 'PUBLISHED') AS active_services,
        (SELECT COUNT(*) FROM contact_messages WHERE status = 'UNREAD') AS unread_messages,
        (SELECT COUNT(*) FROM contents WHERE lang = 'en' AND status = 'PUBLISHED') AS en_published,
        (SELECT COUNT(*) FROM contents WHERE lang = 'hi' AND status = 'PUBLISHED') AS hi_published`, []),
      db.query(`SELECT id, name, email, role, status, preferred_lang, created_at
        FROM users ORDER BY created_at DESC LIMIT 5`, []),
      db.query(`SELECT id, actor_name, action, entity_type, entity_label, created_at
        FROM activity_logs ORDER BY created_at DESC LIMIT 8`, []),
      db.query(`SELECT substr(viewed_at, 1, 10) AS day,
          COUNT(*) AS total,
          SUM(CASE WHEN lang = 'en' THEN 1 ELSE 0 END) AS en_views,
          SUM(CASE WHEN lang = 'hi' THEN 1 ELSE 0 END) AS hi_views
        FROM page_views
        WHERE viewed_at >= $1
        GROUP BY day
        ORDER BY day ASC`, [since]),
      db.query(`SELECT source, COUNT(*) AS count
        FROM page_views
        GROUP BY source
        ORDER BY count DESC`, []),
    ]);

  const stats = statsResult.rows[0] ?? {};
  const totalUsers = Number(stats.total_users ?? 0);
  const activeUsers = Number(stats.active_users ?? 0);
  const totalVisitors = Number(stats.total_visitors ?? 0);
  const publishedContent = Number(stats.published_content ?? 0);
  const draftContent = Number(stats.draft_content ?? 0);
  const activeServices = Number(stats.active_services ?? 0);
  const unreadMessages = Number(stats.unread_messages ?? 0);
  const enPublished = Number(stats.en_published ?? 0);
  const hiPublished = Number(stats.hi_published ?? 0);
  const recentRegistrations = registrationsResult.rows;
  const recentActivities = activitiesResult.rows;
  const dailyRows = dailyResult.rows;
  const sourceRows = sourcesResult.rows;

  const trafficChart = dailyRows.map((r) => ({
    day: String(r.day).slice(5),
    visitors: Number(r.total || 0),
    en: Number(r.en_views || 0),
    hi: Number(r.hi_views || 0),
  }));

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
