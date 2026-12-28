"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  Compass,
  Eye,
  Flame,
  Focus,
  Info,
  MessageSquareQuote,
  Music2,
  type LucideIcon,
} from "lucide-react";
import type { GendamMechanism } from "@/lib/gendam-data";
import { useLanguage } from "./LanguageProvider";
import { SectionHeading } from "./SectionHeading";
import styles from "./HowItWorksSection.module.css";

const SITE_URL = "https://gendam.rehas.in/";

const ICONS: Record<GendamMechanism["iconKey"], LucideIcon> = {
  focus: Focus,
  intention: Compass,
  mantra: Music2,
  energy: Flame,
  gaze: Eye,
  suggestion: MessageSquareQuote,
};

const LEAVES = [
  [62, 90, -25], [62, 90, 30], [48, 190, -35], [74, 250, 25],
  [62, 330, -20], [62, 330, 35],
];

/* Bamboo grove, mirrored on the right side with CSS */
function Bamboo({ className }: { className: string }) {
  return (
    <svg className={`${styles.bamboo} ${className}`} viewBox="0 0 160 600">
      <path className={styles.stalk} d="M40 600C36 420 46 220 62 40" />
      <path className={styles.stalkThin} d="M92 600C96 470 90 330 74 180" />
      <path
        className={styles.joint}
        d="M30 500h22M32 390h22M37 285h22M44 180h22M52 95h20M88 480h14M86 370h14M78 260h14"
      />
      {LEAVES.map(([x, y, angle], i) => (
        <path
          key={i}
          className={styles.leaf}
          d="M0 0Q35 -18 82 0Q35 14 0 0Z"
          transform={`translate(${x} ${y}) rotate(${angle})`}
        />
      ))}
    </svg>
  );
}

/* Joglo roof that shelters the shadow screen */
function JogloRoof() {
  return (
    <svg className={styles.roof} viewBox="0 0 800 110" aria-hidden="true">
      <path className={styles.roofTop} d="M290 62L335 12H465L510 62Z" />
      <path className={styles.roofBase} d="M10 104Q180 92 290 60H510Q620 92 790 104Z" />
      <path
        className={styles.goldLine}
        d="M335 12q-22 2-24-12M465 12q22 2 24-12M10 104q-6-2-8-14M790 104q6-2 8-14M60 100H740M290 62H510"
      />
    </svg>
  );
}

export function HowItWorksSection() {
  const { t } = useLanguage();
  const { eyebrow, heading, lead, disclaimerPill, items } = t.howItWorks;
  const [activeIndex, setActiveIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Run animations only while the section is on screen
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Arrow, Home and End keys move between tabs
  const onTabKey = (event: KeyboardEvent, index: number) => {
    const last = items.length - 1;
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActiveIndex(next);
    tabRefs.current[next]?.focus();
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${SITE_URL}#how-it-works`,
    name: heading,
    description: lead,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "DefinedTerm",
        name: item.title,
        description: `${item.subtitle}. ${item.description}`,
      },
    })),
  };

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      aria-label={heading}
      className={`${styles.section} ${inView ? styles.playing : ""}`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div aria-hidden="true">
        <Bamboo className={styles.left} />
        <Bamboo className={styles.right} />
      </div>

      <div className={`site-container ${styles.content}`}>
        <SectionHeading
          eyebrow={eyebrow}
          title={heading}
          description={lead}
          className={styles.heading}
        >
          <p className={styles.disclaimer}>
            <Info aria-hidden="true" />
            {disclaimerPill}
          </p>
        </SectionHeading>

        {/* Tabs are the bars of a saron, a gamelan metallophone */}
        <div className={styles.saron} role="tablist" aria-label={heading}>
          {items.map((item, index) => {
            const Icon = ICONS[item.iconKey];
            const selected = activeIndex === index;
            return (
              <button
                key={item.id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                id={`hiw-tab-${index}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`hiw-panel-${index}`}
                tabIndex={selected ? 0 : -1}
                className={styles.key}
                onClick={() => setActiveIndex(index)}
                onKeyDown={(event) => onTabKey(event, index)}
              >
                <Icon aria-hidden="true" />
                <span>{item.title}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.stage}>
          <JogloRoof />
          {/* Panels share one grid cell, so the height never jumps */}
          <div className={styles.screen}>
            {items.map((item, index) => {
              const Icon = ICONS[item.iconKey];
              return (
                <article
                  key={item.id}
                  id={`hiw-panel-${index}`}
                  role="tabpanel"
                  aria-labelledby={`hiw-tab-${index}`}
                  tabIndex={0}
                  className={`${styles.panel} ${activeIndex === index ? styles.active : ""}`}
                >
                  <div className={styles.shadowPlay} aria-hidden="true">
                    <span className={styles.lamp} />
                    <Icon className={styles.puppet} />
                  </div>
                  <div>
                    <h3 className={styles.title}>{item.title}</h3>
                    <p className={styles.subtitle}>{item.subtitle}</p>
                    <p className={styles.text}>{item.description}</p>
                    <p className={styles.context}>{item.traditionalContext}</p>
                  </div>
                </article>
              );
            })}
          </div>
          <div className={styles.log} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}