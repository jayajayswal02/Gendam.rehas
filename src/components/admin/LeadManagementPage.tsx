"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  MessageCircle,
  Phone,
  Search,
  Trash2,
  UserRound,
} from "lucide-react";
import { useToast } from "@/components/admin/ui/ToastProvider";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/lead-magnet";
import styles from "./LeadManagementPage.module.css";

interface LeadRow {
  id: number;
  full_name: string;
  country_code: string;
  calling_code: string;
  phone_number: string;
  phone_e164: string;
  service_id: number | null;
  service_label: string;
  status: LeadStatus;
  language: string;
  created_at: string;
  updated_at: string;
}

interface LeadNote {
  id: number;
  note: string;
  created_at: string;
  updated_at: string;
  created_by_name?: string | null;
}

interface LeadActivity {
  id: number;
  action: string;
  details: string;
  created_at: string;
  actor_name?: string | null;
}

interface LeadDetails {
  lead: LeadRow;
  notes: LeadNote[];
  activities: LeadActivity[];
}

interface LeadResponse {
  leads: LeadRow[];
  total: number;
  page: number;
  pageSize: number;
  stats: { total: number; new: number; contacted: number; converted: number };
  canDelete: boolean;
}

const STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  INTERESTED: "Interested",
  FOLLOW_UP: "Follow-up",
  CONVERTED: "Converted",
  NOT_INTERESTED: "Not interested",
};

const PAGE_SIZE = 20;

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getWhatsAppHref(phone: string): string {
  return `https://wa.me/${phone.replace(/\D/g, "")}`;
}

async function readError(response: Response, fallback: string): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string };
    return data.error || fallback;
  } catch {
    return fallback;
  }
}

