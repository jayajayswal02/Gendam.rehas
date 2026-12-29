"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Eye,
  Globe,
  House,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  Route,
  X,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { useLanguage, type Language } from "./LanguageProvider";
import {
  SITE_EMAIL,
  SITE_PHONE_DISPLAY,
  SITE_PHONE_LINK,
} from "@/lib/site-contact";
import styles from "./Navbar.module.css";

const SITE_URL = "https://gendam.rehas.in";
const DESKTOP_QUERY = "(min-width: 1280px)";
const LANGUAGES: { code: Language; label: string }[] = [
  { code: "en", label: "EN | English" },
  { code: "hi", label: "हिन्दी | Hindi" },
];
const SPARKS = Array.from({ length: 14 }, (_, index) => index);

const formatPhone = (value: string) =>
  value === SITE_PHONE_LINK
    ? SITE_PHONE_DISPLAY
    : value.replace(/^\+91(\d{10})$/, "+91 $1");

/* Gendam line art: hypnotic spiral, focused gaze and swinging pendulum */
const Spiral = ({ className }: { className: string }) => (
  <svg
    className={`${styles.art} ${className}`}
    viewBox="0 0 108 100"
    aria-hidden="true"
  >
    <path d="M50 50a4 4 0 0 1 8 0a8 8 0 0 1-16 0a12 12 0 0 1 24 0a16 16 0 0 1-32 0a20 20 0 0 1 40 0a24 24 0 0 1-48 0a28 28 0 0 1 56 0a32 32 0 0 1-64 0" />
  </svg>
);

const Gaze = ({ className }: { className: string }) => (
  <svg
    className={`${styles.art} ${className}`}
    viewBox="0 0 160 90"
    aria-hidden="true"
  >
    <path d="M12 45Q80-8 148 45Q80 98 12 45Z" />
    <circle cx="80" cy="45" r="20" />
    <circle className={styles.pupil} cx="80" cy="45" r="7" />
    <circle className={styles.ripple} cx="80" cy="45" r="30" />
    <circle
      className={`${styles.ripple} ${styles.late}`}
      cx="80"
      cy="45"
      r="30"
    />
  </svg>
);

const Pendulum = ({ className }: { className: string }) => (
  <svg
    className={`${styles.art} ${className}`}
    viewBox="0 0 120 130"
    aria-hidden="true"
  >
    <path className={styles.trace} d="M22 104Q60 132 98 104" />
    <g className={styles.swing}>
      <path d="M60 4V82" />
      <circle cx="60" cy="96" r="14" />
      <circle cx="60" cy="96" r="5" />
    </g>
  </svg>
);

