import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { isSameOriginWrite } from "@/lib/admin/request-security";
import { ensureFaqTable, getAllFaqs } from "@/lib/faq";

const NO_STORE = { "Cache-Control": "no-store, private" };

const faqSchema = z.object({
  questionEn: z.string().trim().min(3, "English question is required."),
  answerEn: z.string().trim().min(3, "English answer is required."),
  questionHi: z.string().trim().optional().default(""),
  answerHi: z.string().trim().optional().default(""),
  sortOrder: z.coerce.number().int().min(0).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export async function GET() {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) {
    auth.error.headers.set("Cache-Control", "no-store, private");
    return auth.error;
  }

  const faqs = await getAllFaqs();
  return NextResponse.json({ faqs }, { headers: NO_STORE });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) {
    auth.error.headers.set("Cache-Control", "no-store, private");
    return auth.error;
  }
  if (!isSameOriginWrite(request)) {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403, headers: NO_STORE }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400, headers: NO_STORE }
    );
  }

  const parsed = faqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid FAQ payload." },
      { status: 400, headers: NO_STORE }
    );
  }

  const db = await getDb();
  await ensureFaqTable(db);

  const { questionEn, answerEn, questionHi, answerHi, sortOrder, isActive } =
    parsed.data;

  const result = await db.query(
    `INSERT INTO faqs (question_en, answer_en, question_hi, answer_hi, sort_order, is_active)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, question_en, answer_en, question_hi, answer_hi, sort_order, is_active, created_at, updated_at`,
    [questionEn, answerEn, questionHi, answerHi, sortOrder, isActive]
  );

  const row = result.rows[0];
  await logAdminActivity(
    auth.user.id,
    "CREATE_FAQ",
    "FAQ",
    String(row.id),
    questionEn
  );

  return NextResponse.json(
    {
      faq: {
        id: Number(row.id),
        questionEn: String(row.question_en),
        answerEn: String(row.answer_en),
        questionHi: String(row.question_hi || ""),
        answerHi: String(row.answer_hi || ""),
        sortOrder: Number(row.sort_order) || 0,
        isActive: Boolean(row.is_active),
        createdAt: String(row.created_at),
        updatedAt: String(row.updated_at),
      },
    },
    { status: 201, headers: NO_STORE }
  );
}
