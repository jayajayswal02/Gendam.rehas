import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { tagSchema } from "@/lib/admin/validators";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const tagId = Number(id);
  const db = await getDb();
  const existing = (await db.query("SELECT * FROM blog_tags WHERE id = $1", [tagId])).rows[0];
  if (!existing) {
    return NextResponse.json({ error: "Tag not found." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = tagSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid tag fields." }, { status: 400 });
    }

    await db.query(`UPDATE blog_tags SET name_en = $1, name_hi = $2, slug = $3, description = $4 WHERE id = $5`, [parsed.data.nameEn ?? existing.name_en, parsed.data.nameHi ?? existing.name_hi, parsed.data.slug ?? existing.slug, parsed.data.description ?? existing.description, tagId]);
    await logAdminActivity(
      auth.user.id,
      auth.user.name,
      "UPDATED",
      "Tag",
      String(parsed.data.nameEn ?? existing.name_en)
    );
    const updated = (await db.query("SELECT * FROM blog_tags WHERE id = $1", [tagId])).rows[0];
    return NextResponse.json({ tag: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update tag." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const db = await getDb();
  const existing = (await db.query("SELECT id, name_en FROM blog_tags WHERE id = $1", [Number(id)])).rows[0];
  if (!existing) {
    return NextResponse.json({ error: "Tag not found." }, { status: 404 });
  }

  await db.query("DELETE FROM blog_tags WHERE id = $1", [Number(id)]);
  await logAdminActivity(auth.user.id, auth.user.name, "DELETED", "Tag", String(existing.name_en));
  return NextResponse.json({ success: true });
}
