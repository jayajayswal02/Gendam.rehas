import { LEAD_STATUSES, type LeadStatus } from "@/lib/lead-magnet";

export interface LeadFilters {
  search: string;
  status: LeadStatus | "ALL";
}

export function parseLeadFilters(params: URLSearchParams): LeadFilters | null {
  const status = params.get("status") || "ALL";
  if (status !== "ALL" && !LEAD_STATUSES.includes(status as LeadStatus)) return null;

  return {
    search: (params.get("search") || "").trim().slice(0, 100),
    status: status as LeadStatus | "ALL",
  };
}

export function buildLeadWhere(filters: LeadFilters): {
  clause: string;
  values: string[];
} {
  const conditions: string[] = [];
  const values: string[] = [];

  if (filters.status !== "ALL") {
    values.push(filters.status);
    conditions.push(`status = $${values.length}`);
  }
  if (filters.search) {
    values.push(`%${filters.search}%`);
    const position = values.length;
    conditions.push(
      `(full_name ILIKE $${position} OR phone_e164 ILIKE $${position} OR service_label ILIKE $${position})`
    );
  }

  return {
    clause: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "",
    values,
  };
}

export function csvCell(value: unknown): string {
  let text = String(value ?? "");
  if (/^[\s\u0000-\u001f]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}
