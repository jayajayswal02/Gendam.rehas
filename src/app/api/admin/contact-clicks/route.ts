import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb } from "@/lib/admin/db";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const range = request.nextUrl.searchParams.get("range") || "weekly";
  const db = await getDb();
  let cutoff = "";
  if (range === "today") {
    cutoff = new Date().toISOString().slice(0, 10);
  } else if (range === "weekly" || range === "7") {
    cutoff = new Date(Date.now() - 7 * 86400000).toISOString();
  } else if (range === "monthly") {
    cutoff = new Date(Date.now() - 30 * 86400000).toISOString();
  }

  const params: string[] = [];
  const where = cutoff ? "WHERE created_at >= $1" : "";
  if (cutoff) params.push(cutoff);

  const [rowsResult, summaryResult] = await Promise.all([
    db.query(
    `SELECT id, click_type, ip_address, browser, device_type, path, created_at
     FROM contact_clicks ${where}
     ORDER BY created_at DESC`,
    params,
    ),
    db.query(
      `SELECT
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE click_type = 'WHATSAPP') AS whatsapp,
        COUNT(*) FILTER (WHERE click_type = 'EMAIL') AS email
       FROM contact_clicks ${where}`,
      params,
    ),
  ]);
  const rows = rowsResult.rows;
  const summaryRow = summaryResult.rows[0] ?? {};

  const summary = {
    total: Number(summaryRow.total ?? 0),
    whatsapp: Number(summaryRow.whatsapp ?? 0),
    email: Number(summaryRow.email ?? 0),
  };

  return NextResponse.json({ summary, clicks: rows });
}
