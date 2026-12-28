"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLanguage();

  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <section className="min-h-[calc(100vh-76px)] bg-[var(--background)] flex items-center justify-center py-20 px-5">
      <div className="max-w-lg w-full text-center rounded-[var(--radius-lg)] bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-md)] p-8 sm:p-10">
        <p className="text-xs uppercase tracking-[0.18em] text-[var(--secondary)] font-semibold mb-2">
          {t.errorPage.eyebrow}
        </p>
        <h1 className="font-display text-3xl font-semibold text-[var(--primary)] mb-3">
          {t.errorPage.heading}
        </h1>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-7">
          {t.errorPage.description}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[var(--primary)] text-white text-sm font-semibold hover:bg-[var(--primary-dark)] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            {t.errorPage.tryAgain}
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-[var(--border)] text-[var(--primary)] text-sm font-semibold hover:border-[var(--secondary)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.errorPage.backHome}
          </Link>
        </div>
      </div>
    </section>
  );
}
