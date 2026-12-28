import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { commentStatusSchema } from "@/lib/admin/validators";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const commentId = Number(id);
  const db = await getDb();
  const existing = (await db.query("SELECT * FROM blog_comments WHERE id = $1", [commentId])).rows[0];
  if (!existing) {
    return NextResponse.json({ error: "Comment not found." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = commentStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid comment status." }, { status: 400 });
    }

    await db.query("UPDATE blog_comments SET status = $1 WHERE id = $2", [parsed.data.status, commentId]);
    await logAdminActivity(
      auth.user.id,
      auth.user.name,
      `COMMENT_${parsed.data.status}`,
      "Comment",
      String(existing.author_name)
    );
    const updated = (await db.query("SELECT * FROM blog_comments WHERE id = $1", [commentId])).rows[0];
    return NextResponse.json({ comment: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update comment." }, { status: 500 });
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
  const existing = (await db.query("SELECT id, author_name FROM blog_comments WHERE id = $1", [Number(id)])).rows[0];
  if (!existing) {
    return NextResponse.json({ error: "Comment not found." }, { status: 404 });
  }

  await db.query("DELETE FROM blog_comments WHERE id = $1", [Number(id)]);
  await logAdminActivity(
    auth.user.id,
    auth.user.name,
    "DELETED",
    "Comment",
    String(existing.author_name)
  );
  return NextResponse.json({ success: true });
}
