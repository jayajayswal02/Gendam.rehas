"use client";

import { useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Eye,
  Flame,
  Info,
  MessageCircle,
  Moon,
  Search,
  ShieldAlert,
  Sparkle,
  Sparkles,
  Waves,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import styles from "./TypeDetailView.module.css";

const SITE = "https://gendam.rehas.in";
const ICONS = [Eye, MessageCircle, Sparkles, Waves, Moon, Flame];

const COPY = {
  en: {
    home: "Home",
    search: "Search types",
    empty: "No type matches. Try a shorter word.",
  },
  hi: {
    home: "होम",
    search: "प्रकार खोजें",
    empty: "कोई प्रकार नहीं मिला। छोटा शब्द आज़माएँ।",
  },
};

/* One frond: a curved stem with leaflets hanging along it */
function Frond({ angle }: { angle: number }) {
  return (
    <g transform={`rotate(${angle} 110 84)`}>
      <path className={styles.stem} d="M110 84q42-30 92 2" />
      {Array.from({ length: 11 }, (_, i) => {
        const p = (i + 1) / 12;
        const x = 110 + 92 * p;
        const y = 84 - 58 * p * (1 - p) + 2 * p * p;
        return (
          <path
            key={i}
            className={styles.leaf}
            d={`M${x} ${y}q8 8 6 ${30 - p * 14}q-10-10-12-${24 - p * 12}Z`}
          />
        );
      })}
    </g>
  );
}

function Palm() {
  return (
    <svg className={styles.palm} viewBox="0 0 220 320">
      <path
        className={styles.trunk}
        d="M96 318C112 240 92 160 106 84h10c-6 78 18 154 6 234Z"
      />
      {Array.from({ length: 14 }, (_, i) => (
        <path
          key={i}
          className={styles.bark}
          d={`M${102 + Math.sin(i / 3) * 3} ${104 + i * 15}q8 5 16 0`}
        />
      ))}
      <g className={styles.crown}>
        {[-165, -125, -85, -45, -8, 28, 190].map((a) => (
          <Frond key={a} angle={a} />
        ))}
      </g>
      <circle className={styles.nut} cx="102" cy="92" r="9" />
      <circle className={styles.nut} cx="118" cy="94" r="9" />
    </svg>
  );
}

/* Candi bentar: the split temple gate, built tier by tier */
function Gate() {
  const half = (
    <>
      {[
        [30, 250, 110],
        [44, 214, 96],
        [58, 178, 82],
        [72, 142, 68],
        [86, 106, 54],
        [100, 70, 40],
      ].map(([x, y, w]) => (
        <g key={y}>
          <path className={styles.stone} d={`M${x} ${y}h${w}v36h-${w}Z`} />
          <path
            className={styles.ledge}
            d={`M${x - 8} ${y}q4-10 16-8h${w - 8}v8Z`}
          />
          <path
            className={styles.carve}
            d={`M${x + 10} ${y + 14}h${w - 20}M${x + 16} ${y + 24}h${w - 32}`}
          />
        </g>
      ))}
      <path className={styles.ledge} d="M112 62q8-18 28-54v54Z" />
    </>
  );
  return (
    <svg className={styles.gate} viewBox="0 0 340 290">
      <circle className={styles.sun} cx="170" cy="130" r="62" />
      <g>{half}</g>
      <g transform="translate(340 0) scale(-1 1)">{half}</g>
      <path
        className={styles.ledge}
        d="M14 286h132v-8H26ZM326 286H194v-8h120ZM148 286h44l-6-8h-32Z"
      />
    </svg>
  );
}

/* Brass oil lamp on a stand */
function Lamp() {
  return (
    <svg className={styles.lamp} viewBox="0 0 100 220">
      <circle className={styles.glow} cx="50" cy="52" r="48" />
      <path
        className={styles.flame}
        d="M50 16C30 42 34 72 50 74c16-2 20-32 0-58Z"
      />
      <path className={styles.core} d="M50 44c-9 12-8 26 0 28 8-2 9-16 0-28Z" />
      <path
        className={styles.brass}
        d="M12 78h76q-6 28-38 28T12 78ZM44 106h12l-3 34q16 12 0 24l5 36q24 2 28 18H14q4-16 28-18l5-36q-16-12 0-24Z"
      />
      <path
        className={styles.shine}
        d="M24 86q6 12 20 14M48 112v24M47 168l-3 28"
      />
    </svg>
  );
}

/* Faint line art behind the cards: gaze, spiral, gunungan and pendulum */
function LineArt() {
  return (
    <div className={styles.lineArt} aria-hidden="true">
      <svg viewBox="0 0 200 200">
        <g className={styles.turn}>
          {Array.from({ length: 16 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${i * 22.5} 100 100)`}
              d="M100 8q9 14 0 30-9-16 0-30Z"
            />
          ))}
        </g>
        <path d="M40 100q60-56 120 0-60 56-120 0Z" />
        <circle cx="100" cy="100" r="24" />
        <circle cx="100" cy="100" r="8" />
      </svg>
      <svg viewBox="0 0 200 200">
        <g className={styles.turn}>
          <path d="M100 100a6 6 0 0 1 12 0 12 12 0 0 1-24 0 18 18 0 0 1 36 0 24 24 0 0 1-48 0 30 30 0 0 1 60 0 36 36 0 0 1-72 0 42 42 0 0 1 84 0 48 48 0 0 1-96 0 54 54 0 0 1 108 0" />
        </g>
      </svg>
      <svg viewBox="0 0 200 200">
        <path d="M100 4c8 36 62 66 60 126-1 24-12 38-26 46H66c-14-8-25-22-26-46C38 70 92 40 100 4Z" />
        <path d="M100 176V44M100 74q-18-2-24-20M100 74q18-2 24-20M100 108q-30 0-40-26M100 108q30 0 40-26M100 142q-34 8-48-20M100 142q34 8 48-20M80 176v-24l20-14 20 14v24M50 194h100" />
      </svg>
      <svg viewBox="0 0 200 200">
        <g className={styles.swing}>
          <path d="M100 0v118M100 118l20 26-20 40-20-40Z" />
          <circle cx="100" cy="148" r="7" />
        </g>
        <path d="M44 168q56 36 112 0M26 180q74 34 148 0" />
      </svg>
    </div>
  );
}

function Scene() {
  return (
    <div className={styles.scene} aria-hidden="true">
      <svg
        className={styles.land}
        viewBox="0 0 1200 300"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="ty-peak" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className={styles.stopHigh} />
            <stop offset="1" className={styles.stopLow} />
          </linearGradient>
        </defs>
        <path
          fill="url(#ty-peak)"
          d="M0 210C90 190 170 110 250 62q14 12 30 0c70 60 150 130 260 148 90 6 180-70 300-168q20 14 40-2c90 80 190 150 320 170v90H0Z"
        />
        <path
          className={styles.ridge}
          d="M250 70l-26 70M270 72l40 84M850 48l-44 92M870 50l52 100"
        />
        <path
          className={styles.hill}
          d="M0 232q160-60 340-18t380-6q230-58 480 14v78H0Z"
        />
        <path className={styles.field} d="M0 262q220-34 460-6t740-18v62H0Z" />
        <path
          className={styles.terrace}
          d="M0 276q220-30 460-6t740-16M0 290q260-22 520-6t680-10"
        />
      </svg>
      <div className={styles.mist} />
      <div className={styles.figures}>
        <Palm />
        <Lamp />
        <Gate />
        <Lamp />
        <Palm />
      </div>
      <svg
        className={styles.water}
        viewBox="0 0 1200 60"
        preserveAspectRatio="none"
      >
        <path
          className={styles.pool}
          d="M0 12q150-18 300 0t300 0 300 0 300 0v48H0Z"
        />
        <path
          className={styles.glint}
          d="M80 30h120M360 42h180M660 26h90M880 44h210"
        />
      </svg>
    </div>
  );
}

/* Structured data for search and answer engines */
function JsonLd({ graph }: { graph: object[] }) {
  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  });
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }}
    />
  );
}

export function TypesIndexView() {
  const { lang, t } = useLanguage();
  const c = lang === "hi" ? COPY.hi : COPY.en;
  const [query, setQuery] = useState("");

  const term = query.trim().toLocaleLowerCase();
  const visible = t.types.items
    .map((item, index) => ({ ...item, Icon: ICONS[index % ICONS.length] }))
    .filter((item) =>
      `${item.title} ${item.subtitle} ${item.shortDescription}`
        .toLocaleLowerCase()
        .includes(term),
    );

  const graph = [
    {
      "@type": "CollectionPage",
      "@id": `${SITE}/types`,
      url: `${SITE}/types`,
      name: t.types.heading,
      description: t.types.indexLead,
      inLanguage: lang,
      mainEntity: {
        "@type": "ItemList",
        itemListElement: t.types.items.map((item, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: item.title,
          url: `${SITE}/types/${item.slug}`,
        })),
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: c.home, item: `${SITE}/` },
        {
          "@type": "ListItem",
          position: 2,
          name: t.types.heading,
          item: `${SITE}/types`,
        },
      ],
    },
  ];

  return (
    <div lang={lang} className={styles.page}>
      <JsonLd graph={graph} />
      <header className={styles.hero}>
        <div className="site-container">
          <nav aria-label="Breadcrumb" className={styles.crumbs}>
            <Link href="/">{c.home}</Link> /{" "}
            <span aria-current="page">{t.types.heading}</span>
          </nav>
          <p className={styles.eyebrow}>{t.types.indexEyebrow}</p>
          <h1>{t.types.heading}</h1>
          <p className={styles.lead}>{t.types.indexLead}</p>
          <p className={styles.note}>
            <Info aria-hidden="true" />
            {t.types.notePill}
          </p>
        </div>
      </header>

      <div className={styles.body}>
        <LineArt />
        <div className="site-container">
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

          <ul className={styles.cards}>
            {visible.map(
              ({ slug, title, subtitle, shortDescription, Icon }) => (
                <li key={slug}>
                  <Link href={`/types/${slug}`} className={styles.card}>
                    <span className={styles.badge}>
                      <Icon aria-hidden="true" />
                    </span>
                    <h2>{title}</h2>
                    <p className={styles.subtitle}>{subtitle}</p>
                    <p className={styles.text}>{shortDescription}</p>
                    <span className={styles.more}>
                      {t.types.learnMore}
                      <ArrowRight aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ),
            )}
          </ul>
          {visible.length === 0 && (
            <p role="status" className={styles.empty}>
              {c.empty}
            </p>
          )}
        </div>
      </div>

      <Scene />
    </div>
  );
}

export function TypeDetailView({ slug }: { slug: string }) {
  const { lang, t } = useLanguage();
  const items = t.types.items;
  const index = items.findIndex((x) => x.slug === slug);
  if (index < 0) notFound();

  const item = items[index];
  const Icon = ICONS[index % ICONS.length];
  const previous = items[(index - 1 + items.length) % items.length];
  const next = items[(index + 1) % items.length];
  const url = `${SITE}/types/${item.slug}`;
  const home = lang === "hi" ? "होम" : "Home";

  const graph = [
    {
      "@type": "Article",
      "@id": `${url}#article`,
      mainEntityOfPage: url,
      headline: item.title,
      description: item.subtitle,
      articleBody: `${item.overview} ${item.psychologicalLens} ${item.culturalNote} ${item.cautionNote}`,
      inLanguage: lang,
      publisher: { "@type": "Organization", name: "Rehas Gendam", url: SITE },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        [home, `${SITE}/`],
        [t.types.heading, `${SITE}/types`],
        [item.title, url],
      ].map(([name, link], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item: link,
      })),
    },
  ];

  return (
    <div lang={lang} className={styles.page}>
      <JsonLd graph={graph} />

      <header className={styles.hero}>
        <div className="site-container">
          <nav aria-label="Breadcrumb" className={styles.crumbs}>
            <Link href="/">{home}</Link> /{" "}
            <Link href="/types">{t.types.heading}</Link> /{" "}
            <span aria-current="page">{item.title}</span>
          </nav>
          <p className={styles.banner}>{t.types.detailBannerNote}</p>
          <h1>{item.title}</h1>
          <p className={styles.tagline}>{item.subtitle}</p>
        </div>
      </header>
      <div className={styles.medallion}>
        <Icon aria-hidden="true" />
      </div>

      <div className={styles.body}>
        <LineArt />
        <div className={`site-container ${styles.layout}`}>
          <article className={styles.main}>
            <section className={styles.panel}>
              <h2>{t.types.detailOverviewHeading}</h2>
              <p>{item.overview}</p>
              <h3>{t.types.detailElementsHeading}</h3>
              <ul className={styles.features}>
                {item.traditionalFeatures.map((feature) => (
                  <li key={feature}>
                    <Sparkle aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
            </section>

            <section className={`${styles.panel} ${styles.lens}`}>
              <h2>
                <Brain aria-hidden="true" />
                {t.types.detailPsychologyHeading}
              </h2>
              <p>{item.psychologicalLens}</p>
            </section>
          </article>

          <aside className={styles.side}>
            <p className={styles.remark}>
              <Info aria-hidden="true" />
              <span>{item.culturalNote}</span>
            </p>
            <p className={`${styles.remark} ${styles.caution}`}>
              <ShieldAlert aria-hidden="true" />
              <span>{item.cautionNote}</span>
            </p>

            <nav className={styles.others} aria-labelledby="other-types">
              <h2 id="other-types">{t.types.detailOthersHeading}</h2>
              {items.map((other, i) => {
                if (other.slug === item.slug) return null;
                const OtherIcon = ICONS[i % ICONS.length];
                return (
                  <Link key={other.slug} href={`/types/${other.slug}`}>
                    <OtherIcon aria-hidden="true" />
                    {other.title}
                  </Link>
                );
              })}
            </nav>
          </aside>

          {items.length > 1 && (
            <nav
              className={styles.pager}
              aria-label={t.types.detailOthersHeading}
            >
              <Link href={`/types/${previous.slug}`} rel="prev">
                <ArrowLeft aria-hidden="true" />
                {previous.title}
              </Link>
              <Link href={`/types/${next.slug}`} rel="next">
                {next.title}
                <ArrowRight aria-hidden="true" />
              </Link>
            </nav>
          )}
        </div>
      </div>

      <Scene />
    </div>
  );
}