const Celebration = ({ className }: { className: string }) => (
  <div className={`${styles.celebration} ${className}`} aria-hidden="true">
    {SPARKS.map((spark) => (
      <svg key={spark} className={styles.spark} viewBox="0 0 20 20">
        {spark % 3 === 0 ? (
          <path d="M10 10a2 2 0 0 1 4 0a4 4 0 0 1-8 0a6 6 0 0 1 12 0" />
        ) : (
          <path d="M10 3Q11 9 17 10Q11 11 10 17Q9 11 3 10Q9 9 10 3Z" />
        )}
      </svg>
    ))}
  </div>
);

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  /* Defaults render on the server, so crawlers can read the contact details */
  const [contact, setContact] = useState({
    email: SITE_EMAIL,
    phone: SITE_PHONE_LINK,
  });
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const navLinks = [
    { label: t.nav.home, href: "/", id: "home", Icon: House },
    {
      label: t.nav.whatIsGendam,
      href: "/what-is-gendam",
      id: "what-is-gendam",
      Icon: Eye,
    },
    {
      label: t.nav.howItWorks,
      href: "/how-it-works",
      id: "how-it-works",
      Icon: Route,
    },
    { label: t.nav.articles, href: "/blog", id: "blog", Icon: BookOpen },
    {
      label: lang === "hi" ? "संपर्क" : "Contact",
      href: "/contact",
      id: "contact",
      Icon: MessageCircle,
    },
  ];

  const isActive = (href: string) =>
    href === "/"
      ? ["/", "/en", "/hi"].includes(pathname)
      : pathname === href || pathname.startsWith(`${href}/`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const toggle = toggleRef.current;
    const closeOnDesktop = () => desktop.matches && setMobileOpen(false);
    document.body.classList.add(styles.lock);
    desktop.addEventListener("change", closeOnDesktop);
    closeRef.current?.focus();
    return () => {
      document.body.classList.remove(styles.lock);
      desktop.removeEventListener("change", closeOnDesktop);
      toggle?.focus();
    };
  }, [mobileOpen]);

  useEffect(() => {
    fetch("/api/lead-magnet/config", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load contact settings.");
        return response.json();
      })
      .then(
        (data: { settings?: { email?: string; whatsappNumber?: string } }) =>
          setContact({
            email: data.settings?.email?.trim() || SITE_EMAIL,
            phone: data.settings?.whatsappNumber?.trim() || SITE_PHONE_LINK,
          }),
      )
      .catch((error: unknown) =>
        console.error("Unable to load navbar contact settings.", error),
      );
  }, []);

  const selectLanguage = (next: Language) => {
    if (next === lang) return;
    setLang(next);
    const match = pathname.match(/^\/(en|hi)(\/.*)?$/);
    if (match) router.replace(`/${next}${match[2] ?? ""}`);
  };

  /* Escape closes the drawer; Tab stays inside it */
  const onDrawerKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") setMobileOpen(false);
    if (event.key !== "Tab") return;
    const items =
      event.currentTarget.querySelectorAll<HTMLElement>("a, button");
    const first = items[0];
    const last = items[items.length - 1];
    const edge = event.shiftKey ? first : last;
    if (document.activeElement === edge) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  };

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Rehas Gendam",
        url: SITE_URL,
        email: contact.email,
        telephone: contact.phone,
        areaServed: "IN",
        knowsAbout: "Gendam",
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: contact.email,
          telephone: contact.phone,
          availableLanguage: ["English", "Hindi"],
        },
      },
      ...navLinks.map((item) => ({
        "@type": "SiteNavigationElement",
        name: item.label,
        url: `${SITE_URL}${item.href}`,
      })),
    ],
  };

  const languageSwitch = (className: string) => (
    <div
      role="group"
      aria-label={t.nav.switchLangAria}
      className={`${styles.languages} ${className}`}
    >
      <Globe className={styles.icon} aria-hidden="true" />
      {LANGUAGES.map(({ code, label }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={lang === code}
          className={styles.language}
          onClick={() => selectLanguage(code)}
        >
          {label}
        </button>
      ))}
    </div>
  );

  const langClass = lang === "hi" ? styles.hindi : "";

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />

      <header
        className={`${styles.header} ${scrolled ? styles.scrolled : ""} ${langClass} no-print`}
      >
        <Spiral className={styles.headerSpiral} />
        <Gaze className={styles.headerGaze} />
        <Pendulum className={styles.headerPendulum} />

        <address className={`site-container ${styles.contact}`}>
          <a href={`mailto:${contact.email}`}>
            <Mail className={styles.icon} aria-hidden="true" />
            {contact.email}
          </a>
          <a href={`tel:${contact.phone}`}>
            <Phone className={styles.icon} aria-hidden="true" />
            {formatPhone(contact.phone)}
          </a>
        </address>

        <div className={`site-container ${styles.bar}`}>
          <Link href={`/${lang}`} className={styles.brand}>
            <BrandMark className={styles.mark} />
            <span>
              <span className={styles.title}>{t.meta.brandTitle}</span>
              <span className={styles.subtitle}>{t.meta.brandSubtitle}</span>
            </span>
          </Link>

          <nav aria-label="Primary" className={styles.nav}>
            {navLinks.map(({ id, href, label }) => (
              <Link
                key={id}
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className={styles.navLink}
              >
                {label}
              </Link>
            ))}
          </nav>

          {languageSwitch(styles.desktopLanguages)}

          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            onClick={() => setMobileOpen(true)}
            aria-label={t.nav.openMenuAria}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            <Menu aria-hidden="true" />
          </button>
        </div>
        <Celebration className={styles.headerCelebration} />
      </header>

      {/* Outside the header so that 100vh is not clipped by it */}
      <div
        className={`${styles.overlay} ${mobileOpen ? styles.open : ""} ${langClass} no-print`}
        onKeyDown={onDrawerKey}
      >
        <div className={styles.backdrop} onClick={() => setMobileOpen(false)} />
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label={t.meta.brandTitle}
          className={styles.drawer}
        >
          <Spiral className={styles.drawerSpiral} />
          <Pendulum className={styles.drawerPendulum} />
          <Gaze className={styles.drawerGaze} />

          <div className={styles.drawerHead}>
            <span className={styles.title}>{t.meta.brandTitle}</span>
            <button
              ref={closeRef}
              type="button"
              className={styles.close}
              onClick={() => setMobileOpen(false)}
              aria-label={t.nav.closeMenuAria}
            >
              <X aria-hidden="true" />
            </button>
          </div>

          {languageSwitch(styles.drawerLanguages)}

          <nav aria-label="Mobile" className={styles.drawerNav}>
            {navLinks.map(({ id, href, label, Icon }) => (
              <Link
                key={id}
                href={href}
                onClick={() => setMobileOpen(false)}
                aria-current={isActive(href) ? "page" : undefined}
                className={styles.drawerLink}
              >
                <Icon className={styles.icon} aria-hidden="true" />
                {label}
              </Link>
            ))}
          </nav>

          <Celebration className={styles.drawerCelebration} />
        </div>
      </div>
    </>
  );
}
