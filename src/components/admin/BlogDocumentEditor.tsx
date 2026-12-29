"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExt from "@tiptap/extension-link";
import ImageExt from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import CharacterCount from "@tiptap/extension-character-count";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import {
  ArrowLeft,
  ArrowRight,
  Bold,
  Check,
  Code2,
  Eye,
  FileText,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Quote,
  Redo2,
  Search,
  Send,
  Table as TableIcon,
  Trash2,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import { slugify } from "@/lib/utils";
import { markdownToHtml } from "@/lib/admin/markdown";
import { useToast } from "@/components/admin/ui/ToastProvider";
import styles from "./BlogDocumentEditor.module.css";

interface CategoryOption {
  id: number;
  name_en: string;
  name_hi: string;
}

interface TagOption {
  id: number;
  name_en: string;
  name_hi: string;
  slug: string;
}

interface MediaOption {
  id: number;
  filename: string;
  url: string;
  alt_text?: string;
}

type PublishStatus = "DRAFT" | "PUBLISHED" | "SCHEDULED";
type Step = "content" | "seo" | "preview" | "publish";
type CheckStatus = "Passed" | "Warning" | "Failed";

interface SeoCheck {
  label: string;
  detail: string;
  status: CheckStatus;
}

export interface BlogInitialData {
  id?: number;
  title?: string;
  slug?: string;
  lang?: "en" | "hi";
  category_id?: number | null;
  excerpt?: string;
  body_html?: string;
  featured_image?: string;
  featured_image_alt?: string;
  status?: "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED";
  tags?: string;
  author_name?: string;
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
  canonical_url?: string;
  og_title?: string;
  og_description?: string;
  og_image?: string;
  no_index?: boolean;
  visibility?: "PUBLIC" | "PRIVATE" | "UNLISTED";
  published_at?: string | null;
  scheduled_at?: string | null;
}

const STEPS: { id: Step; title: string; caption: string }[] = [
  { id: "content", title: "Content", caption: "Write your article" },
  { id: "seo", title: "SEO", caption: "Optimize discovery" },
  { id: "preview", title: "Preview", caption: "Review the article" },
  { id: "publish", title: "Publish", caption: "Choose when to publish" },
];

function splitKeywords(value: string | undefined): [string, string] {
  const keywords = (value || "").split(",").map((item) => item.trim()).filter(Boolean);
  return [keywords[0] || "", keywords.slice(1).join(", ")];
}

function localDateTimeValue(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function getPlainText(html: string): string {
  if (typeof document === "undefined") return html.replace(/<[^>]*>/g, " ");
  const element = document.createElement("div");
  element.innerHTML = html;
  return element.textContent || "";
}

function isValidUrl(value: string): boolean {
  if (!value.trim()) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function makeSeoChecks(fields: {
  title: string;
  excerpt: string;
  metaTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string;
  slug: string;
  canonical: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  image: string;
  imageAlt: string;
  bodyHtml: string;
  plainText: string;
  noIndex: boolean;
}): SeoCheck[] {
  const words = fields.plainText.toLowerCase().match(/[\p{L}\p{N}'-]+/gu) || [];
  const primary = fields.primaryKeyword.trim().toLowerCase();
  const density = primary && words.length
    ? (fields.plainText.toLowerCase().split(primary).length - 1) / words.length * 100
    : 0;
  const titleLength = (fields.metaTitle || fields.title).length;
  const descriptionLength = (fields.metaDescription || fields.excerpt).length;
  const headings = (fields.bodyHtml.match(/<h[1-3]\b/gi) || []).length;
  const sentences = fields.plainText.split(/[.!?।]+/).filter((part) => part.trim());
  const averageSentence = sentences.length ? words.length / sentences.length : words.length;
  const bodyImages = [...fields.bodyHtml.matchAll(/<img\b[^>]*>/gi)].map(([image]) => image);
  const missingBodyAlt = bodyImages.some((image) => !/\balt\s*=\s*["'][^"']+["']/i.test(image));
  const allLinks = [...fields.bodyHtml.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/gi)].map((match) => match[1]);
  const internalLinks = allLinks.filter((href) => href.startsWith("/") || href.startsWith("#") || (typeof window !== "undefined" && href.includes(window.location.hostname))).length;
  const externalLinks = allLinks.length - internalLinks;
  const canonicalValid = fields.canonical ? isValidUrl(fields.canonical) : Boolean(fields.slug);

  const check = (label: string, detail: string, status: CheckStatus): SeoCheck => ({ label, detail, status });
  return [
    check("Meta title", `${titleLength} characters · recommended 30–60`, titleLength >= 30 && titleLength <= 60 ? "Passed" : titleLength ? "Warning" : "Failed"),
    check("Meta description", `${descriptionLength} characters · recommended 120–160`, descriptionLength >= 120 && descriptionLength <= 160 ? "Passed" : descriptionLength ? "Warning" : "Failed"),
    check("Primary keyword", primary ? (fields.title.toLowerCase().includes(primary) ? "Appears in article title" : "Add the keyword to the article title") : "Set a primary keyword", primary && fields.title.toLowerCase().includes(primary) ? "Passed" : primary ? "Warning" : "Failed"),
    check("Keyword density", primary ? `${density.toFixed(2)}% · recommended 0.5–2.5%` : "Add a primary keyword to calculate density", density >= 0.5 && density <= 2.5 ? "Passed" : primary && density > 0 ? "Warning" : "Failed"),
    check("Secondary keywords", fields.secondaryKeywords.trim() ? "Secondary keywords are included" : "Optional: add related search phrases", fields.secondaryKeywords.trim() ? "Passed" : "Warning"),
    check("Heading structure", `${headings} heading${headings === 1 ? "" : "s"} found`, headings >= 2 ? "Passed" : headings === 1 ? "Warning" : "Failed"),
    check("Content length", `${words.length} words · 600+ is a useful long-form target`, words.length >= 600 ? "Passed" : words.length >= 300 ? "Warning" : words.length ? "Warning" : "Failed"),
    check("Readability", sentences.length ? `About ${averageSentence.toFixed(1)} words per sentence` : "Add article text to measure readability", averageSentence <= 25 && words.length >= 30 ? "Passed" : words.length >= 10 ? "Warning" : "Failed"),
    check("Image alternative text", fields.image ? (fields.imageAlt.trim() && !missingBodyAlt ? "Featured and in-article images have alt text" : "Add descriptive alt text to each image") : "No featured image to describe", fields.image && fields.imageAlt.trim() && !missingBodyAlt ? "Passed" : fields.image ? "Warning" : "Warning"),
    check("Internal links", `${internalLinks} internal link${internalLinks === 1 ? "" : "s"}`, internalLinks ? "Passed" : "Warning"),
    check("External links", `${externalLinks} external link${externalLinks === 1 ? "" : "s"}`, externalLinks ? "Passed" : "Warning"),
    check("Slug and canonical", fields.slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fields.slug) && canonicalValid ? `/${fields.slug}` : "Use a valid slug and optional absolute canonical URL", fields.slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fields.slug) && canonicalValid ? "Passed" : "Failed"),
    check("Open Graph metadata", fields.ogTitle && fields.ogDescription && fields.ogImage ? "Title, description, and social image are set" : "Complete all social sharing fields", fields.ogTitle && fields.ogDescription && fields.ogImage ? "Passed" : "Warning"),
    check("Structured data", fields.title && (fields.metaDescription || fields.excerpt) ? "Article metadata is ready for structured data" : "Add a title and description for Article markup", fields.title && (fields.metaDescription || fields.excerpt) ? "Passed" : "Failed"),
    check("Indexing", fields.noIndex ? "Search engines are instructed not to index this article" : "Search indexing is enabled", fields.noIndex ? "Warning" : "Passed"),
  ];
}

export function BlogDocumentEditor({
  initial,
  defaultAuthor = "",
}: {
  initial?: BlogInitialData;
  defaultAuthor?: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const initialKeywords = splitKeywords(initial?.seo_keywords);
  const [recordId, setRecordId] = useState(initial?.id);
  const recordIdRef = useRef(initial?.id);
  const [step, setStep] = useState<Step>("content");
  const [title, setTitle] = useState(initial?.title || "");
  const [excerpt, setExcerpt] = useState(initial?.excerpt || "");
  const [lang, setLang] = useState<"en" | "hi">(initial?.lang || "en");
  const [categoryId, setCategoryId] = useState(initial?.category_id ? String(initial.category_id) : "");
  const [selectedTags, setSelectedTags] = useState((initial?.tags || "").split(",").map((tag) => tag.trim()).filter(Boolean));
  const [tagEntry, setTagEntry] = useState("");
  const [authorName, setAuthorName] = useState(initial?.author_name || defaultAuthor);
  const [slug, setSlug] = useState(initial?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const [featuredImage, setFeaturedImage] = useState(initial?.featured_image || "");
  const [imageAlt, setImageAlt] = useState(initial?.featured_image_alt || "");
  const [imagePreview, setImagePreview] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [lookupsLoading, setLookupsLoading] = useState(true);
  const [media, setMedia] = useState<MediaOption[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [tags, setTags] = useState<TagOption[]>([]);
  const [metaTitle, setMetaTitle] = useState(initial?.seo_title || "");
  const [metaDescription, setMetaDescription] = useState(initial?.seo_description || "");
  const [primaryKeyword, setPrimaryKeyword] = useState(initialKeywords[0]);
  const [secondaryKeywords, setSecondaryKeywords] = useState(initialKeywords[1]);
  const [canonical, setCanonical] = useState(initial?.canonical_url || "");
  const [ogTitle, setOgTitle] = useState(initial?.og_title || "");
  const [ogDescription, setOgDescription] = useState(initial?.og_description || "");
  const [ogImage, setOgImage] = useState(initial?.og_image || "");
  const [noIndex, setNoIndex] = useState(Boolean(initial?.no_index));
  const [status, setStatus] = useState<PublishStatus>(initial?.status === "PUBLISHED" ? "PUBLISHED" : initial?.status === "SCHEDULED" ? "SCHEDULED" : "DRAFT");
  const [visibility, setVisibility] = useState<"PUBLIC" | "PRIVATE" | "UNLISTED">(initial?.visibility || "PUBLIC");
  const [scheduledAt, setScheduledAt] = useState(localDateTimeValue(initial?.scheduled_at));
  const [savingAction, setSavingAction] = useState<PublishStatus | null>(null);
  const [autoSaveState, setAutoSaveState] = useState<"idle" | "unsaved" | "saving" | "saved" | "error">("idle");
  const [lastSavedAt, setLastSavedAt] = useState("");
  const [dirty, setDirty] = useState(false);
  const [markdownOpen, setMarkdownOpen] = useState(false);
  const [markdownText, setMarkdownText] = useState("");
  const [markdownFileName, setMarkdownFileName] = useState("");
  const [markdownError, setMarkdownError] = useState("");
  const [markdownTab, setMarkdownTab] = useState<"source" | "preview">("source");
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [searchText, setSearchText] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const markdownInput = useRef<HTMLInputElement>(null);
  const autoSaveTimer = useRef<number | null>(null);
  const mounted = useRef(false);
  const [bodyHtml, setBodyHtml] = useState(initial?.body_html || "");
  const [wordCount, setWordCount] = useState(0);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      LinkExt.configure({
        openOnClick: false,
        HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
      }),
      ImageExt.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({ placeholder: "Write your article. Use headings to organize the story." }),
      CharacterCount,
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: initial?.body_html || "",
    onUpdate: ({ editor: currentEditor }) => {
      setBodyHtml(currentEditor.getHTML());
      setWordCount(currentEditor.storage.characterCount?.words?.() ?? 0);
      setDirty(true);
      setAutoSaveState("unsaved");
    },
    onCreate: ({ editor: currentEditor }) => setWordCount(currentEditor.storage.characterCount?.words?.() ?? 0),
  });

  useEffect(() => {
    recordIdRef.current = recordId;
  }, [recordId]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/categories").then((response) => response.ok ? response.json() : Promise.reject()),
      fetch("/api/admin/tags").then((response) => response.ok ? response.json() : Promise.reject()),
      fetch("/api/admin/media").then((response) => response.ok ? response.json() : Promise.reject()),
    ]).then(([categoryData, tagData, mediaData]) => {
      if (!active) return;
      setCategories(categoryData.categories || []);
      setTags(tagData.tags || []);
      setMedia(mediaData.media || []);
    }).catch(() => {
      if (active) toast("Some editorial options could not be loaded. Refresh and try again.", "error");
    }).finally(() => {
      if (active) setLookupsLoading(false);
    });
    return () => { active = false; };
  }, [toast]);

  useEffect(() => {
    if (!imagePreview) return;
    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [dirty]);

  const markDirty = () => {
    setDirty(true);
    setAutoSaveState("unsaved");
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!slugTouched) setSlug(slugify(value));
    markDirty();
  };

  const articleText = editor?.getText() || getPlainText(bodyHtml);
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));
  const seoChecks = useMemo(() => makeSeoChecks({
    title,
    excerpt,
    metaTitle,
    metaDescription,
    primaryKeyword,
    secondaryKeywords,
    slug,
    canonical,
    ogTitle,
    ogDescription,
    ogImage: ogImage || featuredImage,
    image: featuredImage,
    imageAlt,
    bodyHtml,
    plainText: articleText,
    noIndex,
  }), [title, excerpt, metaTitle, metaDescription, primaryKeyword, secondaryKeywords, slug, canonical, ogTitle, ogDescription, ogImage, featuredImage, imageAlt, bodyHtml, articleText, noIndex]);
  const seoScore = Math.round(seoChecks.reduce((score, item) => score + (item.status === "Passed" ? 100 : item.status === "Warning" ? 55 : 0), 0) / seoChecks.length);

  const buildPayload = useCallback((targetStatus: PublishStatus, silent: boolean) => ({
    title: title.trim(),
    slug: slug.trim() || slugify(title),
    lang,
    contentType: "ARTICLE" as const,
    categoryId: categoryId ? Number(categoryId) : null,
    excerpt: excerpt.trim(),
    bodyHtml: editor?.getHTML() || bodyHtml,
    featuredImage: featuredImage.trim(),
    featuredImageAlt: imageAlt.trim(),
    status: targetStatus,
    tags: selectedTags.join(", "),
    authorName: authorName.trim() || defaultAuthor,
    seoTitle: metaTitle.trim() || title.trim(),
    seoDescription: metaDescription.trim() || excerpt.trim(),
    seoKeywords: [primaryKeyword.trim(), secondaryKeywords.trim()].filter(Boolean).join(", "),
    canonicalUrl: canonical.trim(),
    ogTitle: ogTitle.trim() || metaTitle.trim() || title.trim(),
    ogDescription: ogDescription.trim() || metaDescription.trim() || excerpt.trim(),
    ogImage: ogImage.trim() || featuredImage.trim(),
    noIndex,
    visibility,
    publishedAt: targetStatus === "PUBLISHED" ? (initial?.status === "PUBLISHED" ? initial.published_at || new Date().toISOString() : new Date().toISOString()) : initial?.published_at || null,
    scheduledAt: targetStatus === "SCHEDULED" && scheduledAt ? new Date(scheduledAt).toISOString() : null,
    wordCount,
    readingTime,
    silent,
  }), [title, slug, lang, categoryId, excerpt, editor, bodyHtml, featuredImage, imageAlt, selectedTags, authorName, defaultAuthor, metaTitle, metaDescription, primaryKeyword, secondaryKeywords, canonical, ogTitle, ogDescription, ogImage, noIndex, visibility, initial?.status, initial?.published_at, scheduledAt, wordCount, readingTime]);

  const persistBlog = useCallback(async (targetStatus: PublishStatus, silent = false) => {
    if (!title.trim() || title.trim().length < 3 || !slugify(slug || title)) {
      if (!silent) {
        setStep("content");
        toast("Add a title of at least 3 characters and a valid URL slug.", "error");
      }
      return;
    }
    if (!silent && (uploading || (uploadError && imagePreview))) {
      toast("Wait for the featured image upload to finish before saving.", "error");
      return;
    }
    if (!silent && targetStatus !== "DRAFT" && wordCount < 5) {
      setStep("content");
      toast("Add at least five words to the article before publishing.", "error");
      return;
    }
    if (!silent && targetStatus === "SCHEDULED" && (!scheduledAt || new Date(scheduledAt).getTime() <= Date.now())) {
      setStep("publish");
      toast("Choose a future date and time to schedule this article.", "error");
      return;
    }
    if (silent) setAutoSaveState("saving");
    else setSavingAction(targetStatus);

    try {
      const currentId = recordIdRef.current;
      const response = await fetch(currentId ? `/api/admin/contents/${currentId}` : "/api/admin/contents", {
        method: currentId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload(targetStatus, silent)),
      });
      const data = await response.json();
      if (!response.ok) {
        if (silent) setAutoSaveState("error");
        else toast(data.error || "Unable to save the article.", "error");
        return;
      }
      const saved = data.content;
      if (saved?.id && !currentId) {
        recordIdRef.current = Number(saved.id);
        setRecordId(Number(saved.id));
        window.history.replaceState(null, "", `/admin/blogs/${saved.id}`);
      }
      if (saved?.slug) setSlug(String(saved.slug));
      setStatus(targetStatus);
      setDirty(false);
      setAutoSaveState("saved");
      setLastSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      if (!silent) {
        toast(targetStatus === "PUBLISHED" ? "Article published." : targetStatus === "SCHEDULED" ? "Article scheduled." : "Draft saved.", "success");
        if (targetStatus !== "DRAFT") router.refresh();
      }
    } catch {
      if (silent) setAutoSaveState("error");
      else toast("Network error while saving the article.", "error");
    } finally {
      if (!silent) setSavingAction(null);
    }
  }, [title, slug, uploading, imagePreview, uploadError, wordCount, scheduledAt, buildPayload, toast, router]);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (!dirty || status === "PUBLISHED" || status === "SCHEDULED" || title.trim().length < 3) return;
    if (autoSaveTimer.current) window.clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = window.setTimeout(() => { void persistBlog("DRAFT", true); }, 2500);
    return () => {
      if (autoSaveTimer.current) window.clearTimeout(autoSaveTimer.current);
    };
  }, [dirty, title, status, persistBlog]);

  const uploadImage = (file: File) => {
    setUploadError("");
    if (!file.type.startsWith("image/")) {
      setUploadError("Choose a valid image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image must be 5 MB or smaller.");
      return;
    }
    const preview = URL.createObjectURL(file);
    setImagePreview((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return preview;
    });
    setUploading(true);
    setUploadProgress(0);
    const request = new XMLHttpRequest();
    const formData = new FormData();
    formData.append("file", file);
    formData.append("altText", imageAlt.trim());
    request.open("POST", "/api/admin/media");
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) setUploadProgress(Math.round((event.loaded / event.total) * 100));
    };
    request.onload = () => {
      let data: { media?: MediaOption; error?: string } = {};
      try { data = JSON.parse(request.responseText) as typeof data; } catch { /* malformed response */ }
      if (request.status < 200 || request.status >= 300 || !data.media?.url) {
        setUploadError(data.error || "Image upload failed. Try again.");
        setUploading(false);
        return;
      }
      setFeaturedImage(data.media.url);
      setMedia((current) => [data.media!, ...current]);
      setUploadProgress(100);
      setImagePreview("");
      setUploading(false);
      markDirty();
      toast("Featured image uploaded.", "success");
    };
    request.onerror = () => {
      setUploadError("Network error while uploading. Your local preview is still available.");
      setUploading(false);
    };
    request.send(formData);
  };

  const removeFeaturedImage = () => {
    setFeaturedImage("");
    setImagePreview("");
    setUploadProgress(0);
    setUploadError("");
    if (fileInput.current) fileInput.current.value = "";
    markDirty();
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((current) => current.includes(tag) ? current.filter((value) => value !== tag) : [...current, tag]);
    markDirty();
  };

  const addTag = () => {
    const value = tagEntry.trim();
    if (value && !selectedTags.includes(value)) {
      setSelectedTags((current) => [...current, value]);
      markDirty();
    }
    setTagEntry("");
  };

  const insertMarkdown = () => {
    if (!markdownText.trim()) {
      setMarkdownError("Paste Markdown or choose a .md file first.");
      return;
    }
    editor?.commands.setContent(markdownToHtml(markdownText));
    setBodyHtml(editor?.getHTML() || markdownToHtml(markdownText));
    setWordCount(editor?.storage.characterCount?.words?.() ?? 0);
    markDirty();
    setMarkdownOpen(false);
    setMarkdownError("");
    toast("Markdown inserted and formatted.", "success");
  };

  const insertLink = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editor) return;
    if (!linkUrl.trim()) editor.chain().focus().unsetLink().run();
    else {
      const href = /^(https?:\/\/|mailto:|\/|#)/i.test(linkUrl.trim()) ? linkUrl.trim() : `https://${linkUrl.trim()}`;
      editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    }
    setLinkOpen(false);
    setLinkUrl("");
  };

  const contentHtml = editor?.getHTML() || bodyHtml;
  const visibleImage = imagePreview || featuredImage;
  const currentStepIndex = STEPS.findIndex((item) => item.id === step);

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link
          href="/dashboard"
          className={styles.backLink}
          onClick={(event) => {
            event.preventDefault();
            document.cookie = "gendam-admin-section=/admin/blogs; path=/; max-age=86400; samesite=lax";
            window.history.replaceState(null, "", "/dashboard");
            router.push("/dashboard");
          }}
        >
          <ArrowLeft size={16} /> All articles
        </Link>
        <div className={styles.topbarInfo}>
          <span className={styles.statusBadge}>{status.toLowerCase()}</span>
          <span className={styles.autosave}>
            {autoSaveState === "saving" ? <Loader2 className={styles.spin} size={14} /> : autoSaveState === "saved" ? <Check size={14} /> : null}
            {autoSaveState === "saving" ? "Saving…" : autoSaveState === "saved" ? `Saved${lastSavedAt ? ` at ${lastSavedAt}` : ""}` : autoSaveState === "error" ? "Save failed" : dirty ? "Unsaved changes" : "Autosave ready"}
          </span>
        </div>
      </header>

      <section className={styles.shell}>
        <div className={styles.heading}>
          <div>
            <p className={styles.eyebrow}>Rehas Gendam · EDITORIAL STUDIO</p>
            <h1>{recordId ? "Edit article" : "Create an article"}</h1>
            <p>Shape a thoughtful story, refine its search presence, then publish when it is ready.</p>
          </div>
          <div className={styles.scorePill}><span>{seoScore}</span><small>SEO score</small></div>
        </div>

        <nav className={styles.stepper} aria-label="Publishing workflow">
          {STEPS.map((item, index) => (
            <button
              type="button"
              key={item.id}
              className={`${styles.step} ${item.id === step ? styles.stepActive : ""} ${index < currentStepIndex ? styles.stepComplete : ""}`}
              onClick={() => setStep(item.id)}
              aria-current={item.id === step ? "step" : undefined}
            >
              <span className={styles.stepNumber}>{index < currentStepIndex ? <Check size={16} /> : index + 1}</span>
              <span className={styles.stepCopy}><strong>{item.title}</strong><small>{item.caption}</small></span>
            </button>
          ))}
        </nav>

        {step === "content" && (
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div><p className={styles.eyebrow}>01 / CONTENT</p><h2>Start with your story</h2></div>
              <label className={styles.languageSelect}>Language
                <select value={lang} onChange={(event) => { setLang(event.target.value as "en" | "hi"); markDirty(); }}>
                  <option value="en">English</option><option value="hi">हिन्दी</option>
                </select>
              </label>
            </div>

            <div className={styles.field}>
              <label htmlFor="article-title">Article title <span className={styles.required}>Required</span></label>
              <input id="article-title" className={styles.titleInput} value={title} onChange={(event) => handleTitleChange(event.target.value)} placeholder="Give your article a clear, compelling title" maxLength={180} />
              <small>{title.length}/180 characters</small>
            </div>
            <div className={styles.field}>
              <label htmlFor="article-excerpt">Excerpt</label>
              <textarea id="article-excerpt" rows={3} value={excerpt} onChange={(event) => { setExcerpt(event.target.value); markDirty(); }} placeholder="A concise introduction for readers and search results" maxLength={500} />
              <small>{excerpt.length}/500 characters</small>
            </div>

            <div className={styles.gridTwo}>
              <div className={styles.field}>
                <label htmlFor="article-category">Category</label>
                <select id="article-category" value={categoryId} onChange={(event) => { setCategoryId(event.target.value); markDirty(); }}>
                  <option value="">Uncategorized</option>
                  {categories.map((category) => <option key={category.id} value={category.id}>{lang === "hi" ? category.name_hi : category.name_en}</option>)}
                </select>
              </div>
              <div className={styles.field}>
                <label htmlFor="article-author">Author</label>
                <input id="article-author" value={authorName} onChange={(event) => { setAuthorName(event.target.value); markDirty(); }} placeholder="Your name" maxLength={120} />
              </div>
              <div className={styles.field}>
                <label htmlFor="article-slug">URL slug <span className={styles.required}>Required</span></label>
                <input id="article-slug" value={slug} onChange={(event) => { setSlugTouched(true); setSlug(slugify(event.target.value)); markDirty(); }} placeholder="article-url-slug" />
              </div>
            </div>

            <div className={styles.field}>
              <label>Tags</label>
              <div className={styles.tagList}>
                {lookupsLoading && <span className={styles.skeleton} aria-label="Loading tags" />}
                {tags.map((tag) => <button key={tag.id} type="button" className={`${styles.tag} ${selectedTags.includes(tag.slug) ? styles.tagSelected : ""}`} onClick={() => toggleTag(tag.slug)}>{lang === "hi" ? tag.name_hi : tag.name_en}</button>)}
                {selectedTags.filter((tag) => !tags.some((option) => option.slug === tag)).map((tag) => <button type="button" key={tag} className={`${styles.tag} ${styles.tagSelected}`} onClick={() => toggleTag(tag)}>{tag}<X size={12} /></button>)}
              </div>
              <div className={styles.inlineEntry}><input aria-label="Add custom tag" value={tagEntry} onChange={(event) => setTagEntry(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addTag(); } }} placeholder="Add a tag" /><button type="button" className={styles.buttonSecondary} onClick={addTag}>Add tag</button></div>
            </div>

            <div className={styles.field}>
              <div className={styles.labelLine}><label htmlFor="featured-image">Featured image</label><span>JPG, PNG, WebP or GIF · up to 5 MB</span></div>
              <input ref={fileInput} id="featured-image" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml" className={styles.hiddenInput} onChange={(event) => { const file = event.target.files?.[0]; if (file) uploadImage(file); }} />
              {visibleImage ? (
                <div className={styles.imageCard}>
                  <img src={visibleImage} alt={imageAlt || "Featured image preview"} className={styles.featuredPreview} />
                  <div className={styles.imageControls}>
                    <button type="button" className={styles.buttonSecondary} onClick={() => fileInput.current?.click()}><Upload size={15} /> Replace</button>
                    <button type="button" className={styles.buttonDanger} onClick={removeFeaturedImage}><Trash2 size={15} /> Remove</button>
                  </div>
                  {uploading && <div className={styles.progressWrap}><progress className={styles.progress} value={uploadProgress} max={100} /><small>Uploading and optimizing · {uploadProgress}%</small></div>}
                </div>
              ) : (
                <button type="button" className={styles.dropzone} onClick={() => fileInput.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const file = event.dataTransfer.files[0]; if (file) uploadImage(file); }}>
                  <span className={styles.dropIcon}><ImageIcon size={22} /></span><strong>Choose a featured image</strong><small>It appears at the top of your article and in sharing cards.</small>
                </button>
              )}
              {uploadError && <p role="alert" className={styles.errorText}>{uploadError}</p>}
              <div className={styles.gridTwo}>
                <div className={styles.field}>
                  <label htmlFor="image-alt">Image alt text</label>
                  <input id="image-alt" value={imageAlt} maxLength={200} onChange={(event) => { setImageAlt(event.target.value); markDirty(); }} placeholder="Describe the image for accessibility" />
                  <small>Optional, but recommended for accessibility and search.</small>
                </div>
                {media.length > 0 && <div className={styles.field}>
                  <label htmlFor="media-library">Choose from media library</label>
                  <select id="media-library" value="" onChange={(event) => { const selected = media.find((item) => item.url === event.target.value); if (selected) { setFeaturedImage(selected.url); setImageAlt(selected.alt_text || ""); setImagePreview(""); markDirty(); } }}>
                    <option value="">Select an existing image</option>{media.map((item) => <option key={item.id} value={item.url}>{item.filename}</option>)}
                  </select>
                </div>}
                <div className={styles.field}>
                  <label htmlFor="featured-image-url">Or use an image URL</label>
                  <input id="featured-image-url" value={featuredImage} onChange={(event) => { setFeaturedImage(event.target.value); setImagePreview(""); markDirty(); }} placeholder="https://… or /images/…" />
                </div>
              </div>
            </div>

            <div className={styles.editorHead}>
              <div><label>Article body</label><small>{wordCount} words · about {readingTime} min read</small></div>
              <button type="button" className={styles.buttonSecondary} onClick={() => { setMarkdownOpen(true); setMarkdownError(""); }}><FileText size={15} /> Import Markdown</button>
            </div>
            <div className={styles.editorToolbar}>
              <ToolbarButton label="Undo" onClick={() => editor?.chain().focus().undo().run()} disabled={!editor?.can().undo()}><Undo2 /></ToolbarButton>
              <ToolbarButton label="Redo" onClick={() => editor?.chain().focus().redo().run()} disabled={!editor?.can().redo()}><Redo2 /></ToolbarButton>
              <span className={styles.toolbarDivider} />
              <ToolbarButton label="Heading 1" onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()} active={editor?.isActive("heading", { level: 1 })}><Heading1 /></ToolbarButton>
              <ToolbarButton label="Heading 2" onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} active={editor?.isActive("heading", { level: 2 })}><Heading2 /></ToolbarButton>
              <ToolbarButton label="Heading 3" onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()} active={editor?.isActive("heading", { level: 3 })}><Heading3 /></ToolbarButton>
              <span className={styles.toolbarDivider} />
              <ToolbarButton label="Bold" onClick={() => editor?.chain().focus().toggleBold().run()} active={editor?.isActive("bold")}><Bold /></ToolbarButton>
              <ToolbarButton label="Italic" onClick={() => editor?.chain().focus().toggleItalic().run()} active={editor?.isActive("italic")}><Italic /></ToolbarButton>
              <ToolbarButton label="Bullet list" onClick={() => editor?.chain().focus().toggleBulletList().run()} active={editor?.isActive("bulletList")}><List /></ToolbarButton>
              <ToolbarButton label="Numbered list" onClick={() => editor?.chain().focus().toggleOrderedList().run()} active={editor?.isActive("orderedList")}><ListOrdered /></ToolbarButton>
              <ToolbarButton label="Quote" onClick={() => editor?.chain().focus().toggleBlockquote().run()} active={editor?.isActive("blockquote")}><Quote /></ToolbarButton>
              <ToolbarButton label="Code block" onClick={() => editor?.chain().focus().toggleCodeBlock().run()} active={editor?.isActive("codeBlock")}><Code2 /></ToolbarButton>
              <ToolbarButton label="Insert table" onClick={() => editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><TableIcon /></ToolbarButton>
              <ToolbarButton label="Horizontal rule" onClick={() => editor?.chain().focus().setHorizontalRule().run()}><Minus /></ToolbarButton>
              <ToolbarButton label="Insert link" onClick={() => { setLinkUrl(String(editor?.getAttributes("link").href || "")); setLinkOpen(true); }}><Link2 /></ToolbarButton>
              <ToolbarButton label="Find text" onClick={() => setSearchOpen((open) => !open)}><Search /></ToolbarButton>
            </div>
            {searchOpen && <div className={styles.searchBar}><Search size={15} /><input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Find in article" /><span>{searchText ? articleText.toLowerCase().split(searchText.toLowerCase()).length - 1 : 0} matches</span><button type="button" onClick={() => { setSearchOpen(false); setSearchText(""); }} aria-label="Close search"><X size={15} /></button></div>}
            <div className={styles.editorBody}><EditorContent editor={editor} /></div>
            <div className={styles.editorFoot}><span>{autoSaveState === "saving" ? "Saving draft…" : autoSaveState === "error" ? "Autosave failed — try saving manually." : autoSaveState === "saved" ? `Draft saved${lastSavedAt ? ` at ${lastSavedAt}` : ""}` : "Changes are autosaved while you write."}</span><span>{wordCount} words</span></div>
          </section>
        )}

        {step === "seo" && (
          <section className={styles.panel}>
            <div className={styles.panelHeader}><div><p className={styles.eyebrow}>02 / SEARCH</p><h2>Help the right readers find this</h2><p>Search checks update as your story and metadata change.</p></div><div className={styles.scoreLarge}>{seoScore}<small>/100</small></div></div>
            <div className={styles.seoGrid}>
              <div className={styles.seoFields}>
                <div className={styles.field}><label htmlFor="meta-title">Meta title</label><input id="meta-title" maxLength={160} value={metaTitle} onChange={(event) => { setMetaTitle(event.target.value); markDirty(); }} placeholder={title || "Search result title"} /><small>{(metaTitle || title).length}/160 · recommended 30–60</small></div>
                <div className={styles.field}><label htmlFor="meta-description">Meta description</label><textarea id="meta-description" maxLength={320} rows={4} value={metaDescription} onChange={(event) => { setMetaDescription(event.target.value); markDirty(); }} placeholder={excerpt || "Summarize what readers will learn"} /><small>{(metaDescription || excerpt).length}/320 · recommended 120–160</small></div>
                <div className={styles.field}><label htmlFor="primary-keyword">Primary keyword</label><input id="primary-keyword" value={primaryKeyword} onChange={(event) => { setPrimaryKeyword(event.target.value); markDirty(); }} placeholder="Main topic or search phrase" /></div>
                <div className={styles.field}><label htmlFor="secondary-keywords">Secondary keywords</label><input id="secondary-keywords" value={secondaryKeywords} onChange={(event) => { setSecondaryKeywords(event.target.value); markDirty(); }} placeholder="Related phrase, another topic" /><small>Separate phrases with commas.</small></div>
                <div className={styles.field}><label htmlFor="canonical-url">Canonical URL</label><input id="canonical-url" type="url" value={canonical} onChange={(event) => { setCanonical(event.target.value); markDirty(); }} placeholder="https://your-site.example/blog/article-slug" /><small>Leave blank to use the article URL.</small></div>
                <div className={styles.field}><label htmlFor="og-title">Open Graph title</label><input id="og-title" maxLength={160} value={ogTitle} onChange={(event) => { setOgTitle(event.target.value); markDirty(); }} placeholder={metaTitle || title || "Title for social sharing"} /></div>
                <div className={styles.field}><label htmlFor="og-description">Open Graph description</label><textarea id="og-description" maxLength={320} rows={3} value={ogDescription} onChange={(event) => { setOgDescription(event.target.value); markDirty(); }} placeholder={metaDescription || excerpt || "Description for social sharing"} /></div>
                <div className={styles.field}><label htmlFor="og-image">Open Graph image URL</label><input id="og-image" value={ogImage} onChange={(event) => { setOgImage(event.target.value); markDirty(); }} placeholder={featuredImage || "Social sharing image URL"} /></div>
                <label className={styles.toggle}><input type="checkbox" checked={noIndex} onChange={(event) => { setNoIndex(event.target.checked); markDirty(); }} /><span><strong>Discourage search indexing</strong><small>Set noindex for this article. Readers with a direct link can still access it.</small></span></label>
              </div>
              <aside className={styles.analysis}>
                <div className={styles.analysisHeading}><div><span className={styles.eyebrow}>LIVE ANALYSIS</span><strong>SEO checklist</strong></div><span className={styles.scoreMini}>{seoScore}</span></div>
                <div className={styles.checkList}>{seoChecks.map((item) => <div className={styles.checkRow} key={item.label}><StatusMark status={item.status} /><div><strong>{item.label}</strong><small>{item.detail}</small></div><span className={`${styles.checkStatus} ${item.status === "Passed" ? styles.passed : item.status === "Warning" ? styles.warning : styles.failed}`}>{item.status}</span></div>)}</div>
              </aside>
            </div>
          </section>
        )}

        {step === "preview" && (
          <section className={styles.panel}>
            <div className={styles.panelHeader}><div><p className={styles.eyebrow}>03 / PREVIEW</p><h2>A reader’s view</h2><p>Review the article before it goes live.</p></div><button type="button" className={styles.buttonSecondary} onClick={() => setStep("content")}><FileText size={15} /> Back to writing</button></div>
            <article className={styles.articlePreview}>
              <div className={styles.previewMasthead}><span>Rehas Gendam</span><span>Knowledge &amp; culture</span></div>
              {visibleImage && <img className={styles.previewImage} src={visibleImage} alt={imageAlt || title || "Article featured image"} />}
              <div className={styles.previewContent}>
                <div className={styles.previewMeta}><span>{categories.find((category) => String(category.id) === categoryId)?.[lang === "hi" ? "name_hi" : "name_en"] || "Article"}</span><span>{wordCount ? `${readingTime} min read` : ""}</span>{initial?.published_at && <time>{new Date(initial.published_at).toLocaleDateString()}</time>}</div>
                <h1>{title || "Your article title"}</h1>
                {excerpt && <p className={styles.previewExcerpt}>{excerpt}</p>}
                {authorName && <p className={styles.previewAuthor}>By {authorName}</p>}
                <div className={styles.previewBody} dangerouslySetInnerHTML={{ __html: contentHtml || "<p>Your article content will appear here.</p>" }} />
                {selectedTags.length > 0 && <div className={styles.previewTags}>{selectedTags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
              </div>
            </article>
          </section>
        )}

        {step === "publish" && (
          <section className={styles.panel}>
            <div className={styles.panelHeader}><div><p className={styles.eyebrow}>04 / PUBLISH</p><h2>Ready to share your work?</h2><p>Save a draft, publish now, or schedule a future release.</p></div><span className={styles.statusBadge}>{status.toLowerCase()}</span></div>
            <div className={styles.publishLayout}>
              <div className={styles.publishOptions}>
                <label className={styles.field}><span>Visibility</span><select value={visibility} onChange={(event) => { setVisibility(event.target.value as typeof visibility); markDirty(); }}><option value="PUBLIC">Public · Listed on the site</option><option value="UNLISTED">Unlisted · Direct link only</option><option value="PRIVATE">Private</option></select></label>
                <label className={styles.field}><span>Publication</span><select value={status} onChange={(event) => { setStatus(event.target.value as PublishStatus); markDirty(); }}><option value="DRAFT">Keep as draft</option><option value="PUBLISHED">Publish now</option><option value="SCHEDULED">Schedule</option></select></label>
                {status === "SCHEDULED" && <label className={styles.field}><span>Publish date and time</span><input type="datetime-local" value={scheduledAt} onChange={(event) => { setScheduledAt(event.target.value); markDirty(); }} /></label>}
                <div className={styles.publishActions}>
                  <button type="button" className={styles.buttonSecondary} disabled={savingAction !== null} onClick={() => void persistBlog("DRAFT")}><FileText size={16} /> Save draft</button>
                  <button type="button" className={styles.buttonPrimary} disabled={savingAction !== null} onClick={() => void persistBlog(status === "SCHEDULED" ? "SCHEDULED" : "PUBLISHED")}>{savingAction ? <Loader2 className={styles.spin} size={16} /> : <Send size={16} />}{status === "SCHEDULED" ? "Schedule article" : "Publish article"}</button>
                </div>
                <p className={styles.publishNote}>You can continue editing after saving a draft. Publishing updates the public article page.</p>
              </div>
              <aside className={styles.publishSummary}>
                <h3>Before you publish</h3>
                <ul>
                  <li className={title.trim().length >= 3 ? styles.summaryReady : styles.summaryMissing}><StatusMark status={title.trim().length >= 3 ? "Passed" : "Failed"} />Article title</li>
                  <li className={wordCount >= 5 ? styles.summaryReady : styles.summaryMissing}><StatusMark status={wordCount >= 5 ? "Passed" : "Failed"} />Article content (5+ words)</li>
                  <li className={slugify(slug || title) ? styles.summaryReady : styles.summaryMissing}><StatusMark status={slugify(slug || title) ? "Passed" : "Failed"} />Valid URL slug</li>
                  <li className={uploading ? styles.summaryMissing : styles.summaryReady}><StatusMark status={uploading ? "Warning" : "Passed"} />Featured image upload complete</li>
                  {status === "SCHEDULED" && <li className={scheduledAt && new Date(scheduledAt).getTime() > Date.now() ? styles.summaryReady : styles.summaryMissing}><StatusMark status={scheduledAt && new Date(scheduledAt).getTime() > Date.now() ? "Passed" : "Failed"} />Future publication time</li>}
                </ul>
                <div className={styles.scoreSummary}><span>SEO score</span><strong>{seoScore}<small>/100</small></strong></div>
                <button type="button" className={styles.textButton} onClick={() => setStep("seo")}>Review SEO checks <ArrowRight size={14} /></button>
              </aside>
            </div>
          </section>
        )}

        <footer className={styles.workflowFooter}>
          <button type="button" className={styles.buttonSecondary} onClick={() => setStep(STEPS[Math.max(0, currentStepIndex - 1)].id)} disabled={currentStepIndex === 0}><ArrowLeft size={15} /> Previous</button>
          {step !== "publish" ? <button type="button" className={styles.buttonPrimary} onClick={() => setStep(STEPS[Math.min(STEPS.length - 1, currentStepIndex + 1)].id)}>Continue <ArrowRight size={15} /></button> : <span className={styles.footerHint}>Every change is kept as you move between steps.</span>}
        </footer>
      </section>

      {markdownOpen && <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setMarkdownOpen(false); }}>
        <section className={`${styles.modal} ${styles.markdownModal}`} role="dialog" aria-modal="true" aria-labelledby="markdown-title">
          <header className={styles.modalHeader}><div><h2 id="markdown-title">Import Markdown</h2><p>Convert headings, tables, lists, links and code into formatted article content.</p></div><button type="button" className={styles.iconButton} onClick={() => setMarkdownOpen(false)} aria-label="Close Markdown import"><X size={18} /></button></header>
          <div className={styles.markdownToolbar}><input ref={markdownInput} type="file" accept=".md,.markdown,text/markdown,text/plain" className={styles.hiddenInput} onChange={(event) => { const file = event.target.files?.[0]; if (file) { setMarkdownFileName(file.name); void file.text().then(setMarkdownText); setMarkdownError(""); } }} /><button type="button" className={styles.buttonSecondary} onClick={() => markdownInput.current?.click()}><Upload size={15} />{markdownFileName || "Choose .md file"}</button><div className={styles.segmented}><button type="button" className={markdownTab === "source" ? styles.segmentActive : ""} onClick={() => setMarkdownTab("source")}>Markdown</button><button type="button" className={markdownTab === "preview" ? styles.segmentActive : ""} onClick={() => setMarkdownTab("preview")}>Formatted preview</button></div></div>
          {markdownTab === "source" ? <textarea className={styles.markdownSource} value={markdownText} onChange={(event) => { setMarkdownText(event.target.value); setMarkdownError(""); }} placeholder={"# Article title\n\nWrite or paste Markdown here…"} /> : <div className={`${styles.markdownSource} ${styles.markdownPreview}`} dangerouslySetInnerHTML={{ __html: markdownToHtml(markdownText) || "<p>Formatted Markdown will appear here.</p>" }} />}
          {markdownError && <p className={styles.errorText} role="alert">{markdownError}</p>}
          <footer className={styles.modalFooter}><button type="button" className={styles.buttonSecondary} onClick={() => setMarkdownOpen(false)}>Cancel</button><button type="button" className={styles.buttonPrimary} onClick={insertMarkdown}><Check size={16} /> Insert &amp; format</button></footer>
        </section>
      </div>}

      {linkOpen && <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setLinkOpen(false); }}><section className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="link-title"><header className={styles.modalHeader}><div><h2 id="link-title">Add a link</h2><p>Enter a full URL or a path on your website.</p></div><button type="button" className={styles.iconButton} onClick={() => setLinkOpen(false)} aria-label="Close link dialog"><X size={18} /></button></header><form onSubmit={insertLink}><div className={styles.field}><label htmlFor="editor-link-url">Link URL</label><input id="editor-link-url" autoFocus value={linkUrl} onChange={(event) => setLinkUrl(event.target.value)} placeholder="https://example.com or /about" /></div><footer className={styles.modalFooter}><button type="button" className={styles.buttonSecondary} onClick={() => setLinkOpen(false)}>Cancel</button><button type="submit" className={styles.buttonPrimary}>Apply link</button></footer></form></section></div>}
    </main>
  );
}

function ToolbarButton({
  label,
  onClick,
  active = false,
  disabled = false,
  children,
}: {
  label: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return <button type="button" title={label} aria-label={label} aria-pressed={active} disabled={disabled} onClick={onClick} className={`${styles.toolbarButton} ${active ? styles.toolbarActive : ""}`}>{React.cloneElement(children as React.ReactElement<{ size?: number }>, { size: 16 })}</button>;
}

function StatusMark({ status }: { status: CheckStatus }) {
  if (status === "Passed") return <Check className={styles.markPassed} size={15} />;
  if (status === "Warning") return <Eye className={styles.markWarning} size={15} />;
  return <X className={styles.markFailed} size={15} />;
}
