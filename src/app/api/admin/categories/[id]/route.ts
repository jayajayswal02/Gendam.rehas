import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { categorySchema } from "@/lib/admin/validators";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const catId = Number(id);
  const db = await getDb();
  const existing = (await db.query("SELECT * FROM categories WHERE id = $1", [catId])).rows[0];
  if (!existing) {
    return NextResponse.json({ error: "Category not found." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = categorySchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid category fields." }, { status: 400 });
    }

    await db.query(`UPDATE categories SET name_en = $1, name_hi = $2, slug = $3, description = $4, status = $5
       WHERE id = $6`, [parsed.data.nameEn ?? existing.name_en, parsed.data.nameHi ?? existing.name_hi, parsed.data.slug ?? existing.slug, parsed.data.description ?? existing.description, parsed.data.status ?? existing.status, catId]);

    await logAdminActivity(
      auth.user.id,
      auth.user.name,
      "UPDATED",
      "Category",
      String(parsed.data.nameEn ?? existing.name_en)
    );
    const updated = (await db.query("SELECT * FROM categories WHERE id = $1", [catId])).rows[0];
    return NextResponse.json({ category: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update category." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const catId = Number(id);
  const db = await getDb();
  const existing = (await db.query("SELECT id, name_en FROM categories WHERE id = $1", [catId])).rows[0];
  if (!existing) {
    return NextResponse.json({ error: "Category not found." }, { status: 404 });
  }

  await db.query("DELETE FROM categories WHERE id = $1", [catId]);
  await logAdminActivity(auth.user.id, auth.user.name, "DELETED", "Category", String(existing.name_en));
  return NextResponse.json({ success: true });
}
