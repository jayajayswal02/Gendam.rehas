"use client";

import React from "react";
import { motion } from "framer-motion";
import { BookOpen, Globe2, Landmark, Languages } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

const ICONS = [Globe2, Landmark, Languages, BookOpen];

export function WhatIsGendamSection() {
  const { t } = useLanguage();

  return (
    <section id="what-is-gendam" className="py-20 sm:py-24 bg-[var(--background)]">
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center mb-14">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6 space-y-5"
          >
            <div className="ornate-divider justify-start text-xs uppercase tracking-[0.18em] font-semibold text-[var(--primary)]">
              {t.whatIsGendam.eyebrow}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[var(--primary)]">
              {t.whatIsGendam.heading}
            </h2>
            <p className="text-[var(--text-primary)]/90 text-base sm:text-[17px] leading-relaxed">
              {t.whatIsGendam.leadPrefix}
              <strong>{t.whatIsGendam.leadStrong}</strong>
              {t.whatIsGendam.leadSuffix}
            </p>
            <div className="rounded-[var(--radius-md)] bg-[var(--primary-light)] border-l-4 border-[var(--secondary)] px-5 py-4">
              <p className="text-xs uppercase tracking-wider font-semibold text-[var(--primary)] mb-1">
                {t.whatIsGendam.boxLabel}
              </p>
              <p className="text-lg sm:text-xl font-semibold text-[var(--primary-dark)] mb-1">
                {t.whatIsGendam.boxText}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">{t.whatIsGendam.boxNote}</p>
            </div>
            <p className="text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
              {t.whatIsGendam.closingText}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6"
          >
            <div className="rounded-[var(--radius-lg)] overflow-hidden border border-[var(--secondary)]/60 shadow-[var(--shadow-lg)] bg-[var(--primary-dark)]">
              <img
                src="/images/javanese-heritage.svg"
                alt={t.whatIsGendam.imageAlt}
                className="w-full h-auto aspect-[800/520] object-cover"
              />
            </div>
            <p className="text-xs text-[var(--text-secondary)] text-center mt-3">
              {t.whatIsGendam.imageCaption}
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {t.whatIsGendam.highlights.map((item, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            return (
              <motion.article
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="gold-border-card p-6"
              >
                <div className="w-11 h-11 rounded-[var(--radius-sm)] bg-[var(--secondary-light)] border border-[var(--secondary)]/45 text-[var(--primary)] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-[var(--primary)] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{item.text}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
