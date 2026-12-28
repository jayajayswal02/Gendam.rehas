"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Brain,
  Flame,
  Info,
  Magnet,
  Radio,
  ScrollText,
  X,
} from "lucide-react";
import type { GendamTypeDetail } from "@/lib/gendam-data";
import { useLanguage } from "./LanguageProvider";

function renderTypeIcon(key: GendamTypeDetail["iconKey"]) {
  switch (key) {
    case "ritual":
      return <ScrollText className="w-6 h-6" />;
    case "psychology":
      return <Brain className="w-6 h-6" />;
    case "energy":
      return <Flame className="w-6 h-6" />;
    case "attraction":
      return <Magnet className="w-6 h-6" />;
    case "distance":
      return <Radio className="w-6 h-6" />;
  }
}

export function TypesOfGendamSection() {
  const { t } = useLanguage();
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const selected = selectedSlug
    ? t.types.items.find((item) => item.slug === selectedSlug) ?? null
    : null;

  return (
    <section id="types" className="py-20 sm:py-24 bg-[var(--background)]">
      <div className="site-container">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="ornate-divider text-xs uppercase tracking-[0.18em] font-semibold text-[var(--primary)] mb-4">
            {t.types.eyebrow}
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[var(--primary)] mb-4">
            {t.types.heading}
          </h2>
          <p className="text-[var(--text-secondary)] text-base sm:text-lg leading-relaxed mb-4">
            {t.types.lead}
          </p>
          <p className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--primary-light)] border border-[var(--border)] text-xs text-[var(--primary)] font-medium">
            <Info className="w-3.5 h-3.5 text-[var(--secondary)]" />
            {t.types.notePill}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {t.types.items.map((type, idx) => (
            <motion.article
              key={type.slug}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.42, delay: idx * 0.05 }}
              onClick={() => setSelectedSlug(type.slug)}
              className="group cursor-pointer rounded-[var(--radius-lg)] bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--secondary)] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] transition-all duration-300 p-7 flex flex-col justify-between"
            >
              <div>
                <div className="w-13 h-13 rounded-full bg-[var(--primary-light)] border border-[var(--secondary)]/60 text-[var(--primary)] flex items-center justify-center mb-5 group-hover:bg-[var(--primary)] group-hover:text-[var(--secondary)] transition-colors">
                  {renderTypeIcon(type.iconKey)}
                </div>
                <h3 className="font-display text-2xl font-semibold text-[var(--primary)] mb-1.5">
                  {type.title}
                </h3>
                <p className="text-xs uppercase tracking-wider font-semibold text-[var(--secondary)] mb-3">
                  {type.subtitle}
                </p>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-6">
                  {type.shortDescription}
                </p>
              </div>

              <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between">
                <span className="text-xs text-[var(--text-secondary)]">{t.types.cardTag}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSlug(type.slug);
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] cursor-pointer"
                >
                  {t.types.learnMore}
                  <ArrowRight className="w-4 h-4 text-[var(--secondary)] transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/types"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[var(--surface)] border border-[var(--primary)]/25 text-[var(--primary)] text-sm font-semibold hover:border-[var(--secondary)] transition-colors shadow-[var(--shadow-sm)]"
          >
            {t.types.compareAll}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedSlug(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="gendam-type-modal-title"
            className="fixed inset-0 z-50 bg-[var(--primary-dark)]/72 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 14 }}
              transition={{ duration: 0.24 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-[var(--radius-lg)] bg-[var(--surface)] border border-[var(--secondary)]/60 shadow-[var(--shadow-lg)]"
            >
              <div className="bg-[var(--primary-dark)] text-white p-6 sm:p-8 flex items-start justify-between gap-4 sticky top-0 z-10 border-b border-[var(--secondary)]/45">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[var(--primary)] border border-[var(--secondary)]/70 text-[var(--secondary)] flex items-center justify-center shrink-0">
                    {renderTypeIcon(selected.iconKey)}
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[var(--secondary)] mb-1">
                      {t.types.modalBadge}
                    </p>
                    <h3 id="gendam-type-modal-title" className="font-display text-2xl sm:text-3xl font-semibold">
                      {selected.title}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSlug(null)}
                  aria-label={t.types.closeAria}
                  className="w-9 h-9 rounded-full border border-white/25 text-white/85 hover:bg-[var(--primary)] flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-5">
                <p className="text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
                  {selected.overview}
                </p>

                <div className="rounded-[var(--radius-md)] bg-[var(--primary-light)]/60 border border-[var(--border)] p-5">
                  <h4 className="font-display text-base font-semibold text-[var(--primary)] mb-2.5">
                    {t.types.modalTraditionalHeading}
                  </h4>
                  <ul className="space-y-1.5 text-sm text-[var(--text-primary)]/85">
                    {selected.traditionalFeatures.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--secondary)] mt-2 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-[var(--radius-md)] bg-[var(--secondary-light)]/55 border border-[var(--secondary)]/45 p-5">
                  <h4 className="font-display text-base font-semibold text-[var(--primary)] mb-1.5">
                    {t.types.modalPsychologyHeading}
                  </h4>
                  <p className="text-sm text-[var(--text-primary)]/85 leading-relaxed">
                    {selected.psychologicalLens}
                  </p>
                </div>

                <p className="text-xs text-[var(--text-secondary)] leading-relaxed bg-[var(--background)] border border-[var(--border)] rounded-[var(--radius-sm)] p-3.5">
                  <strong>{t.types.modalNoteLabel}</strong> {selected.cautionNote}
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href={`/types/${selected.slug}`}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[var(--primary)] text-white text-sm font-semibold hover:bg-[var(--primary-dark)] transition-colors"
                  >
                    {t.types.modalReadFull}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSelectedSlug(null)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[var(--border)] text-[var(--primary)] text-sm font-semibold hover:border-[var(--secondary)] transition-colors cursor-pointer"
                  >
                    {t.types.modalClose}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
