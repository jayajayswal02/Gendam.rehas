import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { profileUpdateSchema } from "@/lib/admin/validators";

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;
  return NextResponse.json({ user: auth.user });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your profile fields.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const db = await getDb();
    const row = (await db.query("SELECT id, password_hash FROM users WHERE id = $1", [auth.user.id])).rows[0];
    if (!row) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    if (parsed.data.newPassword) {
      if (!parsed.data.currentPassword) {
        return NextResponse.json(
          { error: "Enter your current password to set a new password." },
          { status: 400 }
        );
      }
      if (parsed.data.newPassword.length < 8) {
        return NextResponse.json(
          { error: "New password must be at least 8 characters." },
          { status: 400 }
        );
      }
      const ok = await bcrypt.compare(
        parsed.data.currentPassword,
        String(row.password_hash)
      );
      if (!ok) {
        return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
      }
      const newHash = await bcrypt.hash(parsed.data.newPassword, 10);
      await db.query("UPDATE users SET password_hash = $1 WHERE id = $2", [newHash, auth.user.id]);
    }

    await db.query("UPDATE users SET name = $1, email = $2, bio = $3 WHERE id = $4", [parsed.data.name, parsed.data.email.toLowerCase(), parsed.data.bio, auth.user.id]);

    await logAdminActivity(auth.user.id, parsed.data.name, "UPDATED", "Profile", parsed.data.email);

    const updated = (await db.query(`SELECT id, name, email, role, status, preferred_lang, bio, last_login_at
         FROM users WHERE id = $1`, [auth.user.id])).rows[0];

    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
