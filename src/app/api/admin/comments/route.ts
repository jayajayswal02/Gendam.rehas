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
    conditions.push(`bc.status = $${params.length + 1}`);
    params.push(status);
  }
  if (search) {
    conditions.push(
      `(lower(bc.author_name) LIKE $${params.length + 1} OR lower(bc.author_email) LIKE $${params.length + 2} OR lower(bc.comment) LIKE $${params.length + 3} OR lower(c.title) LIKE $${params.length + 4})`
    );
    params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const db = await getDb();
  const comments = (await db.query(`SELECT bc.id, bc.content_id, bc.author_name, bc.author_email, bc.comment,
              bc.status, bc.created_at, c.title AS post_title, c.lang AS post_lang
       FROM blog_comments bc
       LEFT JOIN contents c ON c.id = bc.content_id
       ${where}
       ORDER BY bc.created_at DESC`, params)).rows;

  return NextResponse.json({ comments });
}
