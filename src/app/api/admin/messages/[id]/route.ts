import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { messageUpdateSchema } from "@/lib/admin/validators";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const msgId = Number(id);
  const db = await getDb();
  const existing = (await db.query("SELECT * FROM contact_messages WHERE id = $1", [msgId])).rows[0];
  if (!existing) {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = messageUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid message update." }, { status: 400 });
    }

    const nextStatus = parsed.data.status ?? String(existing.status);
    const nextNotes = parsed.data.adminNotes ?? String(existing.admin_notes || "");

    await db.query("UPDATE contact_messages SET status = $1, admin_notes = $2 WHERE id = $3", [nextStatus, nextNotes, msgId]);

    await logAdminActivity(
      auth.user.id,
      auth.user.name,
      nextStatus === "REPLIED" ? "REPLIED" : "UPDATED",
      "Message",
      `${existing.reference_id} (${existing.name})`
    );

    const updated = (await db.query("SELECT * FROM contact_messages WHERE id = $1", [msgId])).rows[0];
    return NextResponse.json({ message: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update message." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["ADMIN"]);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const msgId = Number(id);
  const db = await getDb();
  const existing = (await db.query("SELECT id, reference_id FROM contact_messages WHERE id = $1", [msgId])).rows[0];
  if (!existing) {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }

  await db.query("DELETE FROM contact_messages WHERE id = $1", [msgId]);
  await logAdminActivity(
    auth.user.id,
    auth.user.name,
    "DELETED",
    "Message",
    String(existing.reference_id)
  );
  return NextResponse.json({ success: true });
}
