import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { userCreateSchema } from "@/lib/admin/validators";

const SORT_COLUMNS: Record<string, string> = {
  name: "name",
  email: "email",
  role: "role",
  status: "status",
  created_at: "created_at",
  last_login_at: "last_login_at",
};

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const sp = req.nextUrl.searchParams;
  const search = (sp.get("search") || "").trim().toLowerCase();
  const role = sp.get("role") || "ALL";
  const status = sp.get("status") || "ALL";
  const sortBy = SORT_COLUMNS[sp.get("sortBy") || "created_at"] || "created_at";
  const sortDir = sp.get("sortDir") === "asc" ? "ASC" : "DESC";
  const page = Math.max(1, Number(sp.get("page") || 1));
  const limit = Math.min(50, Math.max(5, Number(sp.get("limit") || 8)));
  const offset = (page - 1) * limit;

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (search) {
    conditions.push(`(lower(name) LIKE $${params.length + 1} OR lower(email) LIKE $${params.length + 2})`);
    params.push(`%${search}%`, `%${search}%`);
  }
  if (role !== "ALL") {
    conditions.push(`role = $${params.length + 1}`);
    params.push(role);
  }
  if (status !== "ALL") {
    conditions.push(`status = $${params.length + 1}`);
    params.push(status);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const db = await getDb();

  const total = Number(
    (await db.query(`SELECT COUNT(*) AS cnt FROM users ${where}`, params)).rows[0]?.cnt ?? 0
  );

  const rows = (await db.query(`SELECT id, name, email, role, status, preferred_lang, bio, last_login_at, created_at
       FROM users ${where}
       ORDER BY ${sortBy} ${sortDir}
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`, [...params, limit, offset])).rows;

  return NextResponse.json({
    users: rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(["ADMIN"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = userCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please fix the validation errors.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const db = await getDb();
    const existing = (await db.query(
      "SELECT id FROM users WHERE lower(email) = lower($1)",
      [parsed.data.email]
    )).rows[0];
    if (existing) {
      return NextResponse.json(
        { error: "A user with this email address already exists." },
        { status: 409 }
      );
    }

    const hash = await bcrypt.hash(parsed.data.password, 10);
    const result = (await db.query(`INSERT INTO users (name, email, password_hash, role, status, preferred_lang, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`, [parsed.data.name, parsed.data.email.toLowerCase(), hash, parsed.data.role, parsed.data.status, parsed.data.preferredLang, new Date().toISOString()])).rows[0];

    await logAdminActivity(auth.user.id, auth.user.name, "CREATED", "User", parsed.data.email);

    const created = (await db.query(`SELECT id, name, email, role, status, preferred_lang, bio, last_login_at, created_at
         FROM users WHERE id = $1`, [Number(result.id)])).rows[0];

    return NextResponse.json({ user: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create user." }, { status: 500 });
  }
}
