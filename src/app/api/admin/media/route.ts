import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { getGoogleDriveStorageQuota, uploadToGoogleDrive } from "@/lib/google-drive";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_IMAGE_WIDTH = 1600;
const WEBP_QUALITY = 82;

export async function GET() {
  const auth = await requireAdminApi();
  if ("error" in auth) return auth.error;

  const db = await getDb();
  const items = (await db.query(`SELECT m.id, m.filename, m.url, m.mime_type, m.size_bytes, m.alt_text,
              u.name AS uploaded_by_name, m.created_at
       FROM media m
       LEFT JOIN users u ON u.id = m.uploaded_by
       ORDER BY m.created_at DESC`, [])).rows;

  let storageQuota = null;
  let storageError = "";
  try {
    storageQuota = await getGoogleDriveStorageQuota();
  } catch (error) {
    storageError = error instanceof Error ? error.message : "Unable to read Google Drive storage quota.";
  }

  return NextResponse.json({ media: items, storageQuota, storageError });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) return auth.error;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const altText = String(formData.get("altText") || "").trim();
    const articleTitle = String(formData.get("articleTitle") || "").trim();

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please choose an image file to upload." }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WebP, GIF, and SVG files are allowed." },
        { status: 400 }
      );
    }
    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Image file size must be 5 MB or smaller." },
        { status: 400 }
      );
    }

    const safeBase = path
      .basename(file.name, path.extname(file.name))
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50);
    const shouldCompress = file.type !== "image/svg+xml";
    const ext = shouldCompress ? ".webp" : path.extname(file.name).toLowerCase() || ".svg";
    const filename = `${safeBase || "media"}-${Date.now()}${ext}`;

    const bytes = Buffer.from(await file.arrayBuffer());
    const storedBytes = shouldCompress
      ? await sharp(bytes, {
          animated: file.type === "image/gif",
        })
          .rotate()
          .resize({
            width: MAX_IMAGE_WIDTH,
            withoutEnlargement: true,
          })
          .webp({ quality: WEBP_QUALITY })
          .toBuffer()
      : bytes;
    const storedMimeType = shouldCompress ? "image/webp" : file.type;

    const { url } = await uploadToGoogleDrive(filename, storedMimeType, storedBytes);
    const db = await getDb();
    const readableBase = safeBase.replace(/-/g, " ");
    const generatedAlt = altText ||
      (articleTitle ? `${articleTitle}: ${readableBase}` : readableBase);
    const result = (await db.query(`INSERT INTO media (filename, url, mime_type, size_bytes, alt_text, uploaded_by, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`, [filename, url, storedMimeType, storedBytes.length, generatedAlt, auth.user.id, new Date().toISOString()])).rows[0];

    await logAdminActivity(auth.user.id, auth.user.name, "UPLOADED", "Media", filename);

    const created = (await db.query("SELECT * FROM media WHERE id = $1", [Number(result.id)])).rows[0];
    return NextResponse.json({ media: created }, { status: 201 });
  } catch (error) {
    console.error("Media upload failed:", error);
    return NextResponse.json({ error: "Failed to upload media file." }, { status: 500 });
  }
}
