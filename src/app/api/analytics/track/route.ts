import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/admin/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const route = String(body?.route || "/").slice(0, 200);
    if (route.startsWith("/admin") || route.startsWith("/api")) {
      return NextResponse.json({ ignored: true });
    }
    const lang = body?.lang === "hi" ? "hi" : "en";
    const ref = String(body?.referrer || "").toLowerCase();
    let source = "Direct";
    if (ref.includes("google.") || ref.includes("bing.") || ref.includes("duckduckgo.")) {
      source = "Organic Search";
    } else if (
      ref.includes("facebook.") ||
      ref.includes("instagram.") ||
      ref.includes("youtube.") ||
      ref.includes("t.co") ||
      ref.includes("x.com")
    ) {
      source = "Social Media";
    } else if (ref && !ref.includes("localhost")) {
      source = "Referral";
    }

    const db = await getDb();
    await db.query(
      `INSERT INTO page_views (route, lang, source, viewed_at) VALUES ($1, $2, $3, $4)`,
      [route, lang, source, new Date().toISOString()]
    );

    // Increment content view count if viewing a blog slug
    if (route.includes("/blog/")) {
      const slug = route.split("/blog/")[1]?.split("?")[0]?.split("/")[0];
      if (slug) {
        await db.query(
          "UPDATE contents SET views = views + 1 WHERE slug = $1 AND lang = $2",
          [slug, lang]
        );
      }
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
