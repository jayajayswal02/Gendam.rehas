import type { Pool } from "@neondatabase/serverless";
import { z } from "zod";
import {
  contactSettingsDefaults,
  type ContactSettings,
} from "@/lib/lead-magnet";
import { SITE_EMAIL, SITE_PHONE_LINK } from "@/lib/site-contact";

const LEGACY_EMAIL = "info@gendamtraditions.com";
const LEGACY_PHONE = "+919865456789";

export async function getContactSettings(db: Pool): Promise<ContactSettings> {
  const row = (
    await db.query(
      `SELECT whatsapp_number, email, whatsapp_message, whatsapp_enabled,
              email_enabled, popup_enabled, popup_delay_seconds
       FROM lead_contact_settings WHERE id = 1`,
      []
    )
  ).rows[0];

  if (!row) {
    const configuredEmail = (
      await db.query(
        "SELECT value FROM site_settings WHERE key = $1",
        ["contactEmail"]
      )
    ).rows[0]?.value;
    const email = String(configuredEmail || "").trim();
    return {
      ...contactSettingsDefaults,
      email: z.string().email().safeParse(email).success
        ? email
        : contactSettingsDefaults.email,
    };
  }

  return {
    whatsappNumber:
      String(row.whatsapp_number || "") === LEGACY_PHONE ||
      !String(row.whatsapp_number || "").trim()
        ? SITE_PHONE_LINK
        : String(row.whatsapp_number || ""),
    email:
      String(row.email || "") === LEGACY_EMAIL ||
      !String(row.email || "").trim()
        ? SITE_EMAIL
        : String(row.email || ""),
    whatsappMessage: String(row.whatsapp_message || ""),
    whatsappEnabled: Boolean(row.whatsapp_enabled),
    emailEnabled: Boolean(row.email_enabled),
    popupEnabled: Boolean(row.popup_enabled),
    popupDelaySeconds: Number(row.popup_delay_seconds),
  };
}
