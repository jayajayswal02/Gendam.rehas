import { getDb } from "@/lib/admin/db";

type DbPool = Awaited<ReturnType<typeof getDb>>;
import { EN_CONTENT } from "@/lib/i18n/en";
import { HI_CONTENT } from "@/lib/i18n/hi";

export interface FaqItem {
  id: number;
  questionEn: string;
  answerEn: string;
  questionHi: string;
  answerHi: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

let tableEnsured = false;

export async function ensureFaqTable(db: DbPool) {
  if (tableEnsured) return;

  await db.query(`
    CREATE TABLE IF NOT EXISTS faqs (
      id SERIAL PRIMARY KEY,
      question_en TEXT NOT NULL,
      answer_en TEXT NOT NULL,
      question_hi TEXT NOT NULL DEFAULT '',
      answer_hi TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const countRes = await db.query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM faqs"
  );
  const count = Number(countRes.rows[0]?.count || "0");

  if (count === 0) {
    const enItems = EN_CONTENT.faq.items;
    const hiItems = HI_CONTENT.faq.items;
    for (let i = 0; i < enItems.length; i++) {
      const en = enItems[i];
      const hi = hiItems[i];
      await db.query(
        `INSERT INTO faqs (question_en, answer_en, question_hi, answer_hi, sort_order, is_active)
         VALUES ($1, $2, $3, $4, $5, TRUE)`,
        [
          en.question,
          en.answer,
          hi?.question || "",
          hi?.answer || "",
          i + 1,
        ]
      );
    }
  }

  tableEnsured = true;
}

function mapFaqRow(row: Record<string, unknown>): FaqItem {
  return {
    id: Number(row.id),
    questionEn: String(row.question_en || ""),
    answerEn: String(row.answer_en || ""),
    questionHi: String(row.question_hi || ""),
    answerHi: String(row.answer_hi || ""),
    sortOrder: Number(row.sort_order) || 0,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at ? String(row.created_at) : "",
    updatedAt: row.updated_at ? String(row.updated_at) : "",
  };
}

export async function getPublicFaqs(): Promise<FaqItem[]> {
  try {
    const db = await getDb();
    await ensureFaqTable(db);
    const result = await db.query(
      `SELECT id, question_en, answer_en, question_hi, answer_hi, sort_order, is_active, created_at, updated_at
       FROM faqs
       WHERE is_active = TRUE
       ORDER BY sort_order ASC, id ASC`
    );
    return result.rows.map(mapFaqRow);
  } catch {
    return [];
  }
}

export async function getAllFaqs(): Promise<FaqItem[]> {
  const db = await getDb();
  await ensureFaqTable(db);
  const result = await db.query(
    `SELECT id, question_en, answer_en, question_hi, answer_hi, sort_order, is_active, created_at, updated_at
     FROM faqs
     ORDER BY sort_order ASC, id ASC`
  );
  return result.rows.map(mapFaqRow);
}
