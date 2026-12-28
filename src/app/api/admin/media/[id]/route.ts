import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { deleteFromGoogleDrive } from "@/lib/google-drive";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const mediaId = Number(id);
  const body = await req.json();
  const altText = String(body?.altText || "").trim().slice(0, 200);

  const db = await getDb();
  const existing = (await db.query("SELECT id, filename FROM media WHERE id = $1", [mediaId])).rows[0];
  if (!existing) {
    return NextResponse.json({ error: "Media file not found." }, { status: 404 });
  }

  await db.query("UPDATE media SET alt_text = $1 WHERE id = $2", [altText, mediaId]);
  const updated = (await db.query("SELECT * FROM media WHERE id = $1", [mediaId])).rows[0];
  return NextResponse.json({ media: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const mediaId = Number(id);
  const db = await getDb();
  const existing = (await db.query("SELECT id, filename, url FROM media WHERE id = $1", [mediaId])).rows[0];
  if (!existing) {
    return NextResponse.json({ error: "Media file not found." }, { status: 404 });
  }

  // Only unlink uploaded files (keep core theme images safe from accidental deletion)
  const url = String(existing.url);
  if (url.includes("drive.google.com")) {
    await deleteFromGoogleDrive(url);
  } else if (url.startsWith("/images/uploads/")) {
    const filePath = path.join(process.cwd(), "public", url.replace(/^\//, ""));
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch {
        // Ignore filesystem unlink issue
      }
    }
  }

  await db.query("DELETE FROM media WHERE id = $1", [mediaId]);
  await logAdminActivity(auth.user.id, auth.user.name, "DELETED", "Media", String(existing.filename));
  return NextResponse.json({ success: true });
}
