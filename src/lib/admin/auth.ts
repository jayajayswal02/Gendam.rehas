import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";
import { getDb } from "./db";
import type { UserRole } from "./validators";

export const ADMIN_COOKIE_NAME = "gendam-admin-session";

function getSecretKey(): Uint8Array {
  const secret = process.env.ADMIN_JWT_SECRET;
  if (secret) return new TextEncoder().encode(secret);
  if (process.env.NODE_ENV === "production") {
    throw new Error("ADMIN_JWT_SECRET must be configured in production.");
  }
  return new TextEncoder().encode(
    "gendam-ilmu-gendam-local-admin-secret-key-change-in-production-2026"
  );
}

export interface AdminSessionUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status: string;
  preferredLang: "en" | "hi";
  bio: string;
}

export async function createAdminSessionToken(user: {
  id: number;
  email: string;
  role: UserRole;
  name: string;
}): Promise<string> {
  return new SignJWT({
    sub: String(user.id),
    email: user.email,
    role: user.role,
    name: user.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getSecretKey());
}

export async function verifyAdminToken(
  token: string
): Promise<{ id: number; email: string; role: UserRole; name: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub) return null;
    return {
      id: Number(payload.sub),
      email: String(payload.email || ""),
      role: String(payload.role || "VIEWER") as UserRole,
      name: String(payload.name || ""),
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;

  const decoded = await verifyAdminToken(token);
  if (!decoded) return null;

  const db = await getDb();
  const row = (await db.query(`SELECT id, name, email, role, status, preferred_lang, bio
       FROM users WHERE id = $1`, [decoded.id])).rows[0];

  if (!row || row.status !== "ACTIVE") return null;
  const role = String(row.role) as UserRole;
  if (!["ADMIN", "EDITOR", "VIEWER"].includes(role)) return null;

  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    role,
    status: String(row.status),
    preferredLang: row.preferred_lang === "hi" ? "hi" : "en",
    bio: String(row.bio || ""),
  };
}

export async function requireAdminApi(
  allowedRoles: UserRole[] = ["ADMIN", "EDITOR", "VIEWER"]
): Promise<{ user: AdminSessionUser } | { error: NextResponse }> {
  const user = await getAdminSession();
  if (!user) {
    return {
      error: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    };
  }
  if (!allowedRoles.includes(user.role)) {
    return {
      error: NextResponse.json(
        { error: "You do not have permission to perform this action." },
        { status: 403 }
      ),
    };
  }
  return { user };
}
