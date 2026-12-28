"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Card,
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

interface SeoRow {
  id: number;
  route: string;
  lang: "en" | "hi";
  title: string;
  description: string;
  keywords: string;
  og_image: string;
  no_index: number;
}

export default function AdminSeoPage() {
  const { toast } = useToast();
  const [entries, setEntries] = useState<SeoRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SeoRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [fRoute, setFRoute] = useState("/");
  const [fLang, setFLang] = useState<"en" | "hi">("en");
  const [fTitle, setFTitle] = useState("");
  const [fDesc, setFDesc] = useState("");
  const [fKeywords, setFKeywords] = useState("");
  const [fOg, setFOg] = useState("/images/gendam-hero-simple-3d.jpg");
  const [fNoIndex, setFNoIndex] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/seo");
      const data = await res.json();
      setEntries(data.seo || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setFRoute("/");
    setFLang("en");
    setFTitle("");
    setFDesc("");
    setFKeywords("");
    setFOg("/images/gendam-hero-simple-3d.jpg");
    setFNoIndex(false);
    setOpen(true);
  };

  const openEdit = (row: SeoRow) => {
    setFRoute(row.route);
    setFLang(row.lang);
    setFTitle(row.title);
    setFDesc(row.description);
    setFKeywords(row.keywords || "");
    setFOg(row.og_image || "");
    setFNoIndex(Boolean(row.no_index));
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          route: fRoute.trim(),
          lang: fLang,
          title: fTitle.trim(),
          description: fDesc.trim(),
          keywords: fKeywords.trim(),
          ogImage: fOg.trim(),
          noIndex: fNoIndex,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not save SEO entry.", "error");
        return;
      }
      toast("SEO metadata saved.", "success");
      setOpen(false);
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/seo/${deleteTarget.id}`, { method: "DELETE" });
    if (!res.ok) {
      toast("Only Admins can delete SEO entries.", "error");
      return;
    }
    toast("SEO entry deleted.", "success");
    setDeleteTarget(null);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#3B075B] font-sans tracking-tight">
            SEO Management
          </h1>
          <p className="text-sm text-[#6C5F78] mt-1">
            Manage meta titles, descriptions, keywords, Open Graph images, and indexing rules per route.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 text-[#D9AD55]" />
          Add / Edit Route SEO
        </Button>
      </div>

      <Card>
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : (
          <TableWrapper>
            <thead>
              <tr className="bg-[#F8F5FC] text-[11px] uppercase tracking-wider text-[#6C5F78] border-b border-[#EFEAF5]">
                <th className="py-3.5 px-5 font-semibold">Route</th>
                <th className="py-3.5 px-4 font-semibold">Lang</th>
                <th className="py-3.5 px-4 font-semibold">Meta Title &amp; Description</th>
                <th className="py-3.5 px-4 font-semibold">Indexing</th>
                <th className="py-3.5 px-5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAF5] text-sm">
              {entries.map((row) => (
                <tr key={row.id} className="hover:bg-[#F8F5FC]/60">
                  <td className="py-3.5 px-5 font-mono text-xs font-semibold text-[#3B075B]">
                    {row.route}
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge variant={row.lang === "hi" ? "gold" : "default"}>
                      {row.lang.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 max-w-md">
                    <p className="font-semibold text-[#21152B] truncate">{row.title}</p>
                    <p className="text-xs text-[#6C5F78] truncate">{row.description}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge variant={row.no_index ? "danger" : "success"}>
                      {row.no_index ? "NOINDEX" : "INDEX"}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <div className="inline-flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(row)} title="Edit">
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(row)} title="Delete">
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
        )}
      </Card>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Configure Route SEO Metadata"
        description="Updates or creates metadata for the chosen route and language."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <Label htmlFor="seo-route">Route Path *</Label>
              <Input id="seo-route" required value={fRoute} onChange={(e) => setFRoute(e.target.value)} placeholder="/en or /hi" />
            </div>
            <div>
              <Label htmlFor="seo-lang">Language</Label>
              <Select id="seo-lang" value={fLang} onChange={(e) => setFLang(e.target.value as "en" | "hi")}>
                <option value="en">EN</option>
                <option value="hi">HI</option>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="seo-title">Meta Title *</Label>
            <Input id="seo-title" required value={fTitle} onChange={(e) => setFTitle(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="seo-desc">Meta Description *</Label>
            <Textarea id="seo-desc" rows={3} required value={fDesc} onChange={(e) => setFDesc(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="seo-kw">Keywords (comma separated)</Label>
            <Input id="seo-kw" value={fKeywords} onChange={(e) => setFKeywords(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="seo-og">Open Graph Image URL</Label>
            <Input id="seo-og" value={fOg} onChange={(e) => setFOg(e.target.value)} />
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-[#21152B] cursor-pointer">
            <input type="checkbox" checked={fNoIndex} onChange={(e) => setFNoIndex(e.target.checked)} className="accent-[#3B075B]" />
            Set noindex (hide from search engines)
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Metadata"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete SEO Entry"
        description={`Remove SEO metadata for "${deleteTarget?.route}" (${deleteTarget?.lang.toUpperCase()})?`}
      />
    </div>
  );
}
