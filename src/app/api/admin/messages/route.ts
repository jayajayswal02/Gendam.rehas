import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb } from "@/lib/admin/db";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const status = req.nextUrl.searchParams.get("status") || "ALL";
  const search = (req.nextUrl.searchParams.get("search") || "").trim().toLowerCase();

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (status !== "ALL") {
    conditions.push(`status = $${params.length + 1}`);
    params.push(status);
  }
  if (search) {
    conditions.push(
      `(lower(name) LIKE $${params.length + 1} OR lower(email) LIKE $${params.length + 2} OR lower(phone) LIKE $${params.length + 3} OR lower(message) LIKE $${params.length + 4} OR lower(reference_id) LIKE $${params.length + 5})`
    );
    params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const db = await getDb();
  const messages = (
    await db.query(`SELECT * FROM contact_messages ${where} ORDER BY created_at DESC`, params)
  ).rows;

  return NextResponse.json({ messages });
}
