"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Search, Send, Trash2 } from "lucide-react";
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

interface BlogRow {
  id: number;
  title: string;
  slug: string;
  lang: "en" | "hi";
  category_name_en: string | null;
  category_name_hi: string | null;
  featured_image: string;
  status: "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED";
  author_name: string | null;
  word_count: number;
  reading_time: number;
  views: number;
  updated_at: string;
}

export default function AdminBlogsListPage() {
  const { toast } = useToast();
  const [blogs, setBlogs] = useState<BlogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [langFilter, setLangFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [deleteTarget, setDeleteTarget] = useState<BlogRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        type: "ARTICLE",
        lang: langFilter,
        status: statusFilter,
        search,
      });
      const res = await fetch(`/api/admin/contents?${params.toString()}`);
      const data = await res.json();
      setBlogs(data.contents || []);
    } finally {
      setLoading(false);
    }
  }, [langFilter, statusFilter, search]);

  useEffect(() => {
    const t = setTimeout(() => load(), 180);
    return () => clearTimeout(t);
  }, [load]);

  const togglePublish = async (b: BlogRow) => {
    const next = b.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const res = await fetch(`/api/admin/contents/${b.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (!res.ok) {
      toast("Failed to update blog status.", "error");
      return;
    }
    toast(next === "PUBLISHED" ? "Blog published!" : "Moved to draft.", "success");
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/contents/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        toast("Failed to delete blog.", "error");
        return;
      }
      toast("Blog deleted.", "success");
      setDeleteTarget(null);
      load();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#3B075B] font-sans tracking-tight">
            All Blogs
          </h1>
          <p className="text-sm text-[#6C5F78] mt-1">
            Manage English and Hindi blog articles, drafts, and scheduled publications.
          </p>
        </div>
        <Link href="/admin/blogs/new">
          <Button>
            <Plus className="w-4 h-4 text-[#D9AD55]" />
            Create New Blog
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6C5F78] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search blog titles, slugs, or tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={langFilter} onChange={(e) => setLangFilter(e.target.value)} className="md:w-40">
            <option value="ALL">All Languages</option>
            <option value="en">English (EN)</option>
            <option value="hi">Hindi (हिन्दी)</option>
          </Select>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="md:w-40">
            <option value="ALL">All Status</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="SCHEDULED">Scheduled</option>
          </Select>
        </CardContent>
      </Card>

      <Card>
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : (
          <TableWrapper>
            <thead>
              <tr className="bg-[#F8F5FC] text-[11px] uppercase tracking-wider text-[#6C5F78] border-b border-[#EFEAF5]">
                <th className="py-3.5 px-5 font-semibold">Blog</th>
                <th className="py-3.5 px-4 font-semibold">Lang</th>
                <th className="py-3.5 px-4 font-semibold">Category</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold">Stats</th>
                <th className="py-3.5 px-4 font-semibold">Updated</th>
                <th className="py-3.5 px-5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAF5] text-sm">
              {blogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#6C5F78]">
                    No blogs found.{" "}
                    <Link href="/admin/blogs/new" className="text-[#3B075B] font-semibold underline">
                      Create your first blog
                    </Link>
                    .
                  </td>
                </tr>
              ) : (
                blogs.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F8F5FC]/60 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3 min-w-0">
                        {b.featured_image ? (
                          <img
                            src={b.featured_image}
                            alt=""
                            className="w-12 h-9 rounded-lg object-cover border border-[#E5DDEE] shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-9 rounded-lg bg-[#F8F5FC] border border-[#E5DDEE] shrink-0" />
                        )}
                        <div className="min-w-0 max-w-xs">
                          <Link
                            href={`/admin/blogs/${b.id}`}
                            className="font-semibold text-[#21152B] hover:text-[#3B075B] block truncate"
                          >
                            {b.title}
                          </Link>
                          <p className="text-[11px] text-[#6C5F78] truncate">
                            {b.author_name ? `By ${b.author_name} · ` : ""}/{b.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={b.lang === "hi" ? "gold" : "default"}>
                        {b.lang.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6C5F78]">
                      {b.lang === "hi" ? b.category_name_hi : b.category_name_en || "—"}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          b.status === "PUBLISHED"
                            ? "success"
                            : b.status === "SCHEDULED"
                              ? "info"
                              : "warning"
                        }
                      >
                        {b.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6C5F78] whitespace-nowrap">
                      {b.word_count || 0} words · {b.views} views
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6C5F78] whitespace-nowrap">
                      {formatShortDate(b.updated_at)}
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/admin/blogs/${b.id}`}>
                          <Button variant="ghost" size="icon" title="Edit in document editor">
                            <Pencil className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => togglePublish(b)}
                          title={b.status === "PUBLISHED" ? "Move to Draft" : "Publish Now"}
                        >
                          <Send className="w-4 h-4 text-[#64108A]" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteTarget(b)}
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
        loading={deleting}
        title="Delete Blog"
        description={`Permanently delete "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