export default function LeadManagementPage() {
  const { toast } = useToast();
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [stats, setStats] = useState<LeadResponse["stats"]>({
    total: 0,
    new: 0,
    contacted: 0,
    converted: 0,
  });
  const [total, setTotal] = useState(0);
  const [canDelete, setCanDelete] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "ALL">("ALL");
  const [sort, setSort] = useState("createdAt");
  const [direction, setDirection] = useState<"asc" | "desc">("desc");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [selected, setSelected] = useState<LeadDetails | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [noteInput, setNoteInput] = useState("");
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [savingNote, setSavingNote] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<LeadRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      search,
      status: statusFilter,
      page: String(page),
      pageSize: String(PAGE_SIZE),
      sort,
      direction,
    });
    try {
      const response = await fetch(`/api/admin/leads?${params}`, { cache: "no-store" });
      if (!response.ok) {
        toast(await readError(response, "Could not load leads."), "error");
        return;
      }
      const data = (await response.json()) as LeadResponse;
      setLeads(data.leads);
      setTotal(data.total);
      setStats(data.stats);
      setCanDelete(data.canDelete);
    } catch {
      toast("Could not load leads. Check your connection and try again.", "error");
    } finally {
      setLoading(false);
    }
  }, [direction, page, search, sort, statusFilter, toast]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadLeads(), 180);
    return () => window.clearTimeout(timer);
  }, [loadLeads]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadDetails = async (id: number) => {
    setDetailLoading(true);
    try {
      const response = await fetch(`/api/admin/leads/${id}`, { cache: "no-store" });
      if (!response.ok) {
        toast(await readError(response, "Could not load lead details."), "error");
        return;
      }
      setSelected((await response.json()) as LeadDetails);
      setNoteInput("");
      setEditingNoteId(null);
    } catch {
      toast("Could not load lead details.", "error");
    } finally {
      setDetailLoading(false);
    }
  };

  const updateStatus = async (lead: LeadRow, status: LeadStatus) => {
    setUpdatingId(lead.id);
    try {
      const response = await fetch(`/api/admin/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        toast(await readError(response, "Could not update lead status."), "error");
        return;
      }
      toast("Lead status updated.", "success");
      await loadLeads();
      if (selected?.lead.id === lead.id) await loadDetails(lead.id);
    } catch {
      toast("Could not update lead status.", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const saveNote = async () => {
    if (!selected || !noteInput.trim()) return;
    setSavingNote(true);
    try {
      const path = editingNoteId
        ? `/api/admin/leads/${selected.lead.id}/notes/${editingNoteId}`
        : `/api/admin/leads/${selected.lead.id}/notes`;
      const response = await fetch(path, {
        method: editingNoteId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: noteInput }),
      });
      if (!response.ok) {
        toast(await readError(response, "Could not save the note."), "error");
        return;
      }
      toast(editingNoteId ? "Note updated." : "Note added.", "success");
      setNoteInput("");
      setEditingNoteId(null);
      await loadDetails(selected.lead.id);
    } catch {
      toast("Could not save the note.", "error");
    } finally {
      setSavingNote(false);
    }
  };

  const deleteNote = async (note: LeadNote) => {
    if (!selected || !window.confirm("Delete this internal note?")) return;
    try {
      const response = await fetch(
        `/api/admin/leads/${selected.lead.id}/notes/${note.id}`,
        { method: "DELETE" }
      );
      if (!response.ok) {
        toast(await readError(response, "Could not delete the note."), "error");
        return;
      }
      toast("Note deleted.", "success");
      await loadDetails(selected.lead.id);
    } catch {
      toast("Could not delete the note.", "error");
    }
  };

  const deleteLead = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/leads/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        toast(await readError(response, "Could not delete the lead."), "error");
        return;
      }
      toast("Lead deleted.", "success");
      if (selected?.lead.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
      await loadLeads();
    } catch {
      toast("Could not delete the lead.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const toggleSort = (field: string) => {
    if (sort === field) setDirection((current) => (current === "asc" ? "desc" : "asc"));
    else {
      setSort(field);
      setDirection("asc");
    }
    setPage(1);
  };

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>Rehas Gendam · ADMINISTRATION</p>
          <h1>Lead Magnet</h1>
          <p>Review enquiries and track each lead through your follow-up process.</p>
        </div>
        <a
          className={styles.exportButton}
          href={`/api/admin/leads/export?${new URLSearchParams({ search, status: statusFilter })}`}
        >
          <Download aria-hidden="true" />
          Export CSV
        </a>
      </header>

      <section className={styles.stats} aria-label="Lead totals">
        <StatCard label="Total leads" value={stats.total} />
        <StatCard label="New leads" value={stats.new} />
        <StatCard label="Contacted" value={stats.contacted} />
        <StatCard label="Converted" value={stats.converted} />
      </section>

      <section className={styles.panel}>
        <div className={styles.filters}>
          <label className={styles.searchBox}>
            <Search aria-hidden="true" />
            <span className={styles.visuallyHidden}>Search leads</span>
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search name, phone, or service"
            />
          </label>
          <label className={styles.visuallyHidden} htmlFor="lead-status-filter">Filter by status</label>
          <select
            id="lead-status-filter"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as LeadStatus | "ALL");
              setPage(1);
            }}
          >
            <option value="ALL">All statuses</option>
            {LEAD_STATUSES.map((status) => (
              <option key={status} value={status}>{STATUS_LABELS[status]}</option>
            ))}
          </select>
          <label className={styles.visuallyHidden} htmlFor="lead-sort">Sort leads</label>
          <select
            id="lead-sort"
            value={sort}
            onChange={(event) => {
              setSort(event.target.value);
              setPage(1);
            }}
          >
            <option value="createdAt">Submission date</option>
            <option value="fullName">Name</option>
            <option value="status">Status</option>
            <option value="service">Service</option>
          </select>
        </div>

        <div className={styles.tableScroller}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>
                  <button type="button" onClick={() => toggleSort("fullName")}>
                    Lead <SortIcon active={sort === "fullName"} direction={direction} />
                  </button>
                </th>
                <th>Phone</th>
                <th>Service</th>
                <th>Status</th>
                <th>
                  <button type="button" onClick={() => toggleSort("createdAt")}>
                    Submitted <SortIcon active={sort === "createdAt"} direction={direction} />
                  </button>
                </th>
                <th><span className={styles.visuallyHidden}>Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className={styles.emptyState} colSpan={6}>Loading leads…</td></tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td className={styles.emptyState} colSpan={6}>
                    <UserRound aria-hidden="true" />
                    <strong>No leads found</strong>
                    <span>New enquiries will appear here when visitors submit the form.</span>
                  </td>
                </tr>
              ) : leads.map((lead) => (
                <tr key={lead.id}>
                  <td>
                    <button
                      type="button"
                      className={styles.leadLink}
                      onClick={() => void loadDetails(lead.id)}
                    >
                      {lead.full_name}
                    </button>
                    <span className={styles.secondaryText}>
                      {lead.country_code} · {lead.language.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <a className={styles.phoneLink} href={`tel:${lead.phone_e164}`}>
                      {lead.calling_code} {lead.phone_number}
                    </a>
                  </td>
                  <td>{lead.service_label}</td>
                  <td>
                    <label className={styles.visuallyHidden} htmlFor={`status-${lead.id}`}>
                      Status for {lead.full_name}
                    </label>
                    <select
                      id={`status-${lead.id}`}
                      className={`${styles.statusSelect} ${styles[`status${lead.status}`]}`}
                      value={lead.status}
                      disabled={updatingId === lead.id}
                      onChange={(event) => void updateStatus(lead, event.target.value as LeadStatus)}
                    >
                      {LEAD_STATUSES.map((status) => (
                        <option key={status} value={status}>{STATUS_LABELS[status]}</option>
                      ))}
                    </select>
                  </td>
                  <td className={styles.dateCell}>{formatDate(lead.created_at)}</td>
                  <td>
                    <div className={styles.rowActions}>
                      <a
                        className={styles.iconButton}
                        href={`tel:${lead.phone_e164}`}
                        aria-label={`Call ${lead.full_name}`}
                        title="Call"
                      >
                        <Phone aria-hidden="true" />
                      </a>
                      <a
                        className={styles.iconButton}
                        href={getWhatsAppHref(lead.phone_e164)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`WhatsApp ${lead.full_name}`}
                        title="WhatsApp"
                      >
                        <MessageCircle aria-hidden="true" />
                      </a>
                      <button
                        className={styles.iconButton}
                        type="button"
                        onClick={() => void loadDetails(lead.id)}
                        aria-label={`View ${lead.full_name}`}
                        title="View details"
                      >
                        <Eye aria-hidden="true" />
                      </button>
                      {canDelete && (
                        <button
                          className={`${styles.iconButton} ${styles.deleteIcon}`}
                          type="button"
                          onClick={() => setDeleteTarget(lead)}
                          aria-label={`Delete ${lead.full_name}`}
                          title="Delete lead"
                        >
                          <Trash2 aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <footer className={styles.pagination}>
          <span>{total === 0 ? "No records" : `${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, total)} of ${total} leads`}</span>
          <div>
            <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)}>
              Previous
            </button>
            <span>Page {page} of {totalPages}</span>
            <button type="button" disabled={page >= totalPages || loading} onClick={() => setPage((value) => value + 1)}>
              Next
            </button>
          </div>
        </footer>
      </section>

      {selected && (
        <div
          className={styles.dialogBackdrop}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="lead-detail-title">
            <header className={styles.dialogHeader}>
              <div>
                <p className={styles.eyebrow}>LEAD DETAILS</p>
                <h2 id="lead-detail-title">{selected.lead.full_name}</h2>
                <p>{selected.lead.calling_code} {selected.lead.phone_number} · {selected.lead.service_label}</p>
              </div>
              <button type="button" className={styles.closeButton} onClick={() => setSelected(null)} aria-label="Close details">×</button>
            </header>
            <div className={styles.dialogBody}>
              {detailLoading ? (
                <p className={styles.detailLoading}>Loading activity and notes…</p>
              ) : (
                <>
                  <div className={styles.detailActions}>
                    <a href={`tel:${selected.lead.phone_e164}`}><Phone aria-hidden="true" /> Call</a>
                    <a href={getWhatsAppHref(selected.lead.phone_e164)} target="_blank" rel="noopener noreferrer">
                      <MessageCircle aria-hidden="true" /> WhatsApp
                    </a>
                    <label>
                      Status
                      <select
                        value={selected.lead.status}
                        disabled={updatingId === selected.lead.id}
                        onChange={(event) => void updateStatus(selected.lead, event.target.value as LeadStatus)}
                      >
                        {LEAD_STATUSES.map((status) => (
                          <option key={status} value={status}>{STATUS_LABELS[status]}</option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <section className={styles.detailSection}>
                    <h3>Internal notes</h3>
                    <form
                      className={styles.noteForm}
                      onSubmit={(event) => {
                        event.preventDefault();
                        void saveNote();
                      }}
                    >
                      <label className={styles.visuallyHidden} htmlFor="lead-note">Lead note</label>
                      <textarea
                        id="lead-note"
                        maxLength={2000}
                        rows={3}
                        value={noteInput}
                        onChange={(event) => setNoteInput(event.target.value)}
                        placeholder="Add a follow-up note…"
                      />
                      <div>
                        {editingNoteId && (
                          <button
                            type="button"
                            className={styles.secondaryButton}
                            onClick={() => {
                              setEditingNoteId(null);
                              setNoteInput("");
                            }}
                          >
                            Cancel edit
                          </button>
                        )}
                        <button type="submit" disabled={savingNote || !noteInput.trim()}>
                          {savingNote ? "Saving…" : editingNoteId ? "Update note" : "Add note"}
                        </button>
                      </div>
                    </form>
                    {selected.notes.length === 0 ? (
                      <p className={styles.mutedEmpty}>No notes have been added.</p>
                    ) : (
                      <ul className={styles.notesList}>
                        {selected.notes.map((note) => (
                          <li key={note.id}>
                            <p>{note.note}</p>
                            <small>{note.created_by_name || "Admin"} · {formatDate(note.updated_at)}</small>
                            <div>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingNoteId(note.id);
                                  setNoteInput(note.note);
                                }}
                              >
                                Edit
                              </button>
                              <button type="button" onClick={() => void deleteNote(note)}>Delete</button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  <section className={styles.detailSection}>
                    <h3>Activity history</h3>
                    {selected.activities.length === 0 ? (
                      <p className={styles.mutedEmpty}>No activity recorded.</p>
                    ) : (
                      <ol className={styles.timeline}>
                        {selected.activities.map((activity) => (
                          <li key={activity.id}>
                            <strong>{activity.action.replaceAll("_", " ").toLowerCase()}</strong>
                            <p>{activity.details}</p>
                            <small>{activity.actor_name || "Visitor"} · {formatDate(activity.created_at)}</small>
                          </li>
                        ))}
                      </ol>
                    )}
                  </section>
                </>
              )}
            </div>
          </section>
        </div>
      )}

      {deleteTarget && (
        <div className={styles.confirmBackdrop} role="presentation">
          <section className={styles.confirmDialog} role="alertdialog" aria-modal="true" aria-labelledby="delete-lead-title">
            <h2 id="delete-lead-title">Delete lead?</h2>
            <p>This permanently deletes {deleteTarget.full_name}, its notes, and its activity history.</p>
            <div>
              <button type="button" className={styles.secondaryButton} disabled={deleting} onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button type="button" className={styles.dangerButton} disabled={deleting} onClick={() => void deleteLead()}>
                {deleting ? "Deleting…" : "Delete lead"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <article className={styles.statCard}>
      <span>{label}</span>
      <strong>{value.toLocaleString()}</strong>
    </article>
  );
}

function SortIcon({ active, direction }: { active: boolean; direction: "asc" | "desc" }) {
  if (!active) return null;
  return direction === "asc" ? <ArrowUp aria-hidden="true" /> : <ArrowDown aria-hidden="true" />;
}
