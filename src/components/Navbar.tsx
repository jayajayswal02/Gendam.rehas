"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Globe, Menu, X } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { useLanguage, type Language } from "./LanguageProvider";
import {
  SITE_EMAIL,
  SITE_PHONE_DISPLAY,
  SITE_PHONE_LINK,
} from "@/lib/site-contact";

interface PublicContactSettings {
  email?: string;
  whatsappNumber?: string;
}

const formatPhone = (value: string) => {
  const match = value.match(/^\+91(\d{10})$/);
  return match ? `+91 ${match[1]}` : value;
};

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang, t } = useLanguage();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [contact, setContact] = useState<PublicContactSettings | null>(null);

  const navLinks = [
    { label: t.nav.home, href: "/", sectionId: "home" },
    { label: t.nav.whatIsGendam, href: "/what-is-gendam", sectionId: "what-is-gendam" },
    { label: t.nav.howItWorks, href: "/how-it-works", sectionId: "how-it-works" },
    { label: t.nav.articles, href: "/blog", sectionId: "blog" },
    {
      label: lang === "hi" ? "संपर्क" : "Contact",
      href: "/contact",
      sectionId: "contact",
    },
  ];

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    fetch("/api/lead-magnet/config", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load contact settings.");
        return response.json();
      })
      .then((data: { settings?: PublicContactSettings }) =>
        setContact({
          email: data.settings?.email?.trim() || SITE_EMAIL,
          whatsappNumber:
            data.settings?.whatsappNumber?.trim() || SITE_PHONE_LINK,
        }),
      )
      .catch((error: unknown) => {
        console.error("Unable to load navbar contact settings.", error);
        setContact({
          email: SITE_EMAIL,
          whatsappNumber: SITE_PHONE_LINK,
        });
      });
  }, []);

  const isLinkActive = (item: (typeof navLinks)[number]) => {
    if (item.href === "/") {
      return pathname === "/" || pathname === "/en" || pathname === "/hi";
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const handleSelectLanguage = (next: Language) => {
    if (next === lang) return;
    setLang(next);
    if (pathname === "/en" || pathname === "/hi") {
      router.replace(`/${next}`);
    } else if (pathname.startsWith("/en/")) {
      router.replace(`/hi${pathname.slice(3)}`);
    } else if (pathname.startsWith("/hi/")) {
      router.replace(`/en${pathname.slice(3)}`);
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 no-print ${
        scrolled
          ? "bg-[var(--primary-dark)]/98 backdrop-blur-md shadow-[var(--shadow-md)] border-b border-[var(--secondary)]/30"
          : "bg-[var(--primary-dark)] border-b border-[var(--secondary)]/20"
      }`}
    >
      <div className="border-b border-[var(--secondary)]/20 bg-[var(--primary-dark)]">
        <div className="site-container py-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-white/80">
          {contact ? (
            <>
              <a
                href={`mailto:${contact.email || SITE_EMAIL}`}
                className="hover:text-[var(--secondary-light)] transition-colors"
              >
                {contact.email || SITE_EMAIL}
              </a>
              <a
                href={`tel:${contact.whatsappNumber || SITE_PHONE_LINK}`}
                className="hover:text-[var(--secondary-light)] transition-colors"
              >
                {formatPhone(
                  contact.whatsappNumber === SITE_PHONE_LINK
                    ? SITE_PHONE_DISPLAY
                    : contact.whatsappNumber || SITE_PHONE_DISPLAY,
                )}
              </a>
            </>
          ) : (
            <>
              <span
                aria-label="Loading contact email"
                className="block h-3 w-36 rounded-full bg-white/20 animate-pulse"
              />
              <span
                aria-label="Loading contact phone"
                className="block h-3 w-28 rounded-full bg-white/20 animate-pulse"
              />
            </>
          )}
        </div>
      </div>

      <div className="site-container flex items-center justify-between h-[76px] gap-3">
        <Link href={lang === "hi" ? "/hi" : "/en"} className="flex items-center gap-3 shrink-0 group">
          <BrandMark className="w-10 h-10 transition-transform duration-500 group-hover:scale-105" />
          <div className="leading-tight">
            <span className="font-display text-lg sm:text-xl font-semibold tracking-[0.06em] text-white block">
              {t.meta.brandTitle}
            </span>
            <span className="text-[10px] tracking-[0.18em] uppercase text-[var(--secondary)] block">
              {t.meta.brandSubtitle}
            </span>
          </div>
        </Link>

        <nav aria-label={t.nav.home} className="hidden xl:flex items-center gap-0.5">
          {navLinks.map((item) => {
            const active = isLinkActive(item);
            return (
              <Link
                key={item.sectionId}
                href={item.href}
                className={`relative px-3 py-2 text-[13.5px] font-medium rounded-full transition-colors whitespace-nowrap ${
                  active
                    ? "text-[var(--secondary-light)]"
                    : "text-white/80 hover:text-[var(--secondary-light)]"
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-dot"
                    className="absolute left-1/2 -translate-x-1/2 bottom-0.5 w-1.5 h-1.5 rounded-full bg-[var(--secondary)]"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* Desktop Language Switcher */}
          <div
            role="group"
            aria-label={t.nav.switchLangAria}
            className="hidden sm:inline-flex items-center p-1 rounded-full bg-[var(--primary)] border border-[var(--secondary)]/45"
          >
            <Globe className="w-3.5 h-3.5 text-[var(--secondary)] ml-2 mr-1 hidden md:block" aria-hidden="true" />
            <button
              type="button"
              onClick={() => handleSelectLanguage("en")}
              aria-pressed={lang === "en"}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                lang === "en"
                  ? "bg-[var(--secondary)] text-[var(--primary-dark)]"
                  : "text-white/80 hover:text-white"
              }`}
            >
              EN | English
            </button>
            <button
              type="button"
              onClick={() => handleSelectLanguage("hi")}
              aria-pressed={lang === "hi"}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                lang === "hi"
                  ? "bg-[var(--secondary)] text-[var(--primary-dark)]"
                  : "text-white/80 hover:text-white"
              }`}
            >
              हिन्दी | Hindi
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t.nav.closeMenuAria : t.nav.openMenuAria}
            aria-expanded={mobileOpen}
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[var(--secondary)]/40 text-[var(--secondary-light)] hover:bg-[var(--primary)] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="xl:hidden overflow-hidden bg-[var(--primary-dark)] border-t border-[var(--secondary)]/20"
          >
            <nav className="site-container py-5 flex flex-col gap-1.5">
              {/* Mobile Language Switcher */}
              <div
                role="group"
                aria-label={t.nav.switchLangAria}
                className="flex items-center gap-2 mb-3 p-1.5 rounded-full bg-[var(--primary)] border border-[var(--secondary)]/45"
              >
                <button
                  type="button"
                  onClick={() => handleSelectLanguage("en")}
                  aria-pressed={lang === "en"}
                  className={`flex-1 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    lang === "en"
                      ? "bg-[var(--secondary)] text-[var(--primary-dark)]"
                      : "text-white/85"
                  }`}
                >
                  EN | English
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectLanguage("hi")}
                  aria-pressed={lang === "hi"}
                  className={`flex-1 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    lang === "hi"
                      ? "bg-[var(--secondary)] text-[var(--primary-dark)]"
                      : "text-white/85"
                  }`}
                >
                  हिन्दी | Hindi
                </button>
              </div>

              {navLinks.map((item) => {
                const active = isLinkActive(item);
                return (
                  <Link
                    key={item.sectionId}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-4 py-3 rounded-[var(--radius-sm)] text-[15px] font-medium transition-colors flex items-center justify-between ${
                      active
                        ? "bg-[var(--primary)] text-[var(--secondary-light)] border border-[var(--secondary)]/30"
                        : "text-white/85 hover:bg-[var(--primary)]/70 hover:text-white"
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && <span className="w-2 h-2 rounded-full bg-[var(--secondary)]" />}
                  </Link>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
