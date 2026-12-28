import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { categorySchema } from "@/lib/admin/validators";

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const db = await getDb();
  const categories = (await db.query(`SELECT cat.id, cat.name_en, cat.name_hi, cat.slug, cat.description, cat.status, cat.created_at,
              COUNT(c.id) AS content_count
       FROM categories cat
       LEFT JOIN contents c ON c.category_id = cat.id
       GROUP BY cat.id
       ORDER BY cat.name_en ASC`, [])).rows.map((category) => ({
    ...category,
    content_count: Number(category.content_count),
  }));

  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check category fields.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const db = await getDb();
    const dup = (await db.query("SELECT id FROM categories WHERE slug = $1", [parsed.data.slug])).rows[0];
    if (dup) {
      return NextResponse.json(
        { error: "A category with this slug already exists." },
        { status: 409 }
      );
    }

    const res = (await db.query(`INSERT INTO categories (name_en, name_hi, slug, description, status, created_at)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`, [parsed.data.nameEn, parsed.data.nameHi, parsed.data.slug, parsed.data.description, parsed.data.status, new Date().toISOString()])).rows[0];

    await logAdminActivity(auth.user.id, auth.user.name, "CREATED", "Category", parsed.data.nameEn);
    const created = (await db.query("SELECT * FROM categories WHERE id = $1", [Number(res.id)])).rows[0];
    return NextResponse.json({ category: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
  }
}
