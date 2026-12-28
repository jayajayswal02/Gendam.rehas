import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb } from "@/lib/admin/db";
import { buildLeadWhere, csvCell, parseLeadFilters } from "@/lib/admin/leads";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) {
    auth.error.headers.set("Cache-Control", "no-store, private");
    return auth.error;
  }

  const filters = parseLeadFilters(request.nextUrl.searchParams);
  if (!filters) {
    return NextResponse.json({ error: "Invalid lead status filter." }, { status: 400 });
  }
  const { clause, values } = buildLeadWhere(filters);
  const db = await getDb();
  const { rows } = await db.query(
    `SELECT full_name, country_code, calling_code, phone_number, service_label,
            status, language, created_at
     FROM leads ${clause} ORDER BY created_at DESC, id DESC`,
    values
  );
  const headings = [
    "Name",
    "Country",
    "Calling code",
    "Phone",
    "Service",
    "Status",
    "Language",
    "Submitted at",
  ];
  const csv = [
    headings.map(csvCell).join(","),
    ...rows.map((row) =>
      [
        row.full_name,
        row.country_code,
        row.calling_code,
        row.phone_number,
        row.service_label,
        row.status,
        row.language,
        row.created_at,
      ]
        .map(csvCell)
        .join(",")
    ),
  ].join("\r\n");
  return new NextResponse(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="gendam-leads.csv"',
      "Cache-Control": "no-store, private",
    },
  });
}
