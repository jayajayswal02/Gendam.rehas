import { z } from "zod";

export const ROLE_VALUES = ["ADMIN", "EDITOR", "VIEWER", "USER"] as const;
export type UserRole = (typeof ROLE_VALUES)[number];

export const STATUS_VALUES = ["ACTIVE", "INACTIVE"] as const;
export type AccountStatus = (typeof STATUS_VALUES)[number];

export const CONTENT_STATUS_VALUES = ["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"] as const;
export type ContentStatus = (typeof CONTENT_STATUS_VALUES)[number];

export const VISIBILITY_VALUES = ["PUBLIC", "PRIVATE", "UNLISTED"] as const;
export type ContentVisibility = (typeof VISIBILITY_VALUES)[number];

export const LANG_VALUES = ["en", "hi"] as const;
export type ContentLang = (typeof LANG_VALUES)[number];

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const userCreateSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
  email: z.string().trim().email("Enter a valid email address.").max(160),
  password: z.string().min(8, "Password must be at least 8 characters.").max(100),
  role: z.enum(ROLE_VALUES).default("USER"),
  status: z.enum(STATUS_VALUES).default("ACTIVE"),
  preferredLang: z.enum(LANG_VALUES).default("en"),
});

export const userUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().max(160).optional(),
  role: z.enum(ROLE_VALUES).optional(),
  status: z.enum(STATUS_VALUES).optional(),
  preferredLang: z.enum(LANG_VALUES).optional(),
  password: z.string().min(8).max(100).optional().or(z.literal("")),
});

export const categorySchema = z.object({
  nameEn: z.string().trim().min(2, "English name is required.").max(80),
  nameHi: z.string().trim().min(2, "Hindi name is required.").max(80),
  slug: z.string().trim().min(2, "Slug is required.").max(100),
  description: z.string().trim().max(400).optional().default(""),
  status: z.enum(STATUS_VALUES).default("ACTIVE"),
});

export const contentSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(180),
  slug: z.string().trim().min(2, "Slug is required.").max(200),
  lang: z.enum(LANG_VALUES),
  contentType: z.enum(["ARTICLE", "PAGE", "SERVICE"]).default("ARTICLE"),
  categoryId: z.number().int().positive().nullable().optional(),
  excerpt: z.string().trim().max(500).optional().default(""),
  bodyHtml: z.string().optional().default(""),
  featuredImage: z.string().trim().max(400).optional().default(""),
  featuredImageAlt: z.string().trim().max(200).optional().default(""),
  status: z.enum(CONTENT_STATUS_VALUES).default("DRAFT"),
  featured: z.boolean().optional().default(false),
  tags: z.string().trim().max(400).optional().default(""),
  authorName: z.string().trim().max(120).optional().default(""),
  seoTitle: z.string().trim().max(160).optional().default(""),
  seoDescription: z.string().trim().max(320).optional().default(""),
  seoKeywords: z.string().trim().max(400).optional().default(""),
  canonicalUrl: z.string().trim().max(400).optional().default(""),
  ogTitle: z.string().trim().max(160).optional().default(""),
  ogDescription: z.string().trim().max(320).optional().default(""),
  ogImage: z.string().trim().max(400).optional().default(""),
  noIndex: z.boolean().optional().default(false),
  visibility: z.enum(VISIBILITY_VALUES).optional().default("PUBLIC"),
  publishedAt: z.string().trim().nullable().optional(),
  scheduledAt: z.string().trim().nullable().optional(),
  wordCount: z.number().int().min(0).optional(),
  readingTime: z.number().int().min(0).optional(),
});

export const tagSchema = z.object({
  nameEn: z.string().trim().min(1, "English tag name is required.").max(60),
  nameHi: z.string().trim().min(1, "Hindi tag name is required.").max(60),
  slug: z.string().trim().min(1, "Slug is required.").max(80),
  description: z.string().trim().max(300).optional().default(""),
});

export const commentStatusSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "SPAM"]),
});

export const messageUpdateSchema = z.object({
  status: z.enum(["UNREAD", "READ", "REPLIED", "ARCHIVED"]).optional(),
  adminNotes: z.string().trim().max(1000).optional(),
});

export const seoUpdateSchema = z.object({
  route: z.string().trim().min(1).max(160),
  lang: z.enum(LANG_VALUES),
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().min(5).max(320),
  keywords: z.string().trim().max(400).optional().default(""),
  ogImage: z.string().trim().max(400).optional().default(""),
  noIndex: z.boolean().optional().default(false),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  bio: z.string().trim().max(400).optional().default(""),
  currentPassword: z.string().optional().default(""),
  newPassword: z.string().optional().default(""),
});

export const settingsUpdateSchema = z.record(z.string(), z.string().max(2000));
