"use client";

import { useState, type KeyboardEvent } from "react";
import { BookOpen, Earth, Landmark, Languages, Sparkles } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { SectionHeading } from "./SectionHeading";
import styles from "./WhatIsGendamSection.module.css";

const ICONS = [Sparkles, Earth, Landmark, Languages, BookOpen];
const SITE_URL = "https://gendam.rehas.in/";

const LOTUS_ANGLES = [-70, -35, 0, 35, 70];
const LOTUS = "M0 0C-12 -14 -11 -32 0 -46C11 -32 12 -14 0 0Z";
// Horizontal positions (%) of the falling flowers. Fixed values avoid hydration mismatch.
const PETALS = [5, 13, 22, 30, 38, 46, 54, 62, 70, 78, 87, 95];
const FIREFLIES = [
  [8, 22],
  [17, 64],
  [31, 38],
  [69, 30],
  [83, 58],
  [92, 18],
  [58, 82],
  [42, 74],
];

// Original illustration: volcano, joglo pavilion, palms and a gunungan inside slow rings.
function HeritageArt({ label }: { label: string }) {
  return (
    <svg
      className={styles.art}
      viewBox="0 0 400 300"
      role="img"
      aria-label={label}
    >
      <circle cx="200" cy="130" r="92" className={styles.glow} />
      {[70, 94, 118].map((r) => (
        <circle key={r} cx="200" cy="130" r={r} className={styles.ring} />
      ))}
      <path
        className={styles.hill}
        d="M10 262L112 130L134 142L152 128L262 262ZM172 262L292 156L390 262Z"
      />
      <path
        className={styles.goldLine}
        d="M126 108C112 92 140 86 132 68M146 112C160 96 138 84 152 70"
      />

      <g className={styles.rise}>
        <path
          className={styles.plum}
          d="M200 36C210 78 244 100 260 142C280 192 270 222 242 240H158C130 222 120 192 140 142C156 100 190 78 200 36Z"
        />
        <path
          className={styles.goldLine}
          d="M200 66V214M200 190C176 188 162 172 170 154C186 154 190 170 180 176M200 190C224 188 238 172 230 154C214 154 210 170 220 176M200 146C182 142 174 126 182 112C196 116 198 130 190 134M200 146C218 142 226 126 218 112C204 116 202 130 210 134"
        />
      </g>

      <path
        className={styles.gold}
        d="M108 262L140 232H166L180 208H220L234 232H260L292 262Z"
      />
      <path
        className={styles.woodLine}
        d="M132 264V286M172 264V286M228 264V286M268 264V286M96 288H304"
      />

      {["", "translate(400 0) scale(-1 1)"].map((flip) => (
        <g key={flip} transform={flip}>
          <g className={styles.sway}>
            <path
              className={styles.woodLine}
              d="M52 288C58 244 52 208 62 176"
            />
            <path
              className={styles.leaf}
              d="M62 176C40 150 16 156 8 176C30 168 46 172 62 176C52 144 66 128 90 126C74 140 68 156 62 176C86 154 108 162 114 184C96 174 80 174 62 176Z"
            />
          </g>
        </g>
      ))}
    </svg>
  );
}

function Gong() {
  return (
    <svg
      className={styles.gong}
      viewBox="0 0 120 150"
      aria-hidden="true"
      focusable="false"
    >
      <path
        className={styles.woodLine}
        d="M8 146V16H112V146M0 146H24M96 146H120M42 16L46 40M78 16L74 40"
      />
      <circle cx="60" cy="80" r="42" className={styles.ripple} />
      <g className={styles.disc}>
        <circle cx="60" cy="80" r="42" className={styles.gold} />
        <circle cx="60" cy="80" r="29" className={styles.plumLine} />
        <circle cx="60" cy="80" r="10" className={styles.plum} />
      </g>
    </svg>
  );
}

// Candi bentar: the split gate of Javanese temples, with a lotus in the opening.
function Gate() {
  return (
    <svg
      className={styles.gate}
      viewBox="0 0 300 200"
      aria-hidden="true"
      focusable="false"
    >
      {["", "translate(300 0) scale(-1 1)"].map((flip) => (
        <path
          key={flip}
          transform={flip}
          className={styles.plum}
          d="M10 198V178H24V142H38V110H52V80H66V54H80V30H94V8L116 4V198Z"
        />
      ))}
      <g transform="translate(150 192) scale(1.3)">
        <g className={styles.bloom}>
          {LOTUS_ANGLES.map((angle) => (
            <path
              key={angle}
              d={LOTUS}
              className={styles.gold}
              transform={`rotate(${angle})`}
            />
          ))}
        </g>
      </g>
    </svg>
  );
}

