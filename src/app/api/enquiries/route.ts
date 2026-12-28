import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/admin/db";

const enquirySchema = z.object({
  type: z.enum(["contact", "feedback"]).optional().default("contact"),
  lang: z.enum(["en", "hi"]).optional().default("en"),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  category: z.string().trim().max(120).optional(),
  message: z.string().trim().min(10).max(2000),
});

export async function POST(req: NextRequest) {
  let isHindi = false;
  try {
    const body = await req.json();
    isHindi = body?.lang === "hi";
    const parsed = enquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: isHindi
            ? "कृपया दर्ज किए गए विवरण की जाँच करें और पुनः प्रयास करें।"
            : "Please review the highlighted fields and try again.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const referenceId = `GD-${Date.now().toString(36).toUpperCase().slice(-6)}`;

    // Persist the message for the Admin Contact Messages panel.
    const db = await getDb();
    await db.query(
      `INSERT INTO contact_messages (reference_id, name, email, topic, lang, message, status, admin_notes, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, 'UNREAD', '', $7)`,
      [
        referenceId,
        parsed.data.name,
        parsed.data.email,
        parsed.data.category ||
          (parsed.data.lang === "hi"
            ? "सामान्य सांस्कृतिक प्रश्न"
            : "General Cultural Question"),
        parsed.data.lang,
        parsed.data.message,
        new Date().toISOString(),
      ]
    );

    return NextResponse.json({
      success: true,
      referenceId,
      message:
        parsed.data.lang === "hi"
          ? "गेंडम (इल्मु गेंडम) से संपर्क करने के लिए धन्यवाद। आपका संदेश प्राप्त हो गया है।"
          : "Thank you for contacting GENDAM (Ilmu Gendam). Your message has been received.",
      received: {
        type: parsed.data.type,
        name: parsed.data.name,
        email: parsed.data.email,
      },
    });
  } catch {
    return NextResponse.json(
      {
        error: isHindi
          ? "अभी आपका संदेश संसाधित नहीं किया जा सका। कृपया पुनः प्रयास करें।"
          : "Unable to process your submission right now. Please try again.",
      },
      { status: 400 }
    );
  }
}
