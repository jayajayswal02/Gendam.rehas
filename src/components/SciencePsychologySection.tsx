"use client";

import { useState } from "react";
import {
  Brain,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  HelpCircle,
  MessageCircle,
  Scale,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import styles from "./SciencePsychologySection.module.css";

const ICONS = [MessageCircle, Brain, Eye, Scale];

const PETAL = "M0 0C-13 -10 -12 -30 0 -40C12 -30 13 -10 0 0Z";
const LEAF =
  "M0 0C25 -40 80 -40 112 22C92 8 82 12 76 2C66 12 58 0 48 8C38 -2 26 8 0 0Z";
const CLOUD = "M0 40C-4 20 18 12 30 20C32 -6 76 -8 82 18C100 4 126 18 118 40Z";

// x and y in percent
const CLOUDS = [
  [6, 7],
  [76, 4],
  [86, 34],
  [3, 46],
];
const BIRDS = [
  [19, 11],
  [23, 8],
  [71, 16],
];
const DRIFT = [8, 27, 68, 91];
const LOTUSES = [9, 30, 50, 70, 91];

function Sky() {
  return (
    <svg className={styles.sky} aria-hidden="true" focusable="false">
      <circle cx="88%" cy="12%" r="46" className={styles.sun} />
      {CLOUDS.map(([x, y]) => (
        <svg key={x} x={`${x}%`} y={`${y}%`} className={styles.origin}>
          <g className={styles.drift}>
            <path d={CLOUD} className={styles.cloud} />
          </g>
        </svg>
      ))}
      {BIRDS.map(([x, y]) => (
        <svg key={x} x={`${x}%`} y={`${y}%`} className={styles.origin}>
          <g className={styles.float}>
            <path
              d="M0 8Q10 -4 20 8Q30 -4 40 8Q30 3 20 14Q10 3 0 8Z"
              className={styles.bird}
            />
          </g>
        </svg>
      ))}
      {DRIFT.map((x) => (
        <svg key={x} x={`${x}%`} y="0" className={styles.origin}>
          <g className={styles.fall}>
            <path d={PETAL} className={styles.petal} />
          </g>
        </svg>
      ))}
    </svg>
  );
}

function Palm({ className }: { className: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 240 420"
      aria-hidden="true"
      focusable="false"
    >
      <path
        className={styles.trunk}
        d="M106 420C112 320 104 220 116 108L130 110C122 220 132 320 134 420Z"
      />
      {[160, 205, 250, 295, 340, 385].map((y) => (
        <path
          key={y}
          className={styles.gold}
          d={`M109 ${y}Q120 ${y + 8} 131 ${y}V${y + 4}Q120 ${y + 12} 109 ${y + 4}Z`}
        />
      ))}
      <g className={styles.sway}>
        {[1, -1].map((flip) => (
          <g key={flip} transform={`translate(122 108) scale(${flip} 1)`}>
            {[-65, -25, 20].map((angle) => (
              <path
                key={angle}
                d={LEAF}
                transform={`rotate(${angle})`}
                className={styles.leaf}
              />
            ))}
            {/* bsjdb */}
          </g>
        ))}
        {[110, 126, 134].map((x) => (
          <circle key={x} cx={x} cy="118" r="10" className={styles.gold} />
        ))}
      </g>
    </svg>
  );
}

// Meru: a tiered temple tower.
function Temple() {
  return (
    <svg
      className={styles.temple}
      viewBox="0 0 160 240"
      aria-hidden="true"
      focusable="false"
    >
      <path className={styles.trunk} d="M20 240V222H32V204H128V222H140V240Z" />
      <path className={styles.stone} d="M52 204V160H108V204Z" />
      <path className={styles.gold} d="M70 204V178Q80 166 90 178V204Z" />
      {[
        [140, 72],
        [104, 56],
        [70, 42],
        [40, 28],
      ].map(([y, w]) => (
        <g key={y}>
          <path
            className={styles.stone}
            d={`M${80 - w / 3} ${y}H${80 + w / 3}V${y + 22}H${80 - w / 3}Z`}
          />
          <path
            className={styles.roof}
            d={`M${80 - w / 2} ${y - 8}H${80 + w / 2}L${80 + w} ${y + 20}H${80 - w}Z`}
          />
        </g>
      ))}
      <path className={styles.gold} d="M80 4L88 32H72Z" />
    </svg>
  );
}

function Volcano() {
  return (
    <svg
      className={styles.volcano}
      viewBox="0 0 480 260"
      aria-hidden="true"
      focusable="false"
    >
      {[
        [240, 62, 16],
        [256, 40, 22],
        [236, 20, 18],
      ].map(([x, y, r]) => (
        <circle key={y} cx={x} cy={y} r={r} className={styles.smoke} />
      ))}
      <path
        className={styles.mountain}
        d="M0 260L196 82Q240 96 284 82L480 260Z"
      />
      <path
        className={styles.gold}
        d="M196 82Q240 96 284 82L322 117L292 108L272 134L246 108L218 130L196 108L160 115Z"
      />
      <path
        className={styles.hill}
        d="M40 260Q140 150 240 222Q340 160 440 260Z"
      />
    </svg>
  );
}

function Landscape() {
  return (
    <div className={styles.landscape} aria-hidden="true">
      <div className={styles.skyline}>
        <Palm className={styles.smallPalm} />
        <Temple />
        <Volcano />
        <Temple />
        <Palm className={styles.smallPalm} />
      </div>
      <svg
        className={styles.water}
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        focusable="false"
      >
        <path
          className={styles.waveBack}
          d="M0 30Q180 0 360 30T720 30T1080 30T1440 30V90H0Z"
        />
        <path
          className={styles.waveFront}
          d="M0 55Q180 30 360 55T720 55T1080 55T1440 55V90H0Z"
        />
      </svg>
      <svg className={styles.lotuses} focusable="false">
        {LOTUSES.map((x) => (
          <svg key={x} x={`${x}%`} y="74%" className={styles.origin}>
            <g className={styles.float}>
              <ellipse cy="3" rx="32" ry="8" className={styles.leaf} />
              {[-60, 60, -30, 30, 0].map((angle) => (
                <path
                  key={angle}
                  d={PETAL}
                  transform={`rotate(${angle})`}
                  className={styles.petal}
                />
              ))}
            </g>
          </svg>
        ))}
      </svg>
    </div>
  );
}

export function SciencePsychologySection() {
  const { t } = useLanguage();
  const { science } = t;
  const [active, setActive] = useState(0);
  const ActiveIcon = ICONS[active % ICONS.length];

  const panels = [
    {
      title: science.supportedHeading,
      bullets: science.supportedBullets,
      Icon: CheckCircle2,
      Mark: Check,
    },
    {
      title: science.unsupportedHeading,
      bullets: science.unsupportedBullets,
      Icon: HelpCircle,
      Mark: HelpCircle,
    },
  ];

  const count = science.phenomena.length;
  const move = (step: number) => setActive((i) => (i + step + count) % count);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": "https://gendam.rehas.in/#science",
    name: science.heading,
    description: science.lead,
    itemListElement: science.phenomena.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "DefinedTerm",
        name: item.title,
        description: item.text,
      },
    })),
  };

  return (
    <section
      id="science"
      className={styles.section}
      aria-labelledby="science-title"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Truntum: batik of small star flowers */}
      <svg className={styles.batik} aria-hidden="true" focusable="false">
        <defs>
          <pattern
            id="truntum"
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            <path d="M32 18L35 29L46 32L35 35L32 46L29 35L18 32L29 29Z" />
            <circle cx="0" cy="0" r="3" />
            <circle cx="64" cy="64" r="3" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#truntum)" />
      </svg>
      <Sky />
      <Palm className={`${styles.sidePalm} ${styles.left}`} />
      <Palm className={`${styles.sidePalm} ${styles.right}`} />

      <div className={`site-container ${styles.inner}`}>
        <header className={styles.header}>
          <p>{science.eyebrow}</p>
          <h2 id="science-title">{science.heading}</h2>
          <p>{science.lead}</p>
        </header>

        <div className={styles.tabs}>
          {science.phenomena.map((item, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <button
                key={item.title}
                type="button"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
              >
                <Icon aria-hidden="true" />
                {item.title}
              </button>
            );
          })}
        </div>

        <div className={styles.detail}>
          <div key={active} className={styles.medallion} aria-hidden="true">
            <svg viewBox="0 0 200 200" focusable="false">
              <g className={styles.turn}>
                {Array.from({ length: 16 }, (_, i) => (
                  <path
                    key={i}
                    d={PETAL}
                    className={styles.petal}
                    transform={`rotate(${i * 22.5} 100 100) translate(100 44)`}
                  />
                ))}
              </g>
              <circle cx="100" cy="100" r="58" className={styles.core} />
            </svg>
            <ActiveIcon />
          </div>
          <div aria-live="polite">
            {science.phenomena.map((item, i) => (
              <article key={item.title} hidden={i !== active}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
          <div className={styles.pager}>
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label="Previous topic"
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <progress
              value={active + 1}
              max={count}
              aria-label="Topic position"
            />
            <span>
              {active + 1} / {count}
            </span>
            <button
              type="button"
              onClick={() => move(1)}
              aria-label="Next topic"
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className={styles.panels}>
          {panels.map(({ title, bullets, Icon, Mark }) => (
            <div key={title} className={styles.panel}>
              <h3>
                <Icon aria-hidden="true" />
                {title}
              </h3>
              <ul>
                {bullets.map((bullet) => (
                  <li key={bullet}>
                    <Mark aria-hidden="true" />
                    {bullet}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <Landscape />
    </section>
  );
}
