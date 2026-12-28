"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Clock, Search } from "lucide-react";
import type { PublishedBlog } from "@/lib/blog";
import { useLanguage } from "./LanguageProvider";

export function BlogSection({
  articles,
  standalone = false,
}: {
  articles: PublishedBlog[];
  standalone?: boolean;
}) {
  const { t, lang } = useLanguage();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((article) => {
      const catOk = activeCategory === "All" || article.category === activeCategory;
      const localizedCat = article.category.toLowerCase();
      const textOk =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        localizedCat.includes(q);
      return catOk && textOk;
    });
  }, [articles, query, activeCategory]);

  const categories = [...new Set(articles.map((article) => article.category).filter(Boolean))];
  const featured = articles.find((article) => article.featured) || articles[0];

  return (
    <section
      id="blog"
      className={`${standalone ? "py-14 sm:py-20" : "py-20 sm:py-24"} bg-[var(--background)] relative`}
    >
      <div className="site-container">
        {!standalone && (
          <div className="max-w-3xl mx-auto text-center mb-12">
            <div className="ornate-divider text-xs uppercase tracking-[0.18em] font-semibold text-[var(--primary)] mb-4">
              {t.blog.eyebrow}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[var(--primary)] mb-4">
              {t.blog.heading}
            </h2>
            <p className="text-[var(--text-secondary)] text-base sm:text-lg leading-relaxed">
              {t.blog.lead}
            </p>
          </div>
        )}

        {featured && activeCategory === "All" && !query.trim() && (
          <Link
            href={`/blog/${featured.slug}`}
            className="block mb-10 rounded-[var(--radius-lg)] bg-[var(--primary-dark)] text-white p-7 sm:p-10 border border-[var(--secondary)]/55 shadow-[var(--shadow-md)] hover:shadow-[var(--shadow-lg)] transition-shadow group relative overflow-hidden"
          >
            <div className="absolute inset-0 celestial-stars opacity-25 pointer-events-none" />
            {featured.featuredImage && (
              <img
                src={featured.featuredImage}
                alt={featured.featuredImageAlt || featured.title}
                className="absolute inset-0 h-full w-full object-cover opacity-20"
              />
            )}
            <div className="relative max-w-3xl">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className="px-3 py-1 rounded-full bg-[var(--secondary)] text-[var(--primary-dark)] text-[11px] font-semibold uppercase tracking-wider">
                  {t.blog.featuredBadge}
                </span>
                <span className="text-xs text-[var(--secondary-light)]/90 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {featured.readingTime} min read
                </span>
              </div>
              <h3 className="font-display text-2xl sm:text-4xl font-semibold text-white group-hover:text-[var(--secondary-light)] transition-colors mb-3">
                {featured.title}
              </h3>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed mb-5">
                {featured.excerpt}
              </p>
              {featured.authorName && (
                <p className="mb-4 text-xs text-[var(--secondary-light)]/80">
                  {featured.authorName}
                </p>
              )}
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--secondary)]">
                {t.blog.readFull}
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        )}

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-9">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory("All")}
              className={`px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium border transition-colors cursor-pointer ${
                activeCategory === "All"
                  ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                  : "bg-[var(--surface)] text-[var(--text-primary)] border-[var(--border)] hover:border-[var(--secondary)]"
              }`}
            >
              {t.blog.allCategoryLabel}
            </button>
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium border transition-colors cursor-pointer ${
                    active
                      ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                      : "bg-[var(--surface)] text-[var(--text-primary)] border-[var(--border)] hover:border-[var(--secondary)]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.blog.searchPlaceholder}
              aria-label={t.blog.searchAria}
              className="w-full pl-10 pr-4 py-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-sm text-[var(--text-primary)] focus:border-[var(--primary)]"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--border)] p-10 text-center">
            <BookOpen className="w-8 h-8 text-[var(--secondary)] mx-auto mb-3" />
            <p className="text-sm text-[var(--text-secondary)]">
              {query
                ? `${t.blog.emptyPrefix} “${query}”. ${t.blog.emptySuffix}`
                : lang === "hi"
                  ? "अभी कोई प्रकाशित लेख उपलब्ध नहीं है।"
                  : "No published articles are available yet."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((article, idx) => (
              <motion.article
                key={article.slug}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.04 }}
                className="gold-border-card p-6 sm:p-7 flex flex-col justify-between group"
              >
                <div>
                  {article.featuredImage && (
                    <Link href={`/blog/${article.slug}`} className="mb-5 block overflow-hidden rounded-[var(--radius-md)]">
                      <img
                        src={article.featuredImage}
                        alt={article.featuredImageAlt || article.title}
                        className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </Link>
                  )}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="px-3 py-1 rounded-full bg-[var(--primary-light)] text-[var(--primary)] text-[11px] font-semibold">
                      {article.category || (lang === "hi" ? "अन्य" : "Uncategorized")}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)] flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {article.readingTime} min read
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[var(--primary)] mb-2.5 group-hover:text-[var(--primary-dark)]">
                    <Link href={`/blog/${article.slug}`}>{article.title}</Link>
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-5">
                    {article.excerpt}
                  </p>
                  {article.tags.length > 0 && (
                    <div className="mb-4 flex flex-wrap gap-2">
                      {article.tags.slice(0, 4).map((tag) => (
                        <span key={tag} className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] text-[var(--text-secondary)]">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  {article.authorName && (
                    <p className="mb-4 text-xs text-[var(--text-secondary)]">
                      {lang === "hi" ? "लेखक" : "By"} {article.authorName}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between">
                  <span className="text-xs text-[var(--text-secondary)]">
                    {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString(t.blog.dateLocale, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    }) : ""}
                  </span>
                  <Link
                    href={`/blog/${article.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)]"
                  >
                    {t.blog.readShort}
                    <ArrowRight className="w-4 h-4 text-[var(--secondary)] transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {!standalone && (
          <div className="mt-10 text-center">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[var(--primary)] text-sm font-semibold hover:border-[var(--secondary)] transition-colors"
            >
              {t.blog.allArticles}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
