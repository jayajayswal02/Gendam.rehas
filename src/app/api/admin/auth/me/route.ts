import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;
  return NextResponse.json({ user: auth.user });
}
