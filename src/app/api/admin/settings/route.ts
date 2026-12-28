import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { settingsUpdateSchema } from "@/lib/admin/validators";

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const db = await getDb();
  const rows = (await db.query("SELECT key, value, updated_at FROM site_settings", [])).rows;
  const settings: Record<string, string> = {};
  for (const r of rows) {
    settings[String(r.key)] = String(r.value);
  }
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApi(["ADMIN"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = settingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid settings payload." }, { status: 400 });
    }

    const db = await getDb();
    const now = new Date().toISOString();
    const client = await db.connect();
    try {
      await client.query("BEGIN");
      for (const [key, value] of Object.entries(parsed.data)) {
        await client.query(
          `INSERT INTO site_settings (key, value, updated_at)
           VALUES ($1, $2, $3)
           ON CONFLICT(key) DO UPDATE SET value = EXCLUDED.value, updated_at = EXCLUDED.updated_at`,
          [key, value, now]
        );
      }
      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }

    await logAdminActivity(auth.user.id, auth.user.name, "UPDATED", "Settings", "Site Configuration");

    const rows = (await db.query("SELECT key, value FROM site_settings", [])).rows;
    const settings: Record<string, string> = {};
    for (const r of rows) settings[String(r.key)] = String(r.value);

    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({ error: "Failed to save settings." }, { status: 500 });
  }
}
