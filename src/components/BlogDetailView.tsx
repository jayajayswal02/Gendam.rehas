"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import type { PublishedBlog } from "@/lib/blog";

export function BlogDetailView({
  article,
  related,
}: {
  article: PublishedBlog;
  related: PublishedBlog[];
}) {
  const { t, lang } = useLanguage();
  const locale = article.lang === "hi" ? "hi-IN" : "en-US";
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.seoDescription || article.excerpt,
    image: article.ogImage || article.featuredImage || undefined,
    datePublished: article.publishedAt || undefined,
    dateModified: article.updatedAt || undefined,
    author: article.authorName ? { "@type": "Person", name: article.authorName } : undefined,
    mainEntityOfPage: article.canonicalUrl || undefined,
  };
  const safeStructuredData = JSON.stringify(structuredData).replace(/</g, "\\u003c");

  return (
    <div className="bg-[var(--background)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeStructuredData }} />
      <div className="bg-[var(--primary-dark)] text-white py-14 sm:py-16 border-b border-[var(--secondary)]/45 relative overflow-hidden">
        <div className="absolute inset-0 celestial-stars opacity-25 pointer-events-none" />
        <div className="relative site-container max-w-4xl">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[var(--secondary)] hover:text-[var(--secondary-light)] mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.blog.backToAll}
          </Link>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            {article.category && (
              <span className="px-3 py-1 rounded-full bg-[var(--secondary)] text-[var(--primary-dark)] text-xs font-semibold">
                {article.category}
              </span>
            )}
            <span className="text-xs text-white/75 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {article.readingTime} min read
            </span>
            {article.publishedAt && (
              <time className="text-xs text-white/75" dateTime={article.publishedAt}>
                {new Date(article.publishedAt).toLocaleDateString(locale, {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
            )}
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold leading-tight">
            {article.title}
          </h1>
          {article.excerpt && (
            <p className="text-white/80 text-base sm:text-lg mt-4 leading-relaxed">
              {article.excerpt}
            </p>
          )}
        </div>
      </div>

      <article className="site-container max-w-4xl py-12 sm:py-16">
        {article.featuredImage && (
          <img
            src={article.featuredImage}
            alt={article.featuredImageAlt || article.title}
            className="w-full max-h-[28rem] object-cover rounded-[var(--radius-lg)] border border-[var(--border)] mb-8"
          />
        )}
        <div className="rounded-[var(--radius-lg)] bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-sm)] p-7 sm:p-11">
          <div
            className="prose-content"
            dangerouslySetInnerHTML={{ __html: article.bodyHtml || "" }}
          />
          {article.authorName && (
            <p className="mt-8 pt-5 border-t border-[var(--border)] text-sm text-[var(--text-secondary)]">
              {lang === "hi" ? "लेखक" : "By"} {article.authorName}
            </p>
          )}
          {article.tags.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-1 text-xs text-[var(--text-secondary)]">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {related.length > 0 && (
          <div className="mt-12">
            <h2 className="font-display text-2xl font-semibold text-[var(--primary)] mb-5">
              {t.blog.continueReading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/blog/${item.slug}`}
                  className="gold-border-card p-5 flex flex-col justify-between group"
                >
                  <div>
                    {item.category && (
                      <span className="text-[11px] font-semibold text-[var(--primary)] bg-[var(--primary-light)] px-2.5 py-0.5 rounded-full">
                        {item.category}
                      </span>
                    )}
                    <h3 className="font-display text-lg font-semibold text-[var(--primary)] mt-3 mb-2">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4">
                      {item.excerpt}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)]">
                    {t.blog.readArticle}
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--secondary)]" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
