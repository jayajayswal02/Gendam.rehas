import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { leadStatusSchema } from "@/lib/lead-magnet";
import { isSameOriginWrite } from "@/lib/admin/request-security";

const NO_STORE = { "Cache-Control": "no-store, private" };

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) {
    auth.error.headers.set("Cache-Control", "no-store, private");
    return auth.error;
  }
  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return NextResponse.json({ error: "Invalid lead ID." }, { status: 400, headers: NO_STORE });

  const db = await getDb();
  const [lead, notes, activities] = await Promise.all([
    db.query("SELECT * FROM leads WHERE id = $1", [id]),
    db.query(
      `SELECT n.id, n.note, n.created_at, n.updated_at, u.name AS created_by_name
       FROM lead_notes n LEFT JOIN users u ON u.id = n.created_by
       WHERE n.lead_id = $1 ORDER BY n.created_at DESC`,
      [id]
    ),
    db.query(
      `SELECT a.id, a.action, a.details, a.created_at, u.name AS actor_name
       FROM lead_activities a LEFT JOIN users u ON u.id = a.actor_id
       WHERE a.lead_id = $1 ORDER BY a.created_at DESC`,
      [id]
    ),
  ]);
  if (!lead.rows[0]) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404, headers: NO_STORE });
  }
  return NextResponse.json(
    { lead: lead.rows[0], notes: notes.rows, activities: activities.rows },
    { headers: NO_STORE }
  );
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) {
    auth.error.headers.set("Cache-Control", "no-store, private");
    return auth.error;
  }
  if (!isSameOriginWrite(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403, headers: NO_STORE });
  }
  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return NextResponse.json({ error: "Invalid lead ID." }, { status: 400, headers: NO_STORE });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400, headers: NO_STORE });
  }
  const parsed = leadStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid lead status." }, { status: 400, headers: NO_STORE });
  }

  const db = await getDb();
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const previous = (
      await client.query("SELECT status FROM leads WHERE id = $1 FOR UPDATE", [id])
    ).rows[0];
    if (!previous) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Lead not found." }, { status: 404, headers: NO_STORE });
    }
    const now = new Date().toISOString();
    await client.query(
      "UPDATE leads SET status = $1, updated_at = $2, updated_by = $3 WHERE id = $4",
      [parsed.data.status, now, auth.user.id, id]
    );
    await client.query(
      `INSERT INTO lead_activities (lead_id, actor_id, action, details, created_at)
       VALUES ($1, $2, 'STATUS_CHANGED', $3, $4)`,
      [id, auth.user.id, `${previous.status} → ${parsed.data.status}`, now]
    );
    await client.query("COMMIT");
    await logAdminActivity(auth.user.id, auth.user.name, "UPDATED", "Lead", `Lead #${id}`);
    return NextResponse.json({ success: true, status: parsed.data.status }, { headers: NO_STORE });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Failed to update lead status.", {
      code: typeof error === "object" && error !== null && "code" in error ? error.code : undefined,
    });
    return NextResponse.json({ error: "Failed to update lead status." }, { status: 500, headers: NO_STORE });
  } finally {
    client.release();
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["ADMIN"]);
  if ("error" in auth) {
    auth.error.headers.set("Cache-Control", "no-store, private");
    return auth.error;
  }
  if (!isSameOriginWrite(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403, headers: NO_STORE });
  }
  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return NextResponse.json({ error: "Invalid lead ID." }, { status: 400, headers: NO_STORE });

  const db = await getDb();
  const deleted = await db.query("DELETE FROM leads WHERE id = $1 RETURNING id", [id]);
  if (!deleted.rows[0]) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404, headers: NO_STORE });
  }
  await logAdminActivity(auth.user.id, auth.user.name, "DELETED", "Lead", `Lead #${id}`);
  return NextResponse.json({ success: true }, { headers: NO_STORE });
}
