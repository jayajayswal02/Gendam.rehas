import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { ADMIN_COOKIE_NAME, createAdminSessionToken } from "@/lib/admin/auth";
import { loginSchema, type UserRole } from "@/lib/admin/validators";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid email and password." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const row = (await db.query(`SELECT id, name, email, password_hash, role, status, preferred_lang
         FROM users WHERE lower(email) = lower($1)`, [parsed.data.email])).rows[0];

    if (!row) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const valid = await bcrypt.compare(parsed.data.password, String(row.password_hash));
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    if (row.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "Your account is deactivated. Contact the administrator." },
        { status: 403 }
      );
    }

    const role = String(row.role) as UserRole;
    if (!["ADMIN", "EDITOR", "VIEWER"].includes(role)) {
      return NextResponse.json(
        { error: "Your account does not have admin panel access." },
        { status: 403 }
      );
    }

    const userId = Number(row.id);
    await db.query("UPDATE users SET last_login_at = $1 WHERE id = $2", [new Date().toISOString(), userId]);
    await logAdminActivity(userId, String(row.name), "LOGGED_IN", "Auth", String(row.email));

    const token = await createAdminSessionToken({
      id: userId,
      email: String(row.email),
      role,
      name: String(row.name),
    });

    const res = NextResponse.json({
      user: {
        id: userId,
        name: String(row.name),
        email: String(row.email),
        role,
        preferredLang: row.preferred_lang === "hi" ? "hi" : "en",
      },
    });
    const forwardedProto = req.headers.get("x-forwarded-proto");
    const isHttps = forwardedProto === "https" || req.nextUrl.protocol === "https:";
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return res;
  } catch (error) {
    console.error("Admin login failed:", error);
    return NextResponse.json(
      { error: "Unable to complete login right now." },
      { status: 500 }
    );
  }
}
