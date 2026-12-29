import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") || "";
  if (!/^[A-Za-z0-9_-]+$/.test(id)) {
    return NextResponse.json({ error: "Invalid image ID." }, { status: 400 });
  }

  const response = await fetch(
    `https://lh3.googleusercontent.com/d/${id}=w1600`,
    { cache: "force-cache" },
  );
  if (!response.ok) {
    return NextResponse.json({ error: "Image unavailable." }, { status: 502 });
  }

  const bytes = await response.arrayBuffer();
  return new NextResponse(bytes, {
    headers: {
      "Content-Type": response.headers.get("content-type") || "image/webp",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
