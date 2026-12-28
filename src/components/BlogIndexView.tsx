"use client";

import React from "react";
import { BlogSection } from "./BlogSection";
import { useLanguage } from "./LanguageProvider";
import type { PublishedBlog } from "@/lib/blog";

export function BlogIndexView({ articles }: { articles: PublishedBlog[] }) {
  const { t } = useLanguage();

  return (
    <div className="bg-[var(--background)]">
      <div className="bg-[var(--primary-dark)] text-white py-14 sm:py-16 border-b border-[var(--secondary)]/45 relative overflow-hidden">
        <div className="absolute inset-0 celestial-stars opacity-25 pointer-events-none" />
        <div className="relative site-container text-center max-w-3xl mx-auto">
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--secondary)] font-semibold mb-3">
            {t.blog.pageEyebrow}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold mb-4">
            {t.blog.pageHeading}
          </h1>
          <p className="text-white/80 text-base leading-relaxed">{t.blog.pageLead}</p>
        </div>
      </div>
      <BlogSection articles={articles} standalone />
    </div>
  );
}
