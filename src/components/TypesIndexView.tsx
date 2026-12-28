"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export function TypesIndexView() {
  const { t } = useLanguage();

  return (
    <div className="bg-[var(--background)]">
      <div className="bg-[var(--primary-dark)] text-white py-14 sm:py-16 border-b border-[var(--secondary)]/45 relative overflow-hidden">
        <div className="absolute inset-0 celestial-stars opacity-25 pointer-events-none" />
        <div className="relative site-container text-center max-w-3xl mx-auto">
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--secondary)] font-semibold mb-3">
            {t.types.indexEyebrow}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold mb-4">
            {t.types.heading}
          </h1>
          <p className="text-white/80 text-base leading-relaxed mb-4">{t.types.indexLead}</p>
          <p className="inline-flex items-center gap-2 text-xs text-[var(--secondary-light)]">
            <Info className="w-4 h-4 text-[var(--secondary)]" />
            {t.types.notePill}
          </p>
        </div>
      </div>

      <div className="site-container py-14 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {t.types.items.map((item) => (
            <Link
              key={item.slug}
              href={`/types/${item.slug}`}
              className="gold-border-card p-7 flex flex-col justify-between group"
            >
              <div>
                <h2 className="font-display text-2xl font-semibold text-[var(--primary)] mb-1.5">
                  {item.title}
                </h2>
                <p className="text-xs uppercase tracking-wider font-semibold text-[var(--secondary)] mb-3">
                  {item.subtitle}
                </p>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-5">
                  {item.shortDescription}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)]">
                {t.types.learnMore}
                <ArrowRight className="w-4 h-4 text-[var(--secondary)] transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
