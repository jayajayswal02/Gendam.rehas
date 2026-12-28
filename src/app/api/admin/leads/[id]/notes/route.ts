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

export async function POST(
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
  const leadId = parseId(rawId);
  if (!leadId) return NextResponse.json({ error: "Invalid lead ID." }, { status: 400, headers: NO_STORE });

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
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const exists = (await client.query("SELECT id FROM leads WHERE id = $1 FOR UPDATE", [leadId])).rows[0];
    if (!exists) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Lead not found." }, { status: 404, headers: NO_STORE });
    }
    const note = (
      await client.query(
        `INSERT INTO lead_notes (lead_id, note, created_by, updated_by, created_at, updated_at)
         VALUES ($1, $2, $3, $3, $4, $4) RETURNING id, note, created_at, updated_at`,
        [leadId, parsed.data.note, auth.user.id, now]
      )
    ).rows[0];
    await client.query(
      `INSERT INTO lead_activities (lead_id, actor_id, action, details, created_at)
       VALUES ($1, $2, 'NOTE_ADDED', 'An internal note was added.', $3)`,
      [leadId, auth.user.id, now]
    );
    await client.query("COMMIT");
    await logAdminActivity(auth.user.id, auth.user.name, "CREATED", "Lead note", `Lead #${leadId}`);
    return NextResponse.json({ note }, { status: 201, headers: NO_STORE });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Failed to add lead note.", {
      code: typeof error === "object" && error !== null && "code" in error ? error.code : undefined,
    });
    return NextResponse.json({ error: "Failed to save note." }, { status: 500, headers: NO_STORE });
  } finally {
    client.release();
  }
}
