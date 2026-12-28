import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { isSameOriginWrite } from "@/lib/admin/request-security";
import { getContactSettings } from "@/lib/lead-magnet-data";
import {
  contactSettingsSchema,
  normalizeInternationalPhone,
} from "@/lib/lead-magnet";

const NO_STORE = { "Cache-Control": "no-store, private" };

export async function GET() {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) {
    auth.error.headers.set("Cache-Control", "no-store, private");
    return auth.error;
  }
  const db = await getDb();
  return NextResponse.json({ settings: await getContactSettings(db) }, { headers: NO_STORE });
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi(["ADMIN"]);
  if ("error" in auth) {
    auth.error.headers.set("Cache-Control", "no-store, private");
    return auth.error;
  }
  if (!isSameOriginWrite(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403, headers: NO_STORE });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400, headers: NO_STORE });
  }
  const parsed = contactSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid contact settings." },
      { status: 400, headers: NO_STORE }
    );
  }

  const settings = {
    ...parsed.data,
    whatsappNumber: parsed.data.whatsappNumber
      ? normalizeInternationalPhone(parsed.data.whatsappNumber) || ""
      : "",
    email: parsed.data.email.toLowerCase(),
  };
  const db = await getDb();
  const now = new Date().toISOString();
  await db.query(
    `INSERT INTO lead_contact_settings (
       id, whatsapp_number, email, whatsapp_message, whatsapp_enabled,
       email_enabled, popup_enabled, popup_delay_seconds, updated_at
     ) VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (id) DO UPDATE SET
       whatsapp_number = EXCLUDED.whatsapp_number,
       email = EXCLUDED.email,
       whatsapp_message = EXCLUDED.whatsapp_message,
       whatsapp_enabled = EXCLUDED.whatsapp_enabled,
       email_enabled = EXCLUDED.email_enabled,
       popup_enabled = EXCLUDED.popup_enabled,
       popup_delay_seconds = EXCLUDED.popup_delay_seconds,
       updated_at = EXCLUDED.updated_at`,
    [
      settings.whatsappNumber,
      settings.email,
      settings.whatsappMessage,
      settings.whatsappEnabled,
      settings.emailEnabled,
      settings.popupEnabled,
      settings.popupDelaySeconds,
      now,
    ]
  );
  await logAdminActivity(auth.user.id, auth.user.name, "UPDATED", "Contact Settings", "Lead Magnet");
  return NextResponse.json(
    { settings: await getContactSettings(db) },
    { headers: NO_STORE }
  );
}
