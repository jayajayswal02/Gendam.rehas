"use client";

import React from "react";
import { useLanguage } from "./LanguageProvider";
import { SITE_EMAIL } from "@/lib/site-contact";

export function LegalPageView({ kind }: { kind: "privacy" | "terms" | "disclaimer" }) {
  const { t } = useLanguage();

  const title =
    kind === "privacy"
      ? t.legal.privacyTitle
      : kind === "terms"
        ? t.legal.termsTitle
        : t.legal.disclaimerTitle;

  const eyebrow = kind === "disclaimer" ? t.legal.transparencyEyebrow : t.legal.eyebrow;

  const paragraphs =
    kind === "privacy"
      ? t.legal.privacyParagraphs
      : kind === "terms"
        ? t.legal.termsParagraphs
        : t.legal.disclaimerParagraphs;

  return (
    <div className="site-container max-w-4xl py-14 sm:py-20">
      <div className="rounded-[var(--radius-lg)] bg-[var(--surface)] border border-[var(--secondary)]/55 p-8 sm:p-12 space-y-6">
        <p className="text-xs uppercase tracking-[0.18em] text-[var(--secondary)] font-semibold">
          {eyebrow}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--primary)]">
          {title}
        </h1>
        {kind !== "disclaimer" && (
          <p className="text-sm text-[var(--text-secondary)]">{t.legal.lastUpdated}</p>
        )}
        <div className="space-y-4 text-[15px] text-[var(--text-secondary)] leading-relaxed">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {kind === "privacy" && (
            <p>
              {t.legal.privacyContactPrefix}{" "}
              <a
                href={`mailto:${SITE_EMAIL}`}
                className="text-[var(--primary)] font-medium underline"
              >
                {SITE_EMAIL}
              </a>
              .
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
