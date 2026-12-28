"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export function FaqSection() {
  const { t } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="py-20 sm:py-24 bg-[var(--surface)] border-y border-[var(--border)]"
    >
      <div className="site-container max-w-4xl">
        <div className="text-center mb-12">
          <div className="ornate-divider text-xs uppercase tracking-[0.18em] font-semibold text-[var(--primary)] mb-4">
            {t.faq.eyebrow}
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--primary)] mb-4">
            {t.faq.heading}
          </h2>
          <p className="text-[var(--text-secondary)] text-base">{t.faq.lead}</p>
        </div>

        <div className="space-y-3.5">
          {t.faq.items.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className={`rounded-[var(--radius-md)] border transition-colors overflow-hidden ${
                  isOpen
                    ? "bg-[var(--primary-light)]/45 border-[var(--secondary)]"
                    : "bg-[var(--background)]/75 border-[var(--border)] hover:border-[var(--secondary)]/60"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-display text-lg font-semibold text-[var(--primary)]">
                    {faq.question}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
                    <ChevronDown
                      className={`w-4 h-4 text-[var(--primary)] transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </span>
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-5 text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
