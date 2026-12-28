"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Brain } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { useLanguage } from "@/components/LanguageProvider";

export default function NotFound() {
  const { t } = useLanguage();

  return (
    <section className="min-h-[calc(100vh-76px)] bg-[var(--background)] flex items-center justify-center py-20 px-5">
      <div className="max-w-xl w-full text-center rounded-[var(--radius-lg)] bg-[var(--surface)] border border-[var(--secondary)]/60 shadow-[var(--shadow-lg)] p-8 sm:p-12">
        <div className="flex justify-center mb-5">
          <div className="w-16 h-16 rounded-full bg-[var(--primary-dark)] border-2 border-[var(--secondary)] flex items-center justify-center shadow-[var(--shadow-sm)]">
            <BrandMark className="w-11 h-11" />
          </div>
        </div>
        <p className="ornate-divider text-xs uppercase tracking-[0.18em] font-semibold text-[var(--primary)] mb-4">
          {t.notFound.eyebrow}
        </p>
        <h1 className="font-display text-5xl sm:text-6xl font-semibold text-[var(--primary)] mb-3">
          404
        </h1>
        <p className="text-[var(--text-secondary)] text-sm sm:text-base leading-relaxed mb-8">
          {t.notFound.description}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[var(--primary)] text-white text-sm font-semibold hover:bg-[var(--primary-dark)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.notFound.backHome}
          </Link>
          <Link
            href="/types"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[var(--secondary)] text-[var(--primary-dark)] text-sm font-semibold hover:bg-[var(--secondary-light)] transition-colors"
          >
            <Brain className="w-4 h-4" />
            {t.notFound.typesLink}
          </Link>
          <Link
            href="/blog"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-[var(--border)] text-[var(--primary)] text-sm font-semibold hover:border-[var(--secondary)] transition-colors"
          >
            <BookOpen className="w-4 h-4 text-[var(--secondary)]" />
            {t.notFound.articlesLink}
          </Link>
        </div>
      </div>
    </section>
  );
}
