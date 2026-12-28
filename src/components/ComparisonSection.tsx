"use client";

import { useState } from "react";
import { ArrowLeftRight, ChevronDown, ChevronLeft, ChevronRight, Info } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { SectionHeading } from "./SectionHeading";
import styles from "./ComparisonSection.module.css";

const ART = { "aria-hidden": true, focusable: false } as const;

/* Parang batik weave behind the whole section */
function Parang() {
  return (
    <svg className={styles.parang} width="100%" height="100%" {...ART}>
      <defs>
        <pattern id="cmp-parang" width="80" height="80" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M20 0c24 14-24 26 0 40s-24 26 0 40M44 0c24 14-24 26 0 40s-24 26 0 40M62 14a6 6 0 1 0 .1 0M62 54a6 6 0 1 0 .1 0" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#cmp-parang)" />
    </svg>
  );
}

/* Joglo pavilion, banyan trees and incense */
function Pendopo() {
  return (
    <svg className={styles.pendopo} viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax meet" {...ART}>
      {[150, 1050].map((x) => (
        <g key={x} className={styles.tree}>
          <path className={styles.leaf} d={`M${x} 40c60-20 112 22 92 62 42 24 14 82-40 68-22 30-82 30-104 0-54 14-82-44-40-68-20-40 32-82 92-62Z`} />
          <path d={`M${x - 14} 290c10-50 6-90-20-124M${x + 14} 290c-10-50-6-90 20-124M${x} 290V110M${x - 60} 150v80M${x - 42} 168v96M${x + 46} 168v84M${x + 66} 150v70`} />
        </g>
      ))}
      <path className={styles.roof} d="M330 190 470 146h260l140 44ZM470 146l60-86h140l60 86ZM530 60l20-22h100l20 22Z" />
      <path d="M380 190v92M470 190v92M560 190v92M640 190v92M730 190v92M820 190v92M360 282h480M340 292h520M600 38V14" />
      {[300, 900].map((x) => (
        <g key={x}>
          <path d={`M${x - 22} 290h44M${x - 16} 290l-6-24h44l-6 24`} />
          <path className={styles.smoke} d={`M${x} 262c-22-24 22-40 0-66s22-40 0-66`} />
        </g>
      ))}
      {[[250, 60], [420, 100], [790, 70], [950, 40], [600, 230]].map(([x, y]) => (
        <circle key={x} className={styles.firefly} cx={x} cy={y} r="4" />
      ))}
      <path d="M0 292h1200" />
    </svg>
  );
}

export function ComparisonSection() {
  const { t, lang } = useLanguage();
  const [active, setActive] = useState(0);
  const { comparison } = t;
  const rows = comparison.rows;
  const row = rows[active];
  const step = (by: number) => setActive((i) => (i + by + rows.length) % rows.length);

  const sides = [
    { label: comparison.colGendam, name: row.gendamConcept, context: row.gendamContext },
    { label: comparison.colIndian, name: row.indianEquivalent, context: row.indianContext },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": "https://gendam.rehas.in/#comparison-list",
    name: comparison.tableTitle,
    description: comparison.lead,
    inLanguage: lang === "hi" ? "hi" : "en",
    itemListElement: rows.map((r, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${r.gendamConcept} / ${r.indianEquivalent}`,
      description: `${r.gendamContext} ${r.indianContext}`,
    })),
  };

  return (
    <section id="comparison" className={styles.section}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Parang />

      <div className={`site-container ${styles.content}`}>
        <SectionHeading
          eyebrow={comparison.eyebrow}
          title={comparison.heading}
          description={comparison.lead}
          className={styles.heading}
        />

        <h3 className={styles.title}>{comparison.tableTitle}</h3>
        <p className={styles.badge}>{comparison.tableBadge}</p>

        <div className={styles.chips} role="group" aria-label={comparison.tableTitle}>
          {rows.map((r, i) => (
            <button key={r.gendamConcept} type="button" aria-pressed={active === i} onClick={() => setActive(i)}>
              {r.gendamConcept}
            </button>
          ))}
        </div>

        <div className={styles.stage} aria-live="polite">
          {sides.map((side) => (
            <article key={`${side.label}-${active}`} className={styles.panel}>
              <p className={styles.label}>{side.label}</p>
              <h4>{side.name}</h4>
              <p>{side.context}</p>
            </article>
          ))}
          <div className={styles.seal} aria-hidden="true">
            <ArrowLeftRight />
          </div>
        </div>

        <div className={styles.nav}>
          <button type="button" onClick={() => step(-1)} aria-label={lang === "hi" ? "पिछली तुलना" : "Previous comparison"}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <span>{active + 1} / {rows.length}</span>
          <button type="button" onClick={() => step(1)} aria-label={lang === "hi" ? "अगली तुलना" : "Next comparison"}>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>

        <details className={styles.all}>
          <summary>
            {lang === "hi" ? "पूरी तुलना देखें" : "See the full comparison"}
            <ChevronDown aria-hidden="true" />
          </summary>
          <table aria-label={comparison.tableTitle}>
            <thead>
              <tr>
                <th scope="col">{comparison.colGendam}</th>
                <th scope="col">{comparison.colIndian}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.gendamConcept}>
                  <td><strong>{r.gendamConcept}</strong><span>{r.gendamContext}</span></td>
                  <td><strong>{r.indianEquivalent}</strong><span>{r.indianContext}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>

        <p className={styles.footnote}>
          <Info aria-hidden="true" />
          {comparison.footnote}
        </p>
      </div>

      <Pendopo />
    </section>
  );
}