import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { tagSchema } from "@/lib/admin/validators";

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const db = await getDb();
  const tags = (await db.query("SELECT * FROM blog_tags ORDER BY name_en ASC", [])).rows;

  // Compute approximate post counts using tags CSV column
  const allPosts = (await db.query("SELECT tags FROM contents WHERE tags != ''", [])).rows;
  const countMap = new Map<string, number>();
  for (const p of allPosts) {
    String(p.tags)
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
      .forEach((slug) => countMap.set(slug, (countMap.get(slug) || 0) + 1));
  }

  return NextResponse.json({
    tags: tags.map((t) => ({
      ...t,
      post_count: countMap.get(String(t.slug).toLowerCase()) || 0,
    })),
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = tagSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check tag fields.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const db = await getDb();
    const dup = (await db.query("SELECT id FROM blog_tags WHERE slug = $1", [parsed.data.slug])).rows[0];
    if (dup) {
      return NextResponse.json({ error: "A tag with this slug already exists." }, { status: 409 });
    }

    const res = (await db.query(`INSERT INTO blog_tags (name_en, name_hi, slug, description, created_at)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`, [parsed.data.nameEn, parsed.data.nameHi, parsed.data.slug, parsed.data.description, new Date().toISOString()])).rows[0];

    await logAdminActivity(auth.user.id, auth.user.name, "CREATED", "Tag", parsed.data.nameEn);
    const created = (await db.query("SELECT * FROM blog_tags WHERE id = $1", [Number(res.id)])).rows[0];
    return NextResponse.json({ tag: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create tag." }, { status: 500 });
  }
}
