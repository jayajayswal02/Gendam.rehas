"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { FaqItem } from "@/lib/faq";
import { useToast } from "./ui/ToastProvider";
import styles from "./FaqManagementPage.module.css";

interface FaqFormState {
  questionEn: string;
  answerEn: string;
  questionHi: string;
  answerHi: string;
  sortOrder: number;
  isActive: boolean;
}

const EMPTY_FORM: FaqFormState = {
  questionEn: "",
  answerEn: "",
  questionHi: "",
  answerHi: "",
  sortOrder: 0,
  isActive: true,
};

export default function FaqManagementPage() {
  const { toast: showToast } = useToast();
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "hidden">("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FaqFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadFaqs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/faqs", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load FAQs");
      }
      setFaqs(Array.isArray(data.faqs) ? data.faqs : []);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load FAQs",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadFaqs();
  }, [loadFaqs]);

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqs.filter((item) => {
      if (statusFilter === "active" && !item.isActive) return false;
      if (statusFilter === "hidden" && item.isActive) return false;
      if (!q) return true;
      return (
        item.questionEn.toLowerCase().includes(q) ||
        item.answerEn.toLowerCase().includes(q) ||
        item.questionHi.toLowerCase().includes(q) ||
        item.answerHi.toLowerCase().includes(q)
      );
    });
  }, [faqs, search, statusFilter]);

  const openCreateModal = () => {
    const nextOrder =
      faqs.length > 0 ? Math.max(...faqs.map((f) => f.sortOrder)) + 1 : 1;
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sortOrder: nextOrder });
    setModalOpen(true);
  };

  const openEditModal = (item: FaqItem) => {
    setEditingId(item.id);
    setForm({
      questionEn: item.questionEn,
      answerEn: item.answerEn,
      questionHi: item.questionHi,
      answerHi: item.answerHi,
      sortOrder: item.sortOrder,
      isActive: item.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.questionEn.trim().length < 3 || form.answerEn.trim().length < 3) {
      showToast("English question and answer are required.", "error");
      return;
    }

    setSaving(true);
    try {
      const url = editingId ? `/api/admin/faqs/${editingId}` : "/api/admin/faqs";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save FAQ");
      }

      showToast(
        editingId ? "FAQ updated successfully." : "FAQ created successfully.",
        "success"
      );
      setModalOpen(false);
      await loadFaqs();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to save FAQ",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item: FaqItem) => {
    try {
      const res = await fetch(`/api/admin/faqs/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionEn: item.questionEn,
          answerEn: item.answerEn,
          questionHi: item.questionHi,
          answerHi: item.answerHi,
          sortOrder: item.sortOrder,
          isActive: !item.isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update status");
      }
      setFaqs((prev) =>
        prev.map((f) => (f.id === item.id ? { ...f, isActive: !item.isActive } : f))
      );
      showToast(
        !item.isActive ? "FAQ is now visible on /faq." : "FAQ hidden from /faq.",
        "success"
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update status",
        "error"
      );
    }
  };

  const handleDelete = async (item: FaqItem) => {
    if (!window.confirm(`Delete FAQ "${item.questionEn}"?`)) return;
    try {
      const res = await fetch(`/api/admin/faqs/${item.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete FAQ");
      }
      setFaqs((prev) => prev.filter((f) => f.id !== item.id));
      showToast("FAQ deleted.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to delete FAQ",
        "error"
      );
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>FAQ Management</h1>
          <p className={styles.subtitle}>
            Manage bilingual (English &amp; Hindi) questions displayed on the public{" "}
            <code>/faq</code> page.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className={styles.primaryBtn}
        >
          <Plus size={18} />
          Add FAQ
        </button>
      </header>

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions or answers..."
            className={styles.searchInput}
          />
        </div>

        <div className={styles.filterTabs}>
          {(["all", "active", "hidden"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`${styles.filterTab} ${
                statusFilter === tab ? styles.filterTabActive : ""
              }`}
            >
              {tab === "all"
                ? `All (${faqs.length})`
                : tab === "active"
                ? `Active (${faqs.filter((f) => f.isActive).length})`
                : `Hidden (${faqs.filter((f) => !f.isActive).length})`}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className={styles.empty}>
          <Loader2 className="inline animate-spin mr-2" size={18} />
          Loading FAQs...
        </div>
      ) : filteredFaqs.length === 0 ? (
        <div className={styles.empty}>
          No FAQs match your current filter. Click &ldquo;Add FAQ&rdquo; to create one.
        </div>
      ) : (
        <div className={styles.list}>
          {filteredFaqs.map((item) => (
            <article key={item.id} className={styles.card}>
              <div className={styles.cardTop}>
                <div className={styles.cardMeta}>
                  <span className={styles.orderBadge}>#{item.sortOrder}</span>
                  <span
                    className={`${styles.statusBadge} ${
                      item.isActive ? styles.statusActive : styles.statusHidden
                    }`}
                  >
                    {item.isActive ? "Active" : "Hidden"}
                  </span>
                </div>

                <div className={styles.actions}>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(item)}
                    className={styles.iconBtn}
                    title={item.isActive ? "Hide from /faq" : "Show on /faq"}
                  >
                    {item.isActive ? <EyeOff size={15} /> : <Eye size={15} />}
                    {item.isActive ? "Hide" : "Show"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className={styles.iconBtn}
                  >
                    <Pencil size={15} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className={`${styles.iconBtn} ${styles.deleteBtn}`}
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              </div>

              <div>
                <h2 className={styles.questionEn}>{item.questionEn}</h2>
                <p className={styles.answerEn}>{item.answerEn}</p>
              </div>

              {(item.questionHi || item.answerHi) && (
                <div className={styles.hiBlock}>
                  <h3 className={styles.questionHi}>{item.questionHi}</h3>
                  <p className={styles.answerHi}>{item.answerHi}</p>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className={styles.modalBackdrop} role="dialog" aria-modal="true">
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>
                {editingId ? "Edit FAQ" : "Add New FAQ"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className={styles.iconBtn}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className={styles.formGrid}>
              <div className={styles.field}>
                <label className={styles.label}>Question (English) *</label>
                <input
                  type="text"
                  required
                  value={form.questionEn}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, questionEn: e.target.value }))
                  }
                  className={styles.input}
                  placeholder="Enter the question in English"
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Answer (English) *</label>
                <textarea
                  required
                  value={form.answerEn}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, answerEn: e.target.value }))
                  }
                  className={styles.textarea}
                  placeholder="Enter the answer in English"
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Question (Hindi)</label>
                <input
                  type="text"
                  value={form.questionHi}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, questionHi: e.target.value }))
                  }
                  className={styles.input}
                  placeholder="हिन्दी में प्रश्न लिखें (वैकल्पिक)"
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Answer (Hindi)</label>
                <textarea
                  value={form.answerHi}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, answerHi: e.target.value }))
                  }
                  className={styles.textarea}
                  placeholder="हिन्दी में उत्तर लिखें (वैकल्पिक)"
                />
              </div>

              <div className={styles.rowTwo}>
                <div className={styles.field}>
                  <label className={styles.label}>Sort Order</label>
                  <input
                    type="number"
                    min={0}
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        sortOrder: Number(e.target.value) || 0,
                      }))
                    }
                    className={styles.input}
                  />
                </div>

                <label className={styles.checkboxRow}>
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, isActive: e.target.checked }))
                    }
                  />
                  Visible on public /faq page
                </label>
              </div>

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className={styles.secondaryBtn}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className={styles.primaryBtn}
                >
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create FAQ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
