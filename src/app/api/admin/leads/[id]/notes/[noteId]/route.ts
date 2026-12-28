import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { leadNoteSchema } from "@/lib/lead-magnet";
import { isSameOriginWrite } from "@/lib/admin/request-security";

const NO_STORE = { "Cache-Control": "no-store, private" };

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string; noteId: string }> }
) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) {
    auth.error.headers.set("Cache-Control", "no-store, private");
    return auth.error;
  }
  if (!isSameOriginWrite(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403, headers: NO_STORE });
  }
  const { id: rawLeadId, noteId: rawNoteId } = await context.params;
  const leadId = parseId(rawLeadId);
  const noteId = parseId(rawNoteId);
  if (!leadId || !noteId) {
    return NextResponse.json({ error: "Invalid note ID." }, { status: 400, headers: NO_STORE });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400, headers: NO_STORE });
  }
  const parsed = leadNoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a note of up to 2,000 characters." }, { status: 400, headers: NO_STORE });
  }

  const db = await getDb();
  const now = new Date().toISOString();
  const updated = await db.query(
    `UPDATE lead_notes SET note = $1, updated_by = $2, updated_at = $3
     WHERE id = $4 AND lead_id = $5 RETURNING id, note, created_at, updated_at`,
    [parsed.data.note, auth.user.id, now, noteId, leadId]
  );
  if (!updated.rows[0]) {
    return NextResponse.json({ error: "Note not found." }, { status: 404, headers: NO_STORE });
  }
  await db.query(
    `INSERT INTO lead_activities (lead_id, actor_id, action, details, created_at)
     VALUES ($1, $2, 'NOTE_UPDATED', 'An internal note was updated.', $3)`,
    [leadId, auth.user.id, now]
  );
  await logAdminActivity(auth.user.id, auth.user.name, "UPDATED", "Lead note", `Lead #${leadId}`);
  return NextResponse.json({ note: updated.rows[0] }, { headers: NO_STORE });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string; noteId: string }> }
) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) {
    auth.error.headers.set("Cache-Control", "no-store, private");
    return auth.error;
  }
  if (!isSameOriginWrite(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403, headers: NO_STORE });
  }
  const { id: rawLeadId, noteId: rawNoteId } = await context.params;
  const leadId = parseId(rawLeadId);
  const noteId = parseId(rawNoteId);
  if (!leadId || !noteId) {
    return NextResponse.json({ error: "Invalid note ID." }, { status: 400, headers: NO_STORE });
  }

  const db = await getDb();
  const deleted = await db.query(
    "DELETE FROM lead_notes WHERE id = $1 AND lead_id = $2 RETURNING id",
    [noteId, leadId]
  );
  if (!deleted.rows[0]) {
    return NextResponse.json({ error: "Note not found." }, { status: 404, headers: NO_STORE });
  }
  await db.query(
    `INSERT INTO lead_activities (lead_id, actor_id, action, details, created_at)
     VALUES ($1, $2, 'NOTE_DELETED', 'An internal note was deleted.', $3)`,
    [leadId, auth.user.id, new Date().toISOString()]
  );
  await logAdminActivity(auth.user.id, auth.user.name, "DELETED", "Lead note", `Lead #${leadId}`);
  return NextResponse.json({ success: true }, { headers: NO_STORE });
}
