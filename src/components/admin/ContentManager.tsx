"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Eye,
  Pencil,
  Plus,
  Search,
  Send,
  Trash2,
} from "lucide-react";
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
import { RichTextEditor } from "@/components/admin/ui/RichTextEditor";
import { useToast } from "@/components/admin/ui/ToastProvider";
import { formatShortDate, slugify } from "@/lib/utils";

interface ContentRow {
  id: number;
  title: string;
  slug: string;
  lang: "en" | "hi";
  content_type: "ARTICLE" | "PAGE" | "SERVICE";
  category_id: number | null;
  category_name_en: string | null;
  category_name_hi: string | null;
  excerpt: string;
  body_html: string;
  featured_image: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  featured: number;
  views: number;
  seo_title: string;
  seo_description: string;
  author_name: string | null;
  updated_at: string;
}

interface CategoryOption {
  id: number;
  name_en: string;
  name_hi: string;
}

interface MediaOption {
  id: number;
  filename: string;
  url: string;
}

export function ContentManager({
  fixedLang,
  heading,
  subheading,
}: {
  fixedLang?: "en" | "hi";
  heading: string;
  subheading: string;
}) {
  const { toast } = useToast();
  const [contents, setContents] = useState<ContentRow[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [media, setMedia] = useState<MediaOption[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [langFilter, setLangFilter] = useState<string>(fixedLang || "ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [editorOpen, setEditorOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState<ContentRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContentRow | null>(null);
  const [editing, setEditing] = useState<ContentRow | null>(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [fTitle, setFTitle] = useState("");
  const [fSlug, setFSlug] = useState("");
  const [fLang, setFLang] = useState<"en" | "hi">(fixedLang || "en");
  const [fType, setFType] = useState<"ARTICLE" | "PAGE" | "SERVICE">("ARTICLE");
  const [fCategory, setFCategory] = useState<string>("");
  const [fExcerpt, setFExcerpt] = useState("");
  const [fBody, setFBody] = useState("");
  const [fImage, setFImage] = useState("");
  const [fStatus, setFStatus] = useState<"DRAFT" | "PUBLISHED" | "ARCHIVED">("DRAFT");
  const [fFeatured, setFFeatured] = useState(false);
  const [fSeoTitle, setFSeoTitle] = useState("");
  const [fSeoDesc, setFSeoDesc] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        lang: fixedLang || langFilter,
        status: statusFilter,
        search,
      });
      const [cRes, catRes, mRes] = await Promise.all([
        fetch(`/api/admin/contents?${params.toString()}`),
        fetch("/api/admin/categories"),
        fetch("/api/admin/media"),
      ]);
      const cData = await cRes.json();
      const catData = await catRes.json();
      const mData = await mRes.json();
      setContents(cData.contents || []);
      setCategories(catData.categories || []);
      setMedia(mData.media || []);
    } catch {
      toast("Failed to load content library.", "error");
    } finally {
      setLoading(false);
    }
  }, [fixedLang, langFilter, statusFilter, search, toast]);

  useEffect(() => {
    const t = setTimeout(() => loadData(), 200);
    return () => clearTimeout(t);
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    setFTitle("");
    setFSlug("");
    setFLang(fixedLang || "en");
    setFType("ARTICLE");
    setFCategory(categories[0] ? String(categories[0].id) : "");
    setFExcerpt("");
    setFBody("");
    setFImage("");
    setFStatus("DRAFT");
    setFFeatured(false);
    setFSeoTitle("");
    setFSeoDesc("");
    setEditorOpen(true);
  };

  const openEdit = (item: ContentRow) => {
    setEditing(item);
    setFTitle(item.title);
    setFSlug(item.slug);
    setFLang(item.lang);
    setFType(item.content_type);
    setFCategory(item.category_id ? String(item.category_id) : "");
    setFExcerpt(item.excerpt);
    setFBody(item.body_html);
    setFImage(item.featured_image || "");
    setFStatus(item.status);
    setFFeatured(Boolean(item.featured));
    setFSeoTitle(item.seo_title || "");
    setFSeoDesc(item.seo_description || "");
    setEditorOpen(true);
  };

  const saveContent = async (overrideStatus?: "DRAFT" | "PUBLISHED") => {
    const resolvedSlug = fSlug.trim() || slugify(fTitle);
    if (fTitle.trim().length < 3 || resolvedSlug.length < 2) {
      toast("Enter a title of at least three characters and a valid URL slug.", "error");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: fTitle.trim(),
        slug: resolvedSlug,
        lang: fLang,
        contentType: fType,
        categoryId: fCategory ? Number(fCategory) : null,
        excerpt: fExcerpt.trim(),
        bodyHtml: fBody.trim(),
        featuredImage: fImage.trim(),
        status: overrideStatus || fStatus,
        featured: fFeatured,
        seoTitle: fSeoTitle.trim() || fTitle.trim(),
        seoDescription: fSeoDesc.trim() || fExcerpt.trim(),
      };
      const url = editing ? `/api/admin/contents/${editing.id}` : "/api/admin/contents";
      const method = editing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not save content. Check all fields.", "error");
        return;
      }
      toast(
        overrideStatus === "PUBLISHED"
          ? "Content published!"
          : overrideStatus === "DRAFT"
            ? "Draft saved."
            : editing
              ? "Content updated."
              : "Content created.",
        "success"
      );
      setEditorOpen(false);
      loadData();
    } finally {
      setSaving(false);
    }
  };

  const quickPublish = async (item: ContentRow) => {
    const res = await fetch(`/api/admin/contents/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: item.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED" }),
    });
    if (!res.ok) {
      toast("Unable to change status.", "error");
      return;
    }
    toast(item.status === "PUBLISHED" ? "Moved to draft." : "Published successfully!", "success");
    loadData();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/contents/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        toast("Failed to delete content.", "error");
        return;
      }
      toast("Content deleted.", "success");
      setDeleteTarget(null);
      loadData();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#3B075B] font-sans tracking-tight">
            {heading}
          </h1>
          <p className="text-sm text-[#6C5F78] mt-1">{subheading}</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 text-[#D9AD55]" />
          New {fixedLang === "hi" ? "Hindi" : fixedLang === "en" ? "English" : ""} Content
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6C5F78] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search titles, excerpts, or slugs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          {!fixedLang && (
            <Select value={langFilter} onChange={(e) => setLangFilter(e.target.value)} className="md:w-40">
              <option value="ALL">All Languages</option>
              <option value="en">English (EN)</option>
              <option value="hi">Hindi (हिन्दी)</option>
            </Select>
          )}
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="md:w-40">
            <option value="ALL">All Status</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </Select>
        </CardContent>
      </Card>

      {/* Table */}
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
                <th className="py-3.5 px-5 font-semibold">Content</th>
                <th className="py-3.5 px-4 font-semibold">Lang</th>
                <th className="py-3.5 px-4 font-semibold">Category</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Views</th>
                <th className="py-3.5 px-4 font-semibold">Updated</th>
                <th className="py-3.5 px-5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAF5] text-sm">
              {contents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#6C5F78]">
                    No content found. Click &ldquo;New Content&rdquo; to create your first entry.
                  </td>
                </tr>
              ) : (
                contents.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F8F5FC]/60 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3 min-w-0">
                        {item.featured_image ? (
                          <img
                            src={item.featured_image}
                            alt=""
                            className="w-12 h-9 rounded-lg object-cover border border-[#E5DDEE] shrink-0 bg-[#F8F5FC]"
                          />
                        ) : (
                          <div className="w-12 h-9 rounded-lg bg-[#F8F5FC] border border-[#E5DDEE] shrink-0" />
                        )}
                        <div className="min-w-0 max-w-xs">
                          <p className="font-semibold text-[#21152B] truncate">{item.title}</p>
                          <p className="text-[11px] text-[#6C5F78] truncate">
                            {item.content_type} · /{item.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={item.lang === "hi" ? "gold" : "default"}>
                        {item.lang.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6C5F78]">
                      {item.lang === "hi" ? item.category_name_hi : item.category_name_en || "—"}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          item.status === "PUBLISHED"
                            ? "success"
                            : item.status === "DRAFT"
                              ? "warning"
                              : "outline"
                        }
                      >
                        {item.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right font-medium text-[#3B075B]">
                      {item.views.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6C5F78] whitespace-nowrap">
                      {formatShortDate(item.updated_at)}
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => setPreviewItem(item)} title="Preview">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => openEdit(item)} title="Edit">
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => quickPublish(item)}
                          title={item.status === "PUBLISHED" ? "Move to Draft" : "Publish Now"}
                        >
                          <Send className="w-4 h-4 text-[#64108A]" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteTarget(item)}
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

      {/* Rich Text Editor Modal */}
      <Dialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? "Edit Content" : "Create Content"}
        description="Save as draft to continue editing later, preview, or publish immediately."
        maxWidth="max-w-4xl"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="c-title">Title *</Label>
              <Input
                id="c-title"
                value={fTitle}
                onChange={(e) => {
                  setFTitle(e.target.value);
                  if (!editing) setFSlug(slugify(e.target.value));
                }}
                placeholder={fLang === "hi" ? "शीर्षक लिखें..." : "Enter article or service title"}
              />
            </div>
            <div>
              <Label htmlFor="c-slug">URL Slug *</Label>
              <Input id="c-slug" value={fSlug} onChange={(e) => setFSlug(e.target.value)} placeholder="url-friendly-slug" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <Label htmlFor="c-lang">Language</Label>
              <Select
                id="c-lang"
                value={fLang}
                disabled={Boolean(fixedLang)}
                onChange={(e) => setFLang(e.target.value as "en" | "hi")}
              >
                <option value="en">English (EN)</option>
                <option value="hi">Hindi (हिन्दी)</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="c-type">Content Type</Label>
              <Select id="c-type" value={fType} onChange={(e) => setFType(e.target.value as ContentRow["content_type"])}>
                <option value="ARTICLE">Article</option>
                <option value="PAGE">Page</option>
                <option value="SERVICE">Service</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="c-cat">Category</Label>
              <Select id="c-cat" value={fCategory} onChange={(e) => setFCategory(e.target.value)}>
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {fLang === "hi" ? cat.name_hi : cat.name_en}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="c-status">Status</Label>
              <Select id="c-status" value={fStatus} onChange={(e) => setFStatus(e.target.value as ContentRow["status"])}>
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="c-excerpt">Short Description / Excerpt *</Label>
            <Textarea
              id="c-excerpt"
              rows={2}
              value={fExcerpt}
              onChange={(e) => setFExcerpt(e.target.value)}
              placeholder="Brief summary shown on cards and search results..."
            />
          </div>

          <div>
            <Label>Featured Image</Label>
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
              <Input
                value={fImage}
                onChange={(e) => setFImage(e.target.value)}
                placeholder="/images/..."
                className="flex-1"
              />
              <Select
                value=""
                onChange={(e) => {
                  if (e.target.value) setFImage(e.target.value);
                }}
                className="sm:w-56"
              >
                <option value="">Pick from Media Library</option>
                {media.map((m) => (
                  <option key={m.id} value={m.url}>
                    {m.filename}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div>
            <Label>Body Content (Rich Text Editor) *</Label>
            <RichTextEditor value={fBody} onChange={setFBody} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EFEAF5]">
            <div>
              <Label htmlFor="c-seo-t">SEO Title</Label>
              <Input id="c-seo-t" value={fSeoTitle} onChange={(e) => setFSeoTitle(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="c-seo-d">SEO Description</Label>
              <Input id="c-seo-d" value={fSeoDesc} onChange={(e) => setFSeoDesc(e.target.value)} />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-[#21152B] cursor-pointer">
            <input
              type="checkbox"
              checked={fFeatured}
              onChange={(e) => setFFeatured(e.target.checked)}
              className="accent-[#3B075B]"
            />
            Mark as Featured Content
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EFEAF5]">
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setPreviewItem({
                  id: editing?.id || 0,
                  title: fTitle || "Untitled Preview",
                  slug: fSlug || "preview",
                  lang: fLang,
                  content_type: fType,
                  category_id: fCategory ? Number(fCategory) : null,
                  category_name_en: null,
                  category_name_hi: null,
                  excerpt: fExcerpt,
                  body_html: fBody,
                  featured_image: fImage,
                  status: fStatus,
                  featured: fFeatured ? 1 : 0,
                  views: 0,
                  seo_title: fSeoTitle,
                  seo_description: fSeoDesc,
                  author_name: null,
                  updated_at: new Date().toISOString(),
                })
              }
            >
              <Eye className="w-4 h-4" />
              Preview
            </Button>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="secondary" disabled={saving} onClick={() => saveContent("DRAFT")}>
                Save Draft
              </Button>
              <Button type="button" variant="gold" disabled={saving} onClick={() => saveContent("PUBLISHED")}>
                <Send className="w-4 h-4" />
                {saving ? "Saving..." : "Publish"}
              </Button>
            </div>
          </div>
        </div>
      </Dialog>

      {/* Preview Modal */}
      <Dialog
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={`Preview: ${previewItem?.title || ""}`}
        description={previewItem ? `${previewItem.lang.toUpperCase()} · ${previewItem.status} · /${previewItem.slug}` : undefined}
        maxWidth="max-w-3xl"
      >
        {previewItem && (
          <div className="space-y-4">
            {previewItem.featured_image && (
              <img
                src={previewItem.featured_image}
                alt={previewItem.title}
                className="w-full max-h-64 object-cover rounded-xl border border-[#E5DDEE]"
              />
            )}
            <p className="text-sm text-[#6C5F78] italic">{previewItem.excerpt}</p>
            <div
              className="prose prose-sm max-w-none text-[#21152B] [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-[#3B075B] [&_h2]:mt-4 [&_h2]:mb-2 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-5"
              dangerouslySetInnerHTML={{ __html: previewItem.body_html }}
            />
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete Content"
        description={`Permanently delete "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
