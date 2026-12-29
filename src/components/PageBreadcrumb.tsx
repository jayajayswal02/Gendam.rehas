"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, Home } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export interface BreadcrumbItem {
  label: string;
  labelHi?: string;
  href?: string;
}

interface PageBreadcrumbProps {
  items: BreadcrumbItem[];
  backHref?: string;
}

export function PageBreadcrumb({ items, backHref = "/" }: PageBreadcrumbProps) {
  const router = useRouter();
  const { lang } = useLanguage();

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  };

  return (
    <div className="border-b border-[var(--border)] bg-[var(--surface)]/80 backdrop-blur-sm">
      <div className="site-container py-3.5 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--primary)] transition-colors font-medium"
          >
            <Home className="w-4 h-4" />
            <span>{lang === "hi" ? "होम" : "Home"}</span>
          </Link>

          {items.map((item, idx) => {
            const text = lang === "hi" && item.labelHi ? item.labelHi : item.label;
            const isLast = idx === items.length - 1;
            return (
              <React.Fragment key={`${text}-${idx}`}>
                <ChevronRight className="w-4 h-4 text-[var(--text-secondary)]/60 shrink-0" />
                {item.href && !isLast ? (
                  <Link
                    href={item.href}
                    className="text-[var(--text-secondary)] hover:text-[var(--primary)] transition-colors font-medium"
                  >
                    {text}
                  </Link>
                ) : (
                  <span
                    className="text-[var(--primary)] font-semibold"
                    aria-current={isLast ? "page" : undefined}
                  >
                    {text}
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--background)]/60 text-xs sm:text-sm font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white hover:border-[var(--primary)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{lang === "hi" ? "वापस" : "Back"}</span>
        </button>
      </div>
    </div>
  );
}
