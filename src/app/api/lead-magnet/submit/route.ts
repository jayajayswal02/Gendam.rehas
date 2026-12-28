import { createHmac } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/admin/db";
import { isSameOriginWrite } from "@/lib/admin/request-security";
import { leadSubmissionSchema, validateLeadPhone } from "@/lib/lead-magnet";
import { getContactSettings } from "@/lib/lead-magnet-data";

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const NO_STORE = { "Cache-Control": "no-store, private" };

function getErrorCode(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("code" in error)) return undefined;
  return typeof error.code === "string" ? error.code : undefined;
}

async function consumeRateLimit(
  db: Awaited<ReturnType<typeof getDb>>,
  request: NextRequest
): Promise<{ count: number; windowStartedAt: string }> {
  const ip =
    request.headers.get("x-real-ip") ||
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unavailable";
  const secret =
    process.env.LEAD_RATE_LIMIT_SECRET ||
    process.env.DATABASE_URL;
  if (!secret) throw new Error("A rate-limit hashing secret is required.");

  const ipHash = createHmac("sha256", secret).update(ip).digest("hex");
  const now = new Date();
  const nowIso = now.toISOString();
  const windowCutoff = new Date(now.getTime() - RATE_WINDOW_MS).toISOString();
  const row = (
    await db.query(
      `INSERT INTO lead_submission_limits (ip_hash, window_started_at, request_count)
       VALUES ($1, $2, 1)
       ON CONFLICT (ip_hash) DO UPDATE SET
         request_count = CASE
           WHEN lead_submission_limits.window_started_at <= $3 THEN 1
           ELSE lead_submission_limits.request_count + 1
         END,
         window_started_at = CASE
           WHEN lead_submission_limits.window_started_at <= $3 THEN EXCLUDED.window_started_at
           ELSE lead_submission_limits.window_started_at
         END
       RETURNING request_count, window_started_at`,
      [ipHash, nowIso, windowCutoff]
    )
  ).rows[0];

  await db.query(
    "DELETE FROM lead_submission_limits WHERE window_started_at < $1",
    [new Date(now.getTime() - 24 * RATE_WINDOW_MS).toISOString()]
  );

  return {
    count: Number(row.request_count),
    windowStartedAt: String(row.window_started_at),
  };
}

export async function POST(request: NextRequest) {
  if (!isSameOriginWrite(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403, headers: NO_STORE });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400, headers: NO_STORE });
  }

  if (
    typeof body === "object" &&
    body !== null &&
    "website" in body &&
    typeof body.website === "string" &&
    body.website.trim()
  ) {
    return NextResponse.json({ error: "Unable to accept this request." }, { status: 400, headers: NO_STORE });
  }

  const parsed = leadSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the form fields and consent before submitting." },
      { status: 400, headers: NO_STORE }
    );
  }

  const phone = validateLeadPhone(parsed.data.countryCode, parsed.data.phoneNumber);
  if (!phone) {
    return NextResponse.json(
      { error: "Enter a valid phone number for the selected country." },
      { status: 400, headers: NO_STORE }
    );
  }

  const db = await getDb();
  const settings = await getContactSettings(db);
  if (!settings.popupEnabled) {
    return NextResponse.json({ error: "Lead requests are currently unavailable." }, { status: 403, headers: NO_STORE });
  }

  const rate = await consumeRateLimit(db, request);
  if (rate.count > RATE_LIMIT) {
    const retryAfter = Math.max(
      1,
      Math.ceil(
        (new Date(rate.windowStartedAt).getTime() + RATE_WINDOW_MS - Date.now()) / 1000
      )
    );
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: { ...NO_STORE, "Retry-After": String(retryAfter) } }
    );
  }

  const serviceId = parsed.data.serviceId === "other" ? null : Number(parsed.data.serviceId);
  let serviceLabel = "Other";
  if (serviceId !== null) {
    const service = (
      await db.query(
        `SELECT title FROM contents
         WHERE id = $1 AND content_type = 'SERVICE' AND status = 'PUBLISHED'
           AND visibility = 'PUBLIC' AND lang = $2`,
        [serviceId, parsed.data.language]
      )
    ).rows[0];
    if (!service) {
      return NextResponse.json(
        { error: "That service is no longer available. Refresh and choose another." },
        { status: 400, headers: NO_STORE }
      );
    }
    serviceLabel = String(service.title);
  }

  const now = new Date().toISOString();
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const inserted = (
      await client.query(
        `INSERT INTO leads (
           full_name, country_code, calling_code, phone_number, phone_e164,
           service_id, service_label, language, consent_at, created_at, updated_at
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         RETURNING id`,
        [
          parsed.data.fullName,
          phone.countryCode,
          phone.callingCode,
          phone.nationalNumber,
          phone.e164,
          serviceId,
          serviceLabel,
          parsed.data.language,
          now,
          now,
          now,
        ]
      )
    ).rows[0];
    const leadId = Number(inserted.id);
    await client.query(
      `INSERT INTO lead_activities (lead_id, action, details, created_at)
       VALUES ($1, 'LEAD_CREATED', 'Public lead request received.', $2)`,
      [leadId, now]
    );
    await client.query("COMMIT");
    return NextResponse.json({ success: true }, { status: 201, headers: NO_STORE });
  } catch (error) {
    await client.query("ROLLBACK");
    if (getErrorCode(error) === "23505") {
      return NextResponse.json(
        { error: "A request has already been received for this phone number." },
        { status: 409, headers: NO_STORE }
      );
    }
    console.error("Failed to save lead submission.", { code: getErrorCode(error) });
    return NextResponse.json(
      { error: "We could not save your request. Please try again later." },
      { status: 500, headers: NO_STORE }
    );
  } finally {
    client.release();
  }
}
