"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { SectionHeading } from "./SectionHeading";
import type { FaqItem } from "@/lib/faq";

interface FaqSectionProps {
  faqs?: FaqItem[];
}

export function FaqSection({ faqs }: FaqSectionProps) {
  const { lang, t } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const items =
    faqs && faqs.length > 0
      ? faqs.map((item) => ({
          question:
            lang === "hi" && item.questionHi.trim()
              ? item.questionHi
              : item.questionEn,
          answer:
            lang === "hi" && item.answerHi.trim()
              ? item.answerHi
              : item.answerEn,
        }))
      : t.faq.items;

  return (
    <section
      id="faq"
      className="py-20 sm:py-24 bg-[var(--surface)] border-y border-[var(--border)]"
    >
      <div className="site-container max-w-4xl">
        <SectionHeading
          eyebrow={t.faq.eyebrow}
          title={t.faq.heading}
          description={t.faq.lead}
          className="mb-12"
        />

        <div className="space-y-3.5">
          {items.map((faq, idx) => {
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
