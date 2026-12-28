"use client";

import React from "react";
import { motion } from "framer-motion";
import { Brain, CheckCircle2, Eye, HelpCircle, MessageCircle, Scale } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

const PHENOMENA_ICONS = [MessageCircle, Brain, Eye, Scale];

export function SciencePsychologySection() {
  const { t } = useLanguage();

  return (
    <section
      id="science"
      className="py-20 sm:py-24 bg-[var(--primary-dark)] text-white relative overflow-hidden"
    >
      <div className="absolute inset-0 celestial-stars opacity-25 pointer-events-none" />
      <div className="relative site-container">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--secondary)] font-semibold mb-4">
            {t.science.eyebrow}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-white mb-5">
            {t.science.heading}
          </h2>
          <p className="text-base sm:text-lg text-white/85 leading-relaxed">
            {t.science.lead}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
          {t.science.phenomena.map((item, idx) => {
            const Icon = PHENOMENA_ICONS[idx % PHENOMENA_ICONS.length];
            return (
              <motion.article
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className="rounded-[var(--radius-md)] bg-white/8 border border-[var(--secondary)]/35 p-6 backdrop-blur-sm"
              >
                <div className="w-11 h-11 rounded-full bg-[var(--primary)] border border-[var(--secondary)]/60 text-[var(--secondary)] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-semibold text-[var(--secondary-light)] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-white/80 leading-relaxed">{item.text}</p>
              </motion.article>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-[var(--radius-lg)] bg-white/6 border border-[var(--success)]/45 p-7">
            <h3 className="font-display text-xl font-semibold text-white flex items-center gap-2.5 mb-3">
              <CheckCircle2 className="w-5 h-5 text-[var(--secondary)]" />
              {t.science.supportedHeading}
            </h3>
            <ul className="space-y-2 text-sm text-white/80 leading-relaxed">
              {t.science.supportedBullets.map((b) => (
                <li key={b}>• {b}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-[var(--radius-lg)] bg-white/6 border border-[var(--warning)]/45 p-7">
            <h3 className="font-display text-xl font-semibold text-white flex items-center gap-2.5 mb-3">
              <HelpCircle className="w-5 h-5 text-[var(--secondary)]" />
              {t.science.unsupportedHeading}
            </h3>
            <ul className="space-y-2 text-sm text-white/80 leading-relaxed">
              {t.science.unsupportedBullets.map((b) => (
                <li key={b}>• {b}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
