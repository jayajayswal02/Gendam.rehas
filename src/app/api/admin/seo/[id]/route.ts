import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["ADMIN"]);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const db = await getDb();
  const existing = (await db.query("SELECT id, route, lang FROM seo_settings WHERE id = $1", [Number(id)])).rows[0];
  if (!existing) {
    return NextResponse.json({ error: "SEO entry not found." }, { status: 404 });
  }

  await db.query("DELETE FROM seo_settings WHERE id = $1", [Number(id)]);
  await logAdminActivity(
    auth.user.id,
    auth.user.name,
    "DELETED",
    "SEO",
    `${existing.route} (${String(existing.lang).toUpperCase()})`
  );
  return NextResponse.json({ success: true });
}
