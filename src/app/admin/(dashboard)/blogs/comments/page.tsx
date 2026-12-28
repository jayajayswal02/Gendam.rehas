"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Search, ShieldAlert, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  ConfirmDialog,
  Input,
  Select,
  Skeleton,
  TableWrapper,
} from "@/components/admin/ui/primitives";
import { useToast } from "@/components/admin/ui/ToastProvider";
import { formatShortDate } from "@/lib/utils";

interface CommentRow {
  id: number;
  content_id: number;
  post_title: string | null;
  post_lang: string | null;
  author_name: string;
  author_email: string;
  comment: string;
  status: "PENDING" | "APPROVED" | "SPAM";
  created_at: string;
}

export default function AdminBlogCommentsPage() {
  const { toast } = useToast();
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [deleteTarget, setDeleteTarget] = useState<CommentRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status: statusFilter, search });
      const res = await fetch(`/api/admin/comments?${params.toString()}`);
      const data = await res.json();
      setComments(data.comments || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const t = setTimeout(() => load(), 180);
    return () => clearTimeout(t);
  }, [load]);

  const updateStatus = async (c: CommentRow, next: CommentRow["status"]) => {
    const res = await fetch(`/api/admin/comments/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (!res.ok) {
      toast("Failed to update comment status.", "error");
      return;
    }
    toast(`Comment marked as ${next.toLowerCase()}.`, "success");
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/comments/${deleteTarget.id}`, { method: "DELETE" });
    if (!res.ok) {
      toast("Failed to delete comment.", "error");
      return;
    }
    toast("Comment deleted.", "success");
    setDeleteTarget(null);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#3B075B] font-sans tracking-tight">
          Blog Comments
        </h1>
        <p className="text-sm text-[#6C5F78] mt-1">
          Moderate reader comments across English and Hindi blog articles.
        </p>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6C5F78] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search author, comment text, or article..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="sm:w-44">
            <option value="ALL">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="SPAM">Spam</option>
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
                <th className="py-3.5 px-5 font-semibold">Author</th>
                <th className="py-3.5 px-4 font-semibold">Comment</th>
                <th className="py-3.5 px-4 font-semibold">Article</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold">Date</th>
                <th className="py-3.5 px-5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAF5] text-sm">
              {comments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#6C5F78]">
                    No comments found.
                  </td>
                </tr>
              ) : (
                comments.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F8F5FC]/60">
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <p className="font-semibold text-[#21152B]">{c.author_name}</p>
                      <p className="text-xs text-[#6C5F78]">{c.author_email}</p>
                    </td>
                    <td className="py-3.5 px-4 max-w-sm text-xs text-[#21152B] leading-relaxed">
                      {c.comment}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6C5F78] max-w-[180px] truncate">
                      {c.post_title || "—"}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          c.status === "APPROVED"
                            ? "success"
                            : c.status === "SPAM"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {c.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6C5F78] whitespace-nowrap">
                      {formatShortDate(c.created_at)}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1">
                        {c.status !== "APPROVED" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => updateStatus(c, "APPROVED")}
                            title="Approve"
                          >
                            <Check className="w-4 h-4 text-emerald-600" />
                          </Button>
                        )}
                        {c.status !== "SPAM" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => updateStatus(c, "SPAM")}
                            title="Mark as Spam"
                          >
                            <ShieldAlert className="w-4 h-4 text-amber-600" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteTarget(c)}
                          title="Delete"
                        >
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Comment"
        description={`Permanently delete comment by "${deleteTarget?.author_name}"?`}
      />
    </div>
  );
}
