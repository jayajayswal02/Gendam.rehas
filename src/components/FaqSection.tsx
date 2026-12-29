"use client";

import { useState, type MouseEvent } from "react";
import { ChevronDown, Search } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { SectionHeading } from "./SectionHeading";
import type { FaqItem } from "@/lib/faq";
import styles from "./FaqSection.module.css";

interface FaqSectionProps {
  faqs?: FaqItem[];
}

const COPY = {
  en: {
    search: "Search questions",
    empty: "No question matches. Try a shorter word.",
  },
  hi: {
    search: "प्रश्न खोजें",
    empty: "कोई प्रश्न नहीं मिला। छोटा शब्द आज़माएँ।",
  },
};

/* Faint gaze motif behind the section */
function Pattern() {
  return (
    <svg className={styles.pattern} aria-hidden="true">
      <defs>
        <pattern
          id="faq-gaze-tile"
          width="80"
          height="80"
          patternUnits="userSpaceOnUse"
        >
          <path d="M16 40q24-20 48 0-24 20-48 0Z" />
          <circle cx="40" cy="40" r="5" />
          <path d="M40 12v8M40 60v8" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#faq-gaze-tile)" />
    </svg>
  );
}

/* Turning gaze mandala */
function Mandala({ side }: { side: "left" | "right" }) {
  return (
    <svg
      className={`${styles.mandala} ${styles[side]}`}
      viewBox="0 0 200 200"
      aria-hidden="true"
    >
      <g className={styles.turn}>
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${i * 30} 100 100)`}
            d="M100 6q16 24 0 46-16-22 0-46Z"
          />
        ))}
        <circle cx="100" cy="100" r="48" />
      </g>
      <path d="M60 100q40-34 80 0-40 34-80 0Z" />
      <circle cx="100" cy="100" r="12" />
    </svg>
  );
}

/* Flower boats carrying flames down a river */
function River() {
  return (
    <div className={styles.river} aria-hidden="true">
      <svg
        className={styles.water}
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
      >
        <path
          className={styles.waveBack}
          d="M0 50q150-30 300 0t300 0 300 0 300 0v70H0Z"
        />
        <path
          className={styles.waveFront}
          d="M0 84q150 24 300 0t300 0 300 0 300 0v36H0Z"
        />
      </svg>
      <div className={styles.boats}>
        {Array.from({ length: 5 }, (_, i) => (
          <svg key={i} className={styles.boat} viewBox="0 0 100 100">
            <circle className={styles.ripple} cx="50" cy="76" r="20" />
            <path
              className={styles.flame}
              d="M50 22c-13 15-12 30 0 33 12-3 13-18 0-33Z"
            />
            <path
              className={styles.petal}
              d="M50 82C30 80 14 70 10 52q22 2 30 16-8-14 10-22 18 8 10 22 8-14 30-16-4 18-20 26-8 5-20 4Z"
            />
          </svg>
        ))}
      </div>
    </div>
  );
}

export function FaqSection({ faqs }: FaqSectionProps) {
  const { lang, t } = useLanguage();
  const c = lang === "hi" ? COPY.hi : COPY.en;

  const items: { question: string; answer: string }[] = faqs?.length
    ? faqs.map((item) => ({
        question: (lang === "hi" && item.questionHi.trim()) || item.questionEn,
        answer: (lang === "hi" && item.answerHi.trim()) || item.answerEn,
      }))
    : t.faq.items;

  const [query, setQuery] = useState("");
  const [openKey, setOpenKey] = useState<string | null>(
    items[0]?.question ?? null,
  );

  const term = query.trim().toLocaleLowerCase();
  const visible = items.filter(({ question, answer }) =>
    `${question} ${answer}`.toLocaleLowerCase().includes(term),
  );

  const toggle = (e: MouseEvent, key: string) => {
    e.preventDefault();
    setOpenKey((current) => (current === key ? null : key));
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": "https://gendam.rehas.in/#faq",
    inLanguage: lang,
    mainEntity: items.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };

  return (
    <section id="faq" lang={lang} className={styles.section}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Pattern />
      <Mandala side="left" />
      <Mandala side="right" />

      <div className={`site-container ${styles.content}`}>
        <SectionHeading
          align="center"
          eyebrow={t.faq.eyebrow}
          title={t.faq.heading}
          description={t.faq.lead}
        />

        <label className={styles.search}>
          <Search aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={c.search}
            aria-label={c.search}
          />
        </label>

        <div className={styles.list}>
          {visible.map(({ question, answer }) => (
            <details
              key={question}
              className={styles.item}
              open={openKey === question}
            >
              <summary onClick={(e) => toggle(e, question)}>
                <h3>{question}</h3>
                <ChevronDown aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
          {visible.length === 0 && (
            <p role="status" className={styles.empty}>
              {c.empty}
            </p>
          )}
        </div>
      </div>

      <River />
    </section>
  );
}
