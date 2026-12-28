"use client";

import { useState } from "react";
import { BookOpen, Globe2, Landmark, Languages } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import styles from "./WhatIsGendamSection.module.css";

const ICONS = [Globe2, Landmark, Languages, BookOpen];
const SITE_URL = "https://gendam.rehas.in/";
const PETALS = Array.from({ length: 16 }, (_, i) => i * 22.5);
const LOTUS = "M0 0C-12 -14 -11 -32 0 -46C11 -32 12 -14 0 0Z";

function Gunungan() {
  return (
    <svg
      className={styles.gunungan}
      viewBox="-20 -10 240 340"
      aria-hidden="true"
      focusable="false"
    >
      <g className={styles.sway}>
        <path
          className={styles.plum}
          d="M100 4C112 56 152 86 174 138C200 204 186 264 146 296H54C14 264 0 204 26 138C48 86 88 56 100 4Z"
        />
        <path
          className={styles.goldLine}
          d="M100 34C118 78 146 102 160 150C180 208 170 250 138 280H62C30 250 20 208 40 150C54 102 82 78 100 34ZM100 236V72M100 204C68 202 50 182 58 158C78 158 86 176 72 184M100 204C132 202 150 182 142 158C122 158 114 176 128 184M100 154C76 150 64 128 74 108C92 112 96 130 84 136M100 154C124 150 136 128 126 108C108 112 104 130 116 136"
        />
        <path
          className={styles.gold}
          d="M72 280V250L100 230L128 250V280ZM94 296H106V318H94Z"
        />
      </g>
    </svg>
  );
}

// Blencong: the hanging lamp of a wayang performance.
function Lamp() {
  return (
    <svg
      className={styles.lamp}
      viewBox="-50 0 100 150"
      aria-hidden="true"
      focusable="false"
    >
      <g className={styles.swing}>
        <path
          className={styles.goldLine}
          d="M0 2V62M0 62L-26 104M0 62L26 104"
        />
        <circle cy="88" r="20" className={styles.glow} />
        <path
          className={styles.gold}
          d="M0 70C12 84 13 98 0 106C-13 98 -12 84 0 70ZM-34 106H34C28 126 14 132 0 132S-28 126 -34 106Z"
        />
      </g>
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
        className={styles.frameWood}
        d="M8 146V16H112V146M0 146H24M96 146H120M42 16L46 40M78 16L74 40"
      />
      <circle cx="60" cy="80" r="42" className={styles.gold} />
      <circle cx="60" cy="80" r="29" className={styles.plumLine} />
      <circle cx="60" cy="80" r="10" className={styles.plum} />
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
      <g transform="translate(150 192)">
        {[-70, -35, 0, 35, 70].map((angle) => (
          <path
            key={angle}
            d={LOTUS}
            className={styles.petal}
            transform={`rotate(${angle})`}
          />
        ))}
      </g>
    </svg>
  );
}

export function WhatIsGendamSection() {
  const { t } = useLanguage();
  const content = t.whatIsGendam;
  const [active, setActive] = useState(0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    "@id": `${SITE_URL}#gendam`,
    name: "Gendam",
    description: content.boxText,
    url: `${SITE_URL}#what-is-gendam`,
  };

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

      <div className="site-container">
        <div className={styles.lamps}>
          <Lamp />
          <Lamp />
        </div>

        <header className={styles.header}>
          <Gunungan />
          <div className={styles.heading}>
            <svg
              className={styles.mandala}
              viewBox="-110 -110 220 220"
              aria-hidden="true"
              focusable="false"
            >
              <circle r="100" />
              <circle r="62" />
              {PETALS.map((angle) => (
                <path
                  key={angle}
                  d="M0 -62C14 -74 12 -90 0 -100C-12 -90 -14 -74 0 -62Z"
                  transform={`rotate(${angle})`}
                />
              ))}
            </svg>
            <p className={styles.eyebrow}>{content.eyebrow}</p>
            <h2 id="what-is-gendam-title">{content.heading}</h2>
          </div>
          <Gunungan />
        </header>

        <div className={styles.answer}>
          <p className={styles.answerLabel}>{content.boxLabel}</p>
          <p className={styles.answerText}>{content.boxText}</p>
          <p className={styles.small}>{content.boxNote}</p>
        </div>

        <div className={styles.story}>
          <figure className={styles.figure}>
            <img
              src="/images/javanese-heritage.svg"
              alt={content.imageAlt}
              width={800}
              height={520}
              loading="lazy"
              decoding="async"
            />
            <figcaption className={styles.small}>
              {content.imageCaption}
            </figcaption>
          </figure>
          <div className={styles.text}>
            <p>
              {content.leadPrefix}
              <strong>{content.leadStrong}</strong>
              {content.leadSuffix}
            </p>
            <p>{content.closingText}</p>
          </div>
        </div>

        <div className={styles.explorer}>
          <div className={styles.tabs}>
            {content.highlights.map((item, i) => {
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
          {content.highlights.map((item, i) => (
            <article
              key={item.title}
              className={styles.panel}
              hidden={i !== active}
            >
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>

        <div className={styles.scene}>
          <Gong />
          <Gate />
          <Gong />
        </div>
        <svg
          className={styles.water}
          viewBox="0 0 1200 40"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M0 10Q50 0 100 10T200 10T300 10T400 10T500 10T600 10T700 10T800 10T900 10T1000 10T1100 10T1200 10M0 28Q50 18 100 28T200 28T300 28T400 28T500 28T600 28T700 28T800 28T900 28T1000 28T1100 28T1200 28" />
        </svg>
      </div>
    </section>
  );
}
