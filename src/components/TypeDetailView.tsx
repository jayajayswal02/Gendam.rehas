"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Brain, Info, ShieldAlert } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export function TypeDetailView({ slug }: { slug: string }) {
  const { t } = useLanguage();
  const item = t.types.items.find((x) => x.slug === slug) ?? t.types.items[0];
  const others = t.types.items.filter((x) => x.slug !== slug);

  return (
    <div className="bg-[var(--background)]">
      <div className="bg-[var(--primary-dark)] text-white py-14 sm:py-16 border-b border-[var(--secondary)]/45 relative overflow-hidden">
        <div className="absolute inset-0 celestial-stars opacity-25 pointer-events-none" />
        <div className="relative site-container max-w-4xl">
          <Link
            href="/types"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[var(--secondary)] hover:text-[var(--secondary-light)] mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.types.detailBack}
          </Link>
          <p className="text-xs uppercase tracking-[0.16em] text-[var(--secondary-light)] mb-2">
            {t.types.detailBannerNote}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold mb-3">{item.title}</h1>
          <p className="text-white/80 text-base sm:text-lg">{item.subtitle}</p>
        </div>
      </div>

      <div className="site-container max-w-4xl py-12 sm:py-16 space-y-8">
        <div className="rounded-[var(--radius-lg)] bg-[var(--surface)] border border-[var(--border)] p-7 sm:p-9 space-y-5">
          <h2 className="font-display text-2xl font-semibold text-[var(--primary)]">
            {t.types.detailOverviewHeading}
          </h2>
          <p className="text-[15.5px] text-[var(--text-secondary)] leading-relaxed">
            {item.overview}
          </p>
          <div className="pt-2">
            <h3 className="font-display text-lg font-semibold text-[var(--primary)] mb-3">
              {t.types.detailElementsHeading}
            </h3>
            <ul className="space-y-2 text-sm text-[var(--text-primary)]/85">
              {item.traditionalFeatures.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--secondary)] mt-2 shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-[var(--radius-lg)] bg-[var(--primary-light)]/75 border border-[var(--secondary)]/50 p-7 sm:p-8 flex items-start gap-4">
          <Brain className="w-6 h-6 text-[var(--primary)] shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--primary)] mb-2">
              {t.types.detailPsychologyHeading}
            </h2>
            <p className="text-sm sm:text-[15px] text-[var(--text-primary)]/85 leading-relaxed">
              {item.psychologicalLens}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--border)] p-5 flex items-start gap-3">
            <Info className="w-5 h-5 text-[var(--secondary)] shrink-0 mt-0.5" />
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {item.culturalNote}
            </p>
          </div>
          <div className="rounded-[var(--radius-md)] bg-[var(--warning)]/12 border border-[var(--warning)]/35 p-5 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-[var(--warning)] shrink-0 mt-0.5" />
            <p className="text-sm text-[var(--text-primary)]/85 leading-relaxed">
              {item.cautionNote}
            </p>
          </div>
        </div>

        <div>
          <h3 className="font-display text-2xl font-semibold text-[var(--primary)] mb-4">
            {t.types.detailOthersHeading}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
            {others.map((o) => (
              <Link
                key={o.slug}
                href={`/types/${o.slug}`}
                className="rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--secondary)] p-4 text-center transition-colors"
              >
                <p className="font-display text-base font-semibold text-[var(--primary)]">
                  {o.title}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
