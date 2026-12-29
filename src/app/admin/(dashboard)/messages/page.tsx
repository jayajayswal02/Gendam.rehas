"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Eye, Search, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  ConfirmDialog,
  Dialog,
  Input,
  Label,
  Select,
  Skeleton,
  TableWrapper,
  Textarea,
} from "@/components/admin/ui/primitives";
import { useToast } from "@/components/admin/ui/ToastProvider";
import { formatShortDate } from "@/lib/utils";

interface MessageRow {
  id: number;
  reference_id: string;
  name: string;
  email: string;
  country_code?: string;
  phone?: string;
  topic: string;
  lang: string;
  message: string;
  status: "UNREAD" | "READ" | "REPLIED" | "ARCHIVED";
  admin_notes: string;
  created_at: string;
}

export default function AdminMessagesPage() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selected, setSelected] = useState<MessageRow | null>(null);
  const [noteInput, setNoteInput] = useState("");
  const [statusInput, setStatusInput] = useState<MessageRow["status"]>("READ");
  const [deleteTarget, setDeleteTarget] = useState<MessageRow | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status: statusFilter, search });
      const res = await fetch(`/api/admin/messages?${params.toString()}`);
      const data = await res.json();
      setMessages(data.messages || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const t = setTimeout(() => load(), 200);
    return () => clearTimeout(t);
  }, [load]);

  const openMessage = async (msg: MessageRow) => {
    setSelected(msg);
    setNoteInput(msg.admin_notes || "");
    setStatusInput(msg.status === "UNREAD" ? "READ" : msg.status);
    if (msg.status === "UNREAD") {
      await fetch(`/api/admin/messages/${msg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "READ" }),
      });
      load();
    }
  };

  const handleSaveNote = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/messages/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: statusInput, adminNotes: noteInput }),
      });
      if (!res.ok) {
        toast("Failed to update message.", "error");
        return;
      }
      toast("Message updated.", "success");
      setSelected(null);
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/messages/${deleteTarget.id}`, { method: "DELETE" });
    if (!res.ok) {
      toast("Only Admins can delete messages.", "error");
      return;
    }
    toast("Message deleted.", "success");
    setDeleteTarget(null);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#3B075B] font-sans tracking-tight">
          Contact Messages
        </h1>
        <p className="text-sm text-[#6C5F78] mt-1">
          Review enquiries submitted from the public English and Hindi contact forms.
        </p>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6C5F78] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search name, email, reference ID, or message..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="sm:w-44">
            <option value="ALL">All Status</option>
            <option value="UNREAD">Unread</option>
            <option value="READ">Read</option>
            <option value="REPLIED">Replied</option>
            <option value="ARCHIVED">Archived</option>
          </Select>
        </CardContent>
      </Card>

      <Card>
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : (
          <TableWrapper>
            <thead>
              <tr className="bg-[#F8F5FC] text-[11px] uppercase tracking-wider text-[#6C5F78] border-b border-[#EFEAF5]">
                <th className="py-3.5 px-5 font-semibold">Reference / Sender</th>
                <th className="py-3.5 px-4 font-semibold">Topic</th>
                <th className="py-3.5 px-4 font-semibold">Lang</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold">Received</th>
                <th className="py-3.5 px-5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAF5] text-sm">
              {messages.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#6C5F78]">
                    No contact messages found.
                  </td>
                </tr>
              ) : (
                messages.map((m) => (
                  <tr
                    key={m.id}
                    className={`hover:bg-[#F8F5FC]/60 ${m.status === "UNREAD" ? "bg-[#F8F5FC]/50" : ""}`}
                  >
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-[#21152B]">{m.name}</p>
                      <p className="text-xs text-[#6C5F78]">
                        {m.reference_id} · {m.email}
                        {m.phone ? ` · ${m.country_code || ""} ${m.phone}`.trim() : ""}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6C5F78]">{m.topic}</td>
                    <td className="py-3.5 px-4">
                      <Badge variant={m.lang === "hi" ? "gold" : "outline"}>
                        {m.lang.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          m.status === "UNREAD"
                            ? "warning"
                            : m.status === "REPLIED"
                              ? "success"
                              : "info"
                        }
                      >
                        {m.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6C5F78] whitespace-nowrap">
                      {formatShortDate(m.created_at)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openMessage(m)} title="View message">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(m)} title="Delete">
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </TableWrapper>
        )}
      </Card>

      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Message ${selected?.reference_id || ""}`}
        description={
          selected
            ? `From ${selected.name} (${selected.email}${
                selected.phone
                  ? ` · ${selected.country_code || ""} ${selected.phone}`.trim()
                  : ""
              })`
            : undefined
        }
        maxWidth="max-w-xl"
      >
        {selected && (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#F8F5FC] border border-[#E5DDEE] p-4 text-sm text-[#21152B] leading-relaxed">
              <p className="text-[11px] uppercase tracking-wider text-[#64108A] font-semibold mb-1.5">
                {selected.topic} · {selected.lang.toUpperCase()}
              </p>
              <p>{selected.message}</p>
            </div>
            <div>
              <Label htmlFor="m-status">Update Status</Label>
              <Select id="m-status" value={statusInput} onChange={(e) => setStatusInput(e.target.value as MessageRow["status"])}>
                <option value="UNREAD">Unread</option>
                <option value="READ">Read</option>
                <option value="REPLIED">Replied</option>
                <option value="ARCHIVED">Archived</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="m-notes">Internal Admin Notes</Label>
              <Textarea
                id="m-notes"
                rows={3}
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Track follow-up actions or response summary..."
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setSelected(null)}>
                Close
              </Button>
              <Button onClick={handleSaveNote} disabled={saving}>
                <CheckCircle2 className="w-4 h-4 text-[#D9AD55]" />
                {saving ? "Saving..." : "Save Update"}
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Message"
        description={`Delete contact message "${deleteTarget?.reference_id}"?`}
      />
    </div>
  );
}
