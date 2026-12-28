import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { seoUpdateSchema } from "@/lib/admin/validators";

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const db = await getDb();
  const items = (await db.query("SELECT * FROM seo_settings ORDER BY route ASC, lang ASC", [])).rows;
  return NextResponse.json({ seo: items });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = seoUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check SEO fields.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const db = await getDb();
    const now = new Date().toISOString();
    const existing = (await db.query("SELECT id FROM seo_settings WHERE route = $1 AND lang = $2", [parsed.data.route, parsed.data.lang])).rows[0];

    if (existing) {
      await db.query(`UPDATE seo_settings SET title = $1, description = $2, keywords = $3, og_image = $4, no_index = $5, updated_at = $6
         WHERE id = $7`, [parsed.data.title, parsed.data.description, parsed.data.keywords, parsed.data.ogImage,          parsed.data.noIndex, now, Number(existing.id)]);
    } else {
      await db.query(
        `INSERT INTO seo_settings (route, lang, title, description, keywords, og_image, no_index, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          parsed.data.route,
          parsed.data.lang,
          parsed.data.title,
          parsed.data.description,
          parsed.data.keywords,
          parsed.data.ogImage,
          parsed.data.noIndex,
          now,
        ]
      );
    }

    await logAdminActivity(
      auth.user.id,
      auth.user.name,
      "UPDATED",
      "SEO",
      `${parsed.data.route} (${parsed.data.lang.toUpperCase()})`
    );

    const saved = (await db.query("SELECT * FROM seo_settings WHERE route = $1 AND lang = $2", [parsed.data.route, parsed.data.lang])).rows[0];
    return NextResponse.json({ entry: saved });
  } catch {
    return NextResponse.json({ error: "Failed to save SEO entry." }, { status: 500 });
  }
}
