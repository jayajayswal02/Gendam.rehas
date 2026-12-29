import { getDb } from "@/lib/admin/db";
import { uploadToGoogleDrive } from "@/lib/google-drive";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrapText(value: string, maxChars = 34, maxLines = 3): string[] {
  const words = value.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    } else {
      current = candidate;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

export async function createGeneratedFeaturedImage({
  title,
  excerpt,
  lang,
  uploadedBy,
}: {
  title: string;
  excerpt: string;
  lang: "en" | "hi";
  uploadedBy: number;
}): Promise<{ url: string; alt: string }> {
  const safeTitle = title.trim() || "Rehas Gendam";
  const lines = wrapText(safeTitle);
  const subtitle = excerpt.trim().slice(0, 110);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#3B075B"/><stop offset="1" stop-color="#64108A"/></linearGradient></defs>
    <rect width="1200" height="630" fill="url(#bg)"/>
    <circle cx="1080" cy="90" r="190" fill="#D9AD55" opacity=".12"/>
    <circle cx="110" cy="585" r="230" fill="#ffffff" opacity=".07"/>
    <rect x="72" y="70" width="1056" height="490" rx="30" fill="#ffffff" opacity=".96"/>
    <text x="110" y="130" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="#64108A" letter-spacing="3">REHAS GENDAM</text>
    ${lines.map((line, index) => `<text x="110" y="${215 + index * 64}" font-family="Arial,sans-serif" font-size="51" font-weight="700" fill="#3B075B">${escapeXml(line)}</text>`).join("")}
    ${subtitle ? `<text x="110" y="445" font-family="Arial,sans-serif" font-size="22" fill="#6C5F78">${escapeXml(subtitle)}</text>` : ""}
    <text x="110" y="520" font-family="Arial,sans-serif" font-size="18" fill="#64108A">${lang === "hi" ? "हिन्दी" : "ENGLISH"} · AUTO-GENERATED FEATURED IMAGE</text>
  </svg>`;
  const filename = `rehas-gendam-${Date.now()}.svg`;
  const bytes = Buffer.from(svg);
  const { url } = await uploadToGoogleDrive(filename, "image/svg+xml", bytes);
  const alt = `Featured image for ${safeTitle}`;
  const db = await getDb();
  await db.query(`INSERT INTO media (filename, url, mime_type, size_bytes, alt_text, uploaded_by, created_at)
    VALUES ($1, $2, $3, $4, $5, $6, $7)`, [
    filename,
    url,
    "image/svg+xml",
    bytes.length,
    alt,
    uploadedBy,
    new Date().toISOString(),
  ]);
  return { url, alt };
}
