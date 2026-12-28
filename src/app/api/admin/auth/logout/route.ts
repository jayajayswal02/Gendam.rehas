import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, getAdminSession } from "@/lib/admin/auth";
import { logAdminActivity } from "@/lib/admin/db";

export async function POST() {
  const session = await getAdminSession();
  if (session) {
    await logAdminActivity(session.id, session.name, "LOGGED_OUT", "Auth", session.email);
  }
  const res = NextResponse.json({ success: true });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
