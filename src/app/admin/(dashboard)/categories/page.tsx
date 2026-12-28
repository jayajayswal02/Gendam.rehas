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
import { slugify } from "@/lib/utils";

interface CategoryRow {
  id: number;
  name_en: string;
  name_hi: string;
  slug: string;
  description: string;
  status: "ACTIVE" | "INACTIVE";
  content_count: number;
}

export default function AdminCategoriesPage() {
  const { toast } = useToast();
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [fEn, setFEn] = useState("");
  const [fHi, setFHi] = useState("");
  const [fSlug, setFSlug] = useState("");
  const [fDesc, setFDesc] = useState("");
  const [fStatus, setFStatus] = useState<"ACTIVE" | "INACTIVE">("ACTIVE");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/categories");
      const data = await res.json();
      setCategories(data.categories || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setFEn("");
    setFHi("");
    setFSlug("");
    setFDesc("");
    setFStatus("ACTIVE");
    setOpen(true);
  };

  const openEdit = (cat: CategoryRow) => {
    setEditing(cat);
    setFEn(cat.name_en);
    setFHi(cat.name_hi);
    setFSlug(cat.slug);
    setFDesc(cat.description);
    setFStatus(cat.status);
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? `/api/admin/categories/${editing.id}` : "/api/admin/categories";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nameEn: fEn.trim(),
          nameHi: fHi.trim(),
          slug: fSlug.trim() || slugify(fEn),
          description: fDesc.trim(),
          status: fStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to save category.", "error");
        return;
      }
      toast(editing ? "Category updated." : "Category created.", "success");
      setOpen(false);
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/categories/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        toast("Could not delete category.", "error");
        return;
      }
      toast("Category deleted.", "success");
      setDeleteTarget(null);
      load();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#3B075B] font-sans tracking-tight">
            Categories Management
          </h1>
          <p className="text-sm text-[#6C5F78] mt-1">
            Organize English and Hindi articles under shared bilingual categories.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 text-[#D9AD55]" />
          Add Category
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
                <th className="py-3.5 px-5 font-semibold">English Name</th>
                <th className="py-3.5 px-4 font-semibold">Hindi Name</th>
                <th className="py-3.5 px-4 font-semibold">Slug</th>
                <th className="py-3.5 px-4 font-semibold">Items</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAF5] text-sm">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-[#F8F5FC]/60">
                  <td className="py-3.5 px-5 font-semibold text-[#21152B]">{cat.name_en}</td>
                  <td className="py-3.5 px-4 text-[#3B075B] font-medium">{cat.name_hi}</td>
                  <td className="py-3.5 px-4 text-xs text-[#6C5F78]">/{cat.slug}</td>
                  <td className="py-3.5 px-4 font-semibold text-[#64108A]">{cat.content_count}</td>
                  <td className="py-3.5 px-4">
                    <Badge variant={cat.status === "ACTIVE" ? "success" : "outline"}>{cat.status}</Badge>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <div className="inline-flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(cat)} title="Edit">
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(cat)} title="Delete">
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
        title={editing ? "Edit Category" : "Create Category"}
        description="Provide both English and Devanagari Hindi category labels."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <Label htmlFor="cat-en">English Name *</Label>
            <Input
              id="cat-en"
              required
              value={fEn}
              onChange={(e) => {
                setFEn(e.target.value);
                if (!editing) setFSlug(slugify(e.target.value));
              }}
            />
          </div>
          <div>
            <Label htmlFor="cat-hi">Hindi Name (Devanagari) *</Label>
            <Input id="cat-hi" required value={fHi} onChange={(e) => setFHi(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="cat-slug">Slug *</Label>
              <Input id="cat-slug" required value={fSlug} onChange={(e) => setFSlug(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="cat-status">Status</Label>
              <Select id="cat-status" value={fStatus} onChange={(e) => setFStatus(e.target.value as "ACTIVE" | "INACTIVE")}>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="cat-desc">Description</Label>
            <Textarea id="cat-desc" rows={2} value={fDesc} onChange={(e) => setFDesc(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : editing ? "Update Category" : "Create Category"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete Category"
        description={`Delete "${deleteTarget?.name_en}"? Existing articles will remain uncategorized.`}
      />
    </div>
  );
}
