"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { EN_CONTENT, type SiteContent } from "@/lib/i18n/en";
import { HI_CONTENT } from "@/lib/i18n/hi";

export type Language = "en" | "hi";

const STORAGE_KEY = "gendam-lang";
const COOKIE_KEY = "gendam-lang";

interface LanguageContextValue {
  lang: Language;
  setLang: (next: Language) => void;
  t: SiteContent;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: EN_CONTENT,
});

function readCookieLang(): Language | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)gendam-lang=(en|hi)(?:;|$)/);
  return match ? (match[1] as Language) : null;
}

function writeCookieLang(lang: Language) {
  if (typeof document === "undefined") return;
  document.cookie = `${COOKIE_KEY}=${lang}; path=/; max-age=31536000; SameSite=Lax`;
}

export function LanguageProvider({
  initialLang = "en",
  children,
}: {
  initialLang?: Language;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [lang, setLangState] = useState<Language>(initialLang);

  // Sync from URL prefix (/en or /hi), localStorage, or cookie on mount/navigation
  useEffect(() => {
    if (pathname === "/hi" || pathname.startsWith("/hi/")) {
      setLangState("hi");
      localStorage.setItem(STORAGE_KEY, "hi");
      writeCookieLang("hi");
      return;
    }
    if (pathname === "/en" || pathname.startsWith("/en/")) {
      setLangState("en");
      localStorage.setItem(STORAGE_KEY, "en");
      writeCookieLang("en");
      return;
    }

    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "hi" || stored === "en") {
      setLangState(stored);
      return;
    }
    const fromCookie = readCookieLang();
    if (fromCookie) {
      setLangState(fromCookie);
    }
  }, [pathname]);

  // Apply <html lang="..."> and update document title whenever language changes
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
    const t = lang === "hi" ? HI_CONTENT : EN_CONTENT;
    if (pathname === "/" || pathname === "/en" || pathname === "/hi") {
      document.title = t.meta.homeTitle;
    }
  }, [lang, pathname]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage restriction
    }
    writeCookieLang(next);
    document.documentElement.lang = next;
    document.documentElement.dataset.lang = next;
  }, []);

  const t = lang === "hi" ? HI_CONTENT : EN_CONTENT;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
