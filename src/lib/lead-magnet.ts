import {
  getCountryCallingCode,
  isSupportedCountry,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js/max";
import { z } from "zod";
import { SITE_EMAIL, SITE_PHONE_LINK } from "@/lib/site-contact";

export const LEAD_STATUSES = [
  "NEW",
  "CONTACTED",
  "INTERESTED",
  "FOLLOW_UP",
  "CONVERTED",
  "NOT_INTERESTED",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

const personNameSchema = z
  .string()
  .trim()
  .min(2, "Enter your full name.")
  .max(100, "Name must be 100 characters or fewer.")
  .regex(/^[\p{L}\p{M}][\p{L}\p{M}\s.'’\-]*$/u, "Enter a valid name.")
  .refine((value) => (value.match(/\p{L}/gu) || []).length >= 2, "Enter a valid full name.");

export const leadSubmissionSchema = z.object({
  fullName: personNameSchema,
  countryCode: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/),
  phoneNumber: z.string().trim().min(4).max(30),
  serviceId: z
    .string()
    .trim()
    .regex(/^(other|[1-9]\d{0,9})$/)
    .refine(
      (value) => value === "other" || Number(value) <= 2_147_483_647,
      "Choose a valid service."
    ),
  language: z.enum(["en", "hi"]),
  website: z.string().trim().max(200).optional().default(""),
});

export const leadStatusSchema = z.object({
  status: z.enum(LEAD_STATUSES),
});

export const leadNoteSchema = z.object({
  note: z.string().trim().min(1).max(2000),
});

export interface LeadPhoneDetails {
  countryCode: CountryCode;
  callingCode: string;
  nationalNumber: string;
  e164: string;
}

export function validateLeadPhone(
  countryCode: string,
  phoneNumber: string
): LeadPhoneDetails | null {
  const normalizedCountry = countryCode.toUpperCase();
  if (!isSupportedCountry(normalizedCountry)) return null;

  const country = normalizedCountry as CountryCode;
  const parsed = parsePhoneNumberFromString(phoneNumber, country);
  if (!parsed?.isValid() || parsed.country !== country) return null;

  return {
    countryCode: country,
    callingCode: `+${getCountryCallingCode(country)}`,
    nationalNumber: parsed.formatNational(),
    e164: parsed.number,
  };
}

export function normalizeInternationalPhone(phoneNumber: string): string | null {
  const parsed = parsePhoneNumberFromString(phoneNumber);
  return parsed?.isValid() ? parsed.number : null;
}

export interface ContactSettings {
  whatsappNumber: string;
  email: string;
  whatsappMessage: string;
  whatsappEnabled: boolean;
  emailEnabled: boolean;
  popupEnabled: boolean;
  popupDelaySeconds: number;
}

export const contactSettingsDefaults: ContactSettings = {
  whatsappNumber: SITE_PHONE_LINK,
  email: SITE_EMAIL,
  whatsappMessage: "",
  whatsappEnabled: false,
  emailEnabled: true,
  popupEnabled: true,
  popupDelaySeconds: 30,
};

export const contactSettingsSchema = z
  .object({
    whatsappNumber: z.string().trim().max(32),
    email: z
      .string()
      .trim()
      .max(254)
      .refine((value) => value === "" || z.string().email().safeParse(value).success),
    whatsappMessage: z.string().trim().max(300),
    whatsappEnabled: z.boolean(),
    emailEnabled: z.boolean(),
    popupEnabled: z.boolean(),
    popupDelaySeconds: z.number().int().min(5).max(3600),
  })
  .superRefine((settings, context) => {
    if (
      (settings.whatsappEnabled || settings.whatsappNumber) &&
      !normalizeInternationalPhone(settings.whatsappNumber)
    ) {
      context.addIssue({
        code: "custom",
        path: ["whatsappNumber"],
        message: "Enter a valid international WhatsApp number before enabling it.",
      });
    }
    if (settings.emailEnabled && !settings.email) {
      context.addIssue({
        code: "custom",
        path: ["email"],
        message: "Enter a contact email before enabling email contact.",
      });
    }
  });
