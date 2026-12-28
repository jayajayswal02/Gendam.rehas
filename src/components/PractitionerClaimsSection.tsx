"use client";

import React from "react";
import { motion } from "framer-motion";
import { AlertCircle, ShieldAlert } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export function PractitionerClaimsSection() {
  const { lang, t } = useLanguage();
  const formatNum = (n: number) =>
    lang === "hi"
      ? `०${["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"][n]}`
      : `0${n}`;

  return (
    <section
      id="powers"
      className="py-20 sm:py-24 bg-[var(--surface)] border-y border-[var(--border)]"
    >
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="ornate-divider justify-start text-xs uppercase tracking-[0.18em] font-semibold text-[var(--primary)]">
              {t.claims.eyebrow}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--primary)]">
              {t.claims.heading}
            </h2>
            <p className="text-[var(--text-secondary)] text-base leading-relaxed">
              {t.claims.lead}
            </p>
            <div className="rounded-[var(--radius-md)] bg-[var(--warning)]/12 border border-[var(--warning)]/40 p-5 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-[var(--warning)] shrink-0 mt-0.5" />
              <p className="text-sm text-[var(--text-primary)]/90 leading-relaxed">
                <strong>{t.claims.disclaimerLabel}</strong> {t.claims.disclaimerPrefix}
                <strong>{t.claims.disclaimerNot}</strong>
                {t.claims.disclaimerSuffix}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {t.claims.items.map((claim, idx) => (
              <motion.div
                key={claim}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                className="rounded-[var(--radius-md)] bg-[var(--background)] border border-[var(--border)] hover:border-[var(--secondary)] transition-colors p-5 flex items-start gap-3.5"
              >
                <span className="w-8 h-8 rounded-full bg-[var(--primary-light)] text-[var(--primary)] border border-[var(--secondary)]/55 flex items-center justify-center shrink-0 text-xs font-display font-semibold">
                  {formatNum(idx + 1)}
                </span>
                <div>
                  <p className="font-medium text-sm sm:text-[15px] text-[var(--text-primary)] mb-1">
                    {claim}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
                    <AlertCircle className="w-3 h-3 text-[var(--secondary)]" />
                    {t.claims.claimBadge}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
