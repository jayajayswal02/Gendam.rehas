import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/admin/db";

function getIp(request: NextRequest): string {
  return (
    request.headers.get("x-real-ip") ||
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unavailable"
  );
}

function getBrowser(userAgent: string): string {
  const edge = userAgent.match(/Edg(?:e|A|iOS)?\/([\d.]+)/);
  if (edge) return `Edge ${edge[1]}`;
  const samsung = userAgent.match(/SamsungBrowser\/([\d.]+)/);
  if (samsung) return `Samsung Internet ${samsung[1]}`;
  const opera = userAgent.match(/(?:OPR|Opera)\/([\d.]+)/);
  if (opera) return `Opera ${opera[1]}`;
  const firefox = userAgent.match(/Firefox\/([\d.]+)/);
  if (firefox) return `Firefox ${firefox[1]}`;
  const chrome = userAgent.match(/(?:Chrome|CriOS)\/([\d.]+)/);
  if (chrome) return `Chrome ${chrome[1]}`;
  const safari = userAgent.match(/Version\/([\d.]+).*Safari\//);
  if (safari) return `Safari ${safari[1]}`;
  return "Other";
}

function getDeviceType(userAgent: string): string {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk/.test(ua)) return "tablet";
  if (/iphone|ipod|android.*mobile|mobile/.test(ua)) return "phone";
  if (/android/.test(ua)) return "tablet";
  if (/windows|macintosh|linux/.test(ua)) return "laptop";
  return "unknown";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const clickType = String(body?.type || "").toUpperCase();
    if (clickType !== "WHATSAPP" && clickType !== "EMAIL") {
      return NextResponse.json({ error: "Invalid contact click type." }, { status: 400 });
    }
    const path = String(body?.path || "/");
    const safePath = path.startsWith("/") ? path.slice(0, 300) : "/";
    const userAgent = request.headers.get("user-agent") || "";
    const db = await getDb();
    await db.query(
      `INSERT INTO contact_clicks
        (click_type, ip_address, browser, device_type, user_agent, path, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        clickType,
        getIp(request),
        getBrowser(userAgent),
        getDeviceType(userAgent),
        userAgent.slice(0, 500),
        safePath,
        new Date().toISOString(),
      ],
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact click tracking failed:", error);
    return NextResponse.json({ error: "Could not track contact click." }, { status: 500 });
  }
}