// Decorative layer: kawung batik lattice, mega mendung clouds and fireflies.
function Backdrop() {
  const cloud =
    "M0 40C10 14 46 14 52 36C58 0 112 0 116 34C128 18 158 24 156 46C132 56 112 42 96 52C78 64 52 44 34 54C20 60 6 54 0 40ZM22 40C30 28 44 30 46 42M70 38C72 18 100 18 100 36";

  return (
    <svg className={styles.backdrop} aria-hidden="true" focusable="false">
      <defs>
        <pattern
          id="gendam-kawung"
          width="96"
          height="96"
          patternUnits="userSpaceOnUse"
        >
          <path
            className={styles.batik}
            d="M48 48C28 40 16 28 14 14C28 16 40 28 48 48ZM48 48C56 28 68 16 82 14C80 28 68 40 48 48ZM48 48C68 56 80 68 82 82C68 80 56 68 48 48ZM48 48C40 68 28 80 14 82C16 68 28 56 48 48Z"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#gendam-kawung)" />

      <svg x="0" y="24%" className={styles.free}>
        <path className={styles.cloud} d={cloud} />
      </svg>
      <svg x="100%" y="52%" className={styles.free}>
        <g transform="translate(-170 0)">
          <path className={styles.cloud} d={cloud} />
        </g>
      </svg>

      {FIREFLIES.map(([x, y]) => (
        <circle
          key={`${x}-${y}`}
          cx={`${x}%`}
          cy={`${y}%`}
          r="3"
          className={styles.firefly}
        />
      ))}
    </svg>
  );
}

// Gate, gongs and water sit behind the content at the foot of the section.
function Ground() {
  return (
    <div className={styles.ground} aria-hidden="true">
      <div className={styles.scene}>
        <Gong />
        <Gate />
        <Gong />
      </div>
      <svg
        className={styles.water}
        viewBox="0 0 1200 40"
        preserveAspectRatio="none"
        focusable="false"
      >
        <path d="M0 10Q50 0 100 10T200 10T300 10T400 10T500 10T600 10T700 10T800 10T900 10T1000 10T1100 10T1200 10M0 28Q50 18 100 28T200 28T300 28T400 28T500 28T600 28T700 28T800 28T900 28T1000 28T1100 28T1200 28" />
      </svg>
    </div>
  );
}

// Frangipani shower. It restarts whenever the parent key changes.
function Celebration() {
  return (
    <svg className={styles.celebration} aria-hidden="true" focusable="false">
      {PETALS.map((x) => (
        <svg key={x} x={`${x}%`} y="0" className={styles.free}>
          <g className={styles.fall}>
            <g className={styles.flutter}>
              {[0, 72, 144, 216, 288].map((angle) => (
                <path
                  key={angle}
                  transform={`rotate(${angle})`}
                  d="M0 0C-7 -4 -7 -13 0 -14C7 -13 7 -4 0 0Z"
                />
              ))}
              <circle r="2.5" />
            </g>
          </g>
        </svg>
      ))}
    </svg>
  );
}

export function WhatIsGendamSection() {
  const { t } = useLanguage();
  const content = t.whatIsGendam;
  const [active, setActive] = useState(0);
  const tabs = [
    content.boxLabel,
    ...content.highlights.map((item) => item.title),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}#webpage`,
    url: SITE_URL,
    name: content.heading,
    about: {
      "@type": "DefinedTerm",
      "@id": `${SITE_URL}#gendam`,
      name: "Gendam",
      description: content.boxText,
      url: `${SITE_URL}#what-is-gendam`,
    },
  };

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    const last = tabs.length - 1;
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];

    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    event.currentTarget.querySelectorAll("button")[next]?.focus();
  }

  return (
    <section
      id="what-is-gendam"
      className={styles.section}
      aria-labelledby="what-is-gendam-title"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Backdrop />
      <Ground />
      <Celebration key={active} />

      <div className={`site-container ${styles.content}`}>
        <SectionHeading title={content.heading} titleId="what-is-gendam-title" />

        <div className={styles.main}>
          <figure className={styles.figure}>
            <HeritageArt label={content.imageAlt} />
            <figcaption>{content.imageCaption}</figcaption>
          </figure>

          <div className={styles.explorer}>
            <div
              className={styles.tabs}
              role="tablist"
              aria-labelledby="what-is-gendam-title"
              onKeyDown={handleKeys}
            >
              {tabs.map((label, i) => {
                const Icon = ICONS[i % ICONS.length];
                return (
                  <button
                    key={label}
                    id={`gendam-tab-${i}`}
                    type="button"
                    role="tab"
                    aria-selected={i === active}
                    aria-controls={`gendam-panel-${i}`}
                    tabIndex={i === active ? 0 : -1}
                    onClick={() => setActive(i)}
                  >
                    <Icon aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <article
              id="gendam-panel-0"
              role="tabpanel"
              aria-labelledby="gendam-tab-0"
              className={styles.panel}
              hidden={active !== 0}
              tabIndex={0}
            >
              <p className={styles.answerText}>{content.boxText}</p>
              <p className={styles.note}>{content.boxNote}</p>
              <p>
                {content.leadPrefix}
                <strong>{content.leadStrong}</strong>
                {content.leadSuffix}
              </p>
              <p>{content.closingText}</p>
            </article>
            {content.highlights.map((item, i) => (
              <article
                key={item.title}
                id={`gendam-panel-${i + 1}`}
                role="tabpanel"
                aria-labelledby={`gendam-tab-${i + 1}`}
                className={styles.panel}
                hidden={active !== i + 1}
                tabIndex={0}
              >
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
