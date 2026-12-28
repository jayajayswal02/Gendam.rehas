"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Brain } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { HeroOrbitalVisual } from "./HeroOrbitalVisual";

const FLOATING_DOTS = [
  { top: "16%", left: "8%", delay: 0 },
  { top: "30%", left: "16%", delay: 0.8 },
  { top: "76%", left: "11%", delay: 1.5 },
  { top: "20%", left: "90%", delay: 0.4 },
  { top: "70%", left: "92%", delay: 1.7 },
];

export function HeroSection() {
  const { t } = useLanguage();

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[var(--primary-dark)] text-white min-h-[calc(100vh-76px)] flex items-center"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 75% 46%, rgba(86, 0, 103, 0.58) 0%, rgba(57, 0, 68, 0.94) 58%, rgba(57, 0, 68, 0.99) 100%)",
        }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 celestial-stars opacity-35 pointer-events-none" aria-hidden="true" />

      {FLOATING_DOTS.map((dot, idx) => (
        <motion.span
          key={idx}
          className="absolute w-1.5 h-1.5 rounded-full bg-[var(--secondary)] pointer-events-none"
          style={{ top: dot.top, left: dot.left }}
          animate={{ opacity: [0.22, 0.8, 0.22], y: [0, -8, 0] }}
          transition={{ duration: 4.6 + idx * 0.5, repeat: Infinity, delay: dot.delay, ease: "easeInOut" }}
          aria-hidden="true"
        />
      ))}

      <div
        className="absolute bottom-0 left-0 right-0 h-[3px] pointer-events-none"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, #D8B878 20%, #F7EBD4 50%, #D8B878 80%, transparent 100%)",
        }}
      />

      <div className="relative site-container py-16 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className="lg:col-span-7 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[var(--secondary)]/45 bg-[var(--primary)]/55 text-[var(--secondary-light)] text-xs uppercase tracking-[0.16em] font-medium mb-6">
              <BookOpen className="w-3.5 h-3.5 text-[var(--secondary)]" />
              {t.hero.badge}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl xl:text-[56px] font-semibold leading-[1.14] tracking-tight text-white mb-5">
              {t.hero.headingStart ? `${t.hero.headingStart} ` : ""}
              <span className="text-[var(--secondary)]">{t.hero.headingHighlight}</span>
            </h1>

            <p className="text-lg sm:text-xl text-[var(--secondary-light)] font-medium mb-4">
              {t.hero.interpretationText}
            </p>

            <p className="text-base sm:text-lg text-white/80 leading-relaxed max-w-2xl mx-auto lg:mx-0 mb-4">
              {t.hero.tagline}
            </p>

            <p className="text-xs text-white/60 max-w-xl mx-auto lg:mx-0 mb-9">
              {t.hero.interpretationNote}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-10">
              <Link
                href="/#what-is-gendam"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[var(--secondary)] text-[var(--primary-dark)] font-semibold text-[15px] hover:bg-[var(--secondary-light)] transition-colors shadow-[var(--shadow-md)]"
              >
                <BookOpen className="w-4 h-4" />
                {t.hero.primaryCta}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/#science"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full border border-[var(--secondary)]/60 text-[var(--secondary-light)] font-medium text-[15px] hover:bg-[var(--primary)] transition-colors"
              >
                <Brain className="w-4 h-4 text-[var(--secondary)]" />
                {t.hero.secondaryCta}
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 max-w-xl mx-auto lg:mx-0 pt-7 border-t border-white/15">
              <div>
                <p className="font-display text-2xl sm:text-3xl font-semibold text-[var(--secondary)]">
                  {t.hero.stat1Value}
                </p>
                <p className="text-[11px] sm:text-xs text-white/70 mt-1">{t.hero.stat1Label}</p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-semibold text-[var(--secondary)]">
                  {t.hero.stat2Value}
                </p>
                <p className="text-[11px] sm:text-xs text-white/70 mt-1">{t.hero.stat2Label}</p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-semibold text-[var(--secondary)]">
                  {t.hero.stat3Value}
                </p>
                <p className="text-[11px] sm:text-xs text-white/70 mt-1">{t.hero.stat3Label}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.12, ease: "easeOut" }}
            className="lg:col-span-5 flex flex-col items-center justify-center"
          >
            <HeroOrbitalVisual alt={t.hero.artAlt} />
            <p className="mt-3 text-xs text-[var(--secondary-light)]/80 tracking-wider text-center">
              {t.hero.artCaption}
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
