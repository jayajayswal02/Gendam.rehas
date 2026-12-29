import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb, logAdminActivity } from "@/lib/admin/db";
import { isSameOriginWrite } from "@/lib/admin/request-security";
import { ensureFaqTable } from "@/lib/faq";

const NO_STORE = { "Cache-Control": "no-store, private" };

const updateFaqSchema = z.object({
  questionEn: z.string().trim().min(3, "English question is required."),
  answerEn: z.string().trim().min(3, "English answer is required."),
  questionHi: z.string().trim().optional().default(""),
  answerHi: z.string().trim().optional().default(""),
  sortOrder: z.coerce.number().int().min(0).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  const faqId = Number(id);
  if (!Number.isInteger(faqId) || faqId <= 0) {
    return NextResponse.json(
      { error: "Invalid FAQ ID." },
      { status: 400, headers: NO_STORE }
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

  const parsed = updateFaqSchema.safeParse(body);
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
    `UPDATE faqs
     SET question_en = $1,
         answer_en = $2,
         question_hi = $3,
         answer_hi = $4,
         sort_order = $5,
         is_active = $6,
         updated_at = NOW()
     WHERE id = $7
     RETURNING id, question_en, answer_en, question_hi, answer_hi, sort_order, is_active, created_at, updated_at`,
    [questionEn, answerEn, questionHi, answerHi, sortOrder, isActive, faqId]
  );

  if (result.rows.length === 0) {
    return NextResponse.json(
      { error: "FAQ not found." },
      { status: 404, headers: NO_STORE }
    );
  }

  const row = result.rows[0];
  await logAdminActivity(
    auth.user.id,
    "UPDATE_FAQ",
    "FAQ",
    String(faqId),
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
    { headers: NO_STORE }
  );
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["ADMIN"]);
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

  const { id } = await context.params;
  const faqId = Number(id);
  if (!Number.isInteger(faqId) || faqId <= 0) {
    return NextResponse.json(
      { error: "Invalid FAQ ID." },
      { status: 400, headers: NO_STORE }
    );
  }

  const db = await getDb();
  await ensureFaqTable(db);

  const result = await db.query("DELETE FROM faqs WHERE id = $1 RETURNING id", [
    String(faqId),
  ]);
  if (result.rows.length === 0) {
    return NextResponse.json(
      { error: "FAQ not found." },
      { status: 404, headers: NO_STORE }
    );
  }

  await logAdminActivity(
    auth.user.id,
    "DELETE_FAQ",
    "FAQ",
    String(faqId),
    `Deleted FAQ #${faqId}`
  );

  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
