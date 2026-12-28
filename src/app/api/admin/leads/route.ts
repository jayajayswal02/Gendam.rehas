import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getDb } from "@/lib/admin/db";
import { buildLeadWhere, parseLeadFilters } from "@/lib/admin/leads";
import { LEAD_STATUSES } from "@/lib/lead-magnet";

const NO_STORE = { "Cache-Control": "no-store, private" };

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(["ADMIN", "EDITOR"]);
  if ("error" in auth) {
    auth.error.headers.set("Cache-Control", "no-store, private");
    return auth.error;
  }

  const params = request.nextUrl.searchParams;
  const filters = parseLeadFilters(params);
  if (!filters) {
    return NextResponse.json({ error: "Invalid lead status filter." }, { status: 400, headers: NO_STORE });
  }

  const page = Math.max(1, Math.min(1_000_000, Number(params.get("page")) || 1));
  const pageSize = Math.max(1, Math.min(100, Number(params.get("pageSize")) || 20));
  const sortKey = params.get("sort") || "createdAt";
  const sortColumns: Record<string, string> = {
    createdAt: "created_at",
    fullName: "full_name",
    status: "status",
    service: "service_label",
  };
  const sortColumn = sortColumns[sortKey];
  const direction = params.get("direction") === "asc" ? "ASC" : "DESC";
  if (!sortColumn) {
    return NextResponse.json({ error: "Invalid sort field." }, { status: 400, headers: NO_STORE });
  }

  const db = await getDb();
  const { clause, values } = buildLeadWhere(filters);
  const offset = (page - 1) * pageSize;
  const [result, countResult, statsResult] = await Promise.all([
    db.query(
      `SELECT id, full_name, country_code, calling_code, phone_number, phone_e164,
              service_id, service_label, status, language, created_at, updated_at
       FROM leads ${clause}
       ORDER BY ${sortColumn} ${direction}, id DESC
       LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      [...values, pageSize, offset]
    ),
    db.query(`SELECT COUNT(*) AS total FROM leads ${clause}`, values),
    db.query(
      `SELECT COUNT(*) AS total,
              COUNT(*) FILTER (WHERE status = 'NEW') AS new,
              COUNT(*) FILTER (WHERE status = 'CONTACTED') AS contacted,
              COUNT(*) FILTER (WHERE status = 'CONVERTED') AS converted
       FROM leads`,
      []
    ),
  ]);

  return NextResponse.json(
    {
      leads: result.rows,
      total: Number(countResult.rows[0]?.total || 0),
      page,
      pageSize,
      statuses: LEAD_STATUSES,
      canDelete: auth.user.role === "ADMIN",
      stats: {
        total: Number(statsResult.rows[0]?.total || 0),
        new: Number(statsResult.rows[0]?.new || 0),
        contacted: Number(statsResult.rows[0]?.contacted || 0),
        converted: Number(statsResult.rows[0]?.converted || 0),
      },
    },
    { headers: NO_STORE }
  );
}
