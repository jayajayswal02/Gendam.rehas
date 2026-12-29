"use client";

import Link from "next/link";
import {
  CalendarClock,
  Info,
  Mail,
  ScrollText,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { SITE_EMAIL } from "@/lib/site-contact";
import styles from "./LegalPageView.module.css";

type Kind = "privacy" | "terms" | "disclaimer";

const SITE_URL = "https://gendam.rehas.in";
const SITE_NAME = "Rehas Gendam";

// Change these paths if your routes are different.
const PAGES = [
  { kind: "privacy", path: "/privacy", Icon: ShieldCheck },
  { kind: "terms", path: "/terms", Icon: ScrollText },
  { kind: "disclaimer", path: "/disclaimer", Icon: Info },
] as const;

const PETAL = "M0-13C-10-21-13-35-7-42Q-3-37 0-44Q3-37 7-42C13-35 10-21 0-13Z";
const OUTER = Array.from({ length: 12 }, (_, i) => i * 30);
const INNER = Array.from({ length: 8 }, (_, i) => i * 45 + 22);
const GARDEN = Array.from({ length: 11 }, (_, i) => i);
const FALLING = Array.from({ length: 10 }, (_, i) => i);

/** Line-art marigold, drawn around (0,0) with a radius of 44. */
function Marigold() {
  return (
    <g>
      {OUTER.map((angle) => (
        <path
          key={angle}
          className={styles.petalOuter}
          d={PETAL}
          transform={`rotate(${angle})`}
        />
      ))}
      {INNER.map((angle) => (
        <path
          key={angle}
          className={styles.petalInner}
          d={PETAL}
          transform={`rotate(${angle}) scale(.66)`}
        />
      ))}
      <circle className={styles.heart} r="9" />
      <path className={styles.line} d="M-5 1Q0-7 5 1M-3 4Q0 0 3 4" />
    </g>
  );
}

function Plant() {
  return (
    <svg className={styles.plant} viewBox="0 0 100 160" focusable="false">
      <g className={styles.sway}>
        <path className={styles.stem} d="M50 158C46 126 55 100 50 70" />
        <path
          className={styles.leaf}
          d="M50 128C30 130 18 116 14 102C32 101 47 110 50 128Z"
        />
        <path
          className={styles.leaf}
          d="M51 108C68 110 82 98 87 82C68 82 54 91 51 108Z"
        />
        <g transform="translate(50 46) scale(.88)">
          <Marigold />
        </g>
      </g>
    </svg>
  );
}

export function LegalPageView({ kind }: { kind: Kind }) {
  const { t } = useLanguage();

  const content = {
    privacy: {
      title: t.legal.privacyTitle,
      paragraphs: t.legal.privacyParagraphs,
    },
    terms: { title: t.legal.termsTitle, paragraphs: t.legal.termsParagraphs },
    disclaimer: {
      title: t.legal.disclaimerTitle,
      paragraphs: t.legal.disclaimerParagraphs,
    },
  };
  const { title, paragraphs } = content[kind];
  const isDisclaimer = kind === "disclaimer";
  const url = `${SITE_URL}${PAGES.find((page) => page.kind === kind)!.path}`;
  const description = paragraphs[0]?.slice(0, 160);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        email: SITE_EMAIL,
      },
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${title} | ${SITE_NAME}`,
        description,
        isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
        publisher: { "@id": `${SITE_URL}/#organization` },
        breadcrumb: {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: SITE_NAME,
              item: SITE_URL,
            },
            { "@type": "ListItem", position: 2, name: title, item: url },
          ],
        },
      },
    ],
  };

  return (
    <section className={styles.section} aria-labelledby="legal-title">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className={styles.backdrop} aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <svg
            key={i}
            className={styles.bloom}
            viewBox="-50 -50 100 100"
            focusable="false"
          >
            <Marigold />
          </svg>
        ))}
      </div>

      <div className={`site-container ${styles.content}`}>
        <nav className={styles.tabs} aria-label={t.legal.eyebrow}>
          {PAGES.map(({ kind: page, path, Icon }) => (
            <Link
              key={page}
              href={path}
              className={styles.tab}
              aria-current={page === kind ? "page" : undefined}
            >
              <Icon aria-hidden="true" />
              <span>{content[page].title}</span>
            </Link>
          ))}
        </nav>

        <article className={styles.card}>
          <header className={styles.header}>
            <p className={styles.eyebrow}>
              {isDisclaimer ? t.legal.transparencyEyebrow : t.legal.eyebrow}
            </p>
            <h1 id="legal-title" className={styles.title}>
              {title}
            </h1>
            {!isDisclaimer && (
              <p className={styles.updated}>
                <CalendarClock aria-hidden="true" />
                {t.legal.lastUpdated}
              </p>
            )}
          </header>

          <div className={styles.body}>
            {paragraphs.map((paragraph, i) => (
              <p key={i} className={styles.paragraph}>
                {paragraph}
              </p>
            ))}
          </div>

          {kind === "privacy" && (
            <address className={styles.contact}>
              <Mail aria-hidden="true" />
              <p>
                {t.legal.privacyContactPrefix}{" "}
                <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>.
              </p>
            </address>
          )}
        </article>
      </div>

      <div className={styles.celebration} aria-hidden="true">
        <div className={styles.shower}>
          {FALLING.map((i) => (
            <svg
              key={i}
              className={styles.drop}
              viewBox="-15 -46 30 35"
              focusable="false"
            >
              <path className={styles.petalOuter} d={PETAL} />
            </svg>
          ))}
        </div>
        <div className={styles.garden}>
          {GARDEN.map((i) => (
            <Plant key={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
