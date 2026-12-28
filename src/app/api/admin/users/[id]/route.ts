import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { userUpdateSchema } from "@/lib/admin/validators";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const userId = Number(id);
  const db = await getDb();
  const user = (await db.query(`SELECT id, name, email, role, status, preferred_lang, bio, last_login_at, created_at
       FROM users WHERE id = $1`, [userId])).rows[0];
  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["ADMIN"]);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const userId = Number(id);
  const db = await getDb();
  const existing = (await db.query("SELECT id, email, name FROM users WHERE id = $1", [userId])).rows[0];
  if (!existing) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = userUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid user update details.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    if (userId === auth.user.id && parsed.data.status === "INACTIVE") {
      return NextResponse.json(
        { error: "You cannot deactivate your own active admin account." },
        { status: 400 }
      );
    }

    const sets: string[] = [];
    const params: unknown[] = [];

    if (parsed.data.name !== undefined) {
      sets.push(`name = $${params.length + 1}`);
      params.push(parsed.data.name);
    }
    if (parsed.data.email !== undefined) {
      sets.push(`email = $${params.length + 1}`);
      params.push(parsed.data.email.toLowerCase());
    }
    if (parsed.data.role !== undefined) {
      sets.push(`role = $${params.length + 1}`);
      params.push(parsed.data.role);
    }
    if (parsed.data.status !== undefined) {
      sets.push(`status = $${params.length + 1}`);
      params.push(parsed.data.status);
    }
    if (parsed.data.preferredLang !== undefined) {
      sets.push(`preferred_lang = $${params.length + 1}`);
      params.push(parsed.data.preferredLang);
    }
    if (parsed.data.password && parsed.data.password.length >= 8) {
      const hash = await bcrypt.hash(parsed.data.password, 10);
      sets.push(`password_hash = $${params.length + 1}`);
      params.push(hash);
    }

    if (sets.length > 0) {
      params.push(userId);
      await db.query(`UPDATE users SET ${sets.join(", ")} WHERE id = $${params.length}`, params);
      await logAdminActivity(
        auth.user.id,
        auth.user.name,
        "UPDATED",
        "User",
        `${parsed.data.email || existing.email}`
      );
    }

    const updated = (await db.query(`SELECT id, name, email, role, status, preferred_lang, bio, last_login_at, created_at
         FROM users WHERE id = $1`, [userId])).rows[0];

    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update user." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["ADMIN"]);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const userId = Number(id);
  if (userId === auth.user.id) {
    return NextResponse.json(
      { error: "You cannot delete your own active admin account." },
      { status: 400 }
    );
  }

  const db = await getDb();
  const existing = (await db.query(
    "SELECT id, email FROM users WHERE id = $1",
    [userId]
  )).rows[0];
  if (!existing) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  await db.query("DELETE FROM users WHERE id = $1", [userId]);
  await logAdminActivity(auth.user.id, auth.user.name, "DELETED", "User", String(existing.email));

  return NextResponse.json({ success: true });
}
