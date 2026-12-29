"use client";

import React from "react";
import Link from "next/link";
import { Mail, Globe2 } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { useLanguage } from "./LanguageProvider";
import { SITE_EMAIL } from "@/lib/site-contact";

export function Footer() {
  const { lang, t } = useLanguage();

  return (
    <footer className="bg-[var(--primary-dark)] text-white relative overflow-hidden no-print border-t border-[var(--secondary)]/30">
      <div className="absolute inset-0 celestial-stars opacity-20 pointer-events-none" />
      <div className="relative site-container pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          <div className="lg:col-span-4">
            <Link href={lang === "hi" ? "/hi" : "/en"} className="inline-flex items-center gap-3 mb-4">
              <BrandMark className="w-11 h-11" />
              <div className="leading-tight">
                <span className="font-display text-2xl font-semibold tracking-[0.06em] text-white block">
                  {t.meta.brandTitle}
                </span>
                <span className="text-[11px] tracking-[0.18em] uppercase text-[var(--secondary)] block">
                  {t.meta.brandSubtitle}
                </span>
              </div>
            </Link>
            <p className="text-sm text-[var(--secondary-light)] mb-3">{t.footer.tagline}</p>
            <p className="text-white/75 text-sm leading-relaxed max-w-sm">{t.footer.about}</p>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-display text-base font-semibold text-[var(--secondary)] mb-4">
              {t.footer.exploreHeading}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li><Link href="/what-is-gendam" className="hover:text-[var(--secondary-light)] transition-colors">{t.nav.whatIsGendam}</Link></li>
              <li><Link href="/how-it-works" className="hover:text-[var(--secondary-light)] transition-colors">{t.nav.howItWorks}</Link></li>
              <li><Link href="/types" className="hover:text-[var(--secondary-light)] transition-colors">{t.nav.types}</Link></li>
              <li><Link href="/claims" className="hover:text-[var(--secondary-light)] transition-colors">{t.nav.claims}</Link></li>
              <li><Link href="/comparison" className="hover:text-[var(--secondary-light)] transition-colors">{t.nav.comparison}</Link></li>
              <li><Link href="/psychology" className="hover:text-[var(--secondary-light)] transition-colors">{t.nav.psychology}</Link></li>
              <li><Link href="/blog" className="hover:text-[var(--secondary-light)] transition-colors">{t.nav.articles}</Link></li>
              <li><Link href="/testimonials" className="hover:text-[var(--secondary-light)] transition-colors">{lang === "hi" ? "पाठक अनुभव" : "Testimonials"}</Link></li>
              <li><Link href="/faq" className="hover:text-[var(--secondary-light)] transition-colors">FAQ</Link></li>
              <li><Link href="/contact" className="hover:text-[var(--secondary-light)] transition-colors">{lang === "hi" ? "संपर्क" : "Contact"}</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-base font-semibold text-[var(--secondary)] mb-4">
              {t.footer.typesHeading}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              {t.types.items.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/types/${item.slug}`}
                    className="hover:text-[var(--secondary-light)] transition-colors"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-display text-base font-semibold text-[var(--secondary)] mb-4">
              {t.footer.contactHeading}
            </h3>
            <ul className="space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[var(--secondary)] shrink-0 mt-0.5" />
                <a href={`mailto:${SITE_EMAIL}`} className="hover:text-[var(--secondary-light)] transition-colors">
                  {SITE_EMAIL}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Globe2 className="w-4 h-4 text-[var(--secondary)] shrink-0 mt-0.5" />
                <span>{t.footer.focusNote}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-7 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>© {new Date().getFullYear()} {t.footer.copyright}</p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/privacy-policy" className="hover:text-[var(--secondary-light)] transition-colors">
              {t.footer.privacy}
            </Link>
            <Link href="/terms" className="hover:text-[var(--secondary-light)] transition-colors">
              {t.footer.terms}
            </Link>
            <Link href="/disclaimer" className="hover:text-[var(--secondary-light)] transition-colors">
              {t.footer.disclaimer}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
