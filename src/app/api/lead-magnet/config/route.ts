import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/admin/db";
import { getContactSettings } from "@/lib/lead-magnet-data";

export async function GET(request: NextRequest) {
  const lang = request.nextUrl.searchParams.get("lang") === "hi" ? "hi" : "en";
  const db = await getDb();
  const settings = await getContactSettings(db);

  const services = settings.popupEnabled
    ? (
        await db.query(
          `SELECT id, title FROM contents
           WHERE content_type = 'SERVICE'
             AND status = 'PUBLISHED'
             AND visibility = 'PUBLIC'
             AND lang = $1
           ORDER BY title ASC`,
          [lang]
        )
      ).rows.map((row) => ({ id: Number(row.id), title: String(row.title) }))
    : [];

  return NextResponse.json(
    { settings, services },
    {
      headers: { "Cache-Control": "no-store, private" },
    }
  );
}
