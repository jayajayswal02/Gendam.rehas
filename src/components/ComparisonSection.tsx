"use client";

import React from "react";
import { motion } from "framer-motion";
import { Info } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export function ComparisonSection() {
  const { t } = useLanguage();

  return (
    <section id="comparison" className="py-20 sm:py-24 bg-[var(--background)]">
      <div className="site-container">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="ornate-divider text-xs uppercase tracking-[0.18em] font-semibold text-[var(--primary)] mb-4">
            {t.comparison.eyebrow}
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[var(--primary)] mb-4">
            {t.comparison.heading}
          </h2>
          <p className="text-[var(--text-secondary)] text-base sm:text-lg leading-relaxed">
            {t.comparison.lead}
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="rounded-[var(--radius-lg)] bg-[var(--surface)] border border-[var(--secondary)]/55 shadow-[var(--shadow-md)] overflow-hidden"
        >
          <div className="bg-[var(--primary-dark)] px-6 sm:px-8 py-4 border-b border-[var(--secondary)]/45 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xl font-semibold text-white">
              {t.comparison.tableTitle}
            </h3>
            <span className="text-xs text-[var(--secondary-light)]">
              {t.comparison.tableBadge}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-[var(--primary-light)] text-[var(--primary)] text-xs uppercase tracking-wider">
                  <th className="py-4 px-6 font-semibold">{t.comparison.colGendam}</th>
                  <th className="py-4 px-6 font-semibold">{t.comparison.colIndian}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {t.comparison.rows.map((row) => (
                  <tr
                    key={row.gendamConcept}
                    className="hover:bg-[var(--background)]/70 transition-colors"
                  >
                    <td className="py-4 px-6 align-top">
                      <p className="font-semibold text-[var(--primary)] text-[15px]">
                        {row.gendamConcept}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {row.gendamContext}
                      </p>
                    </td>
                    <td className="py-4 px-6 align-top">
                      <p className="font-semibold text-[var(--text-primary)] text-[15px]">
                        {row.indianEquivalent}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {row.indianContext}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-[var(--secondary-light)]/55 border-t border-[var(--secondary)]/40 px-6 sm:px-8 py-4 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />
            <p className="text-sm text-[var(--primary-dark)] leading-relaxed">
              {t.comparison.footnote}
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
