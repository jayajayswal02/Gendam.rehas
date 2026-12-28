"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Compass,
  Eye,
  Flame,
  Focus,
  MessageSquareQuote,
  Music2,
  Info,
} from "lucide-react";
import type { GendamMechanism } from "@/lib/gendam-data";
import { useLanguage } from "./LanguageProvider";

function renderMechanismIcon(iconKey: GendamMechanism["iconKey"]) {
  switch (iconKey) {
    case "focus":
      return <Focus className="w-5 h-5" />;
    case "intention":
      return <Compass className="w-5 h-5" />;
    case "mantra":
      return <Music2 className="w-5 h-5" />;
    case "energy":
      return <Flame className="w-5 h-5" />;
    case "gaze":
      return <Eye className="w-5 h-5" />;
    case "suggestion":
      return <MessageSquareQuote className="w-5 h-5" />;
  }
}

export function HowItWorksSection() {
  const { t } = useLanguage();

  return (
    <section
      id="how-it-works"
      className="py-20 sm:py-24 bg-[var(--primary-light)]/60 border-y border-[var(--border)]"
    >
      <div className="site-container">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="ornate-divider text-xs uppercase tracking-[0.18em] font-semibold text-[var(--primary)] mb-4">
            {t.howItWorks.eyebrow}
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[var(--primary)] mb-4">
            {t.howItWorks.heading}
          </h2>
          <p className="text-[var(--text-secondary)] text-base sm:text-lg leading-relaxed mb-5">
            {t.howItWorks.lead}
          </p>
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--surface)] border border-[var(--secondary)]/55 text-xs sm:text-[13px] text-[var(--primary)] font-medium">
            <Info className="w-4 h-4 text-[var(--secondary)] shrink-0" />
            {t.howItWorks.disclaimerPill}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {t.howItWorks.items.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{ duration: 0.42, delay: idx * 0.05 }}
              className="gold-border-card p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-full bg-[var(--primary)] text-[var(--secondary)] flex items-center justify-center shadow-[var(--shadow-sm)]">
                    {renderMechanismIcon(item.iconKey)}
                  </div>
                  <span className="font-display text-2xl font-semibold text-[var(--secondary)]">
                    {item.number}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-semibold text-[var(--primary)] mb-1.5">
                  {item.title}
                </h3>
                <p className="text-sm font-medium text-[var(--primary-dark)] mb-3">
                  {item.subtitle}
                </p>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-5">
                  {item.description}
                </p>
              </div>

              <div className="pt-3.5 border-t border-[var(--border)]">
                <p className="text-xs text-[var(--text-secondary)] italic">
                  {item.traditionalContext}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
