"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { PublishedBlog } from "@/lib/blog";
import { useLanguage } from "./LanguageProvider";
import {
  getGoogleDriveProxyUrl,
  normalizeGoogleDriveImageUrl,
} from "@/lib/image-url";
import styles from "./BlogSection.module.css";
import { BlogLikeButton } from "./BlogLikeButton";

const SITE_URL = "https://gendam.rehas.in/";
const SITE_NAME = "Rehas Gendam";
const PAGE_SIZE = 4;
const ALL = "All";

const PETAL = "M0 0C-13-10-12-30 0-40C12-30 13-10 0 0Z";
const GUNUNGAN =
  "M60 4C72 40 116 66 112 112C110 140 92 150 78 152H42C28 150 10 140 8 112C4 66 48 40 60 4ZM60 30V176M60 70Q38 68 30 92M60 70Q82 68 90 92M60 104Q34 100 24 126M60 104Q86 100 96 126M42 152V134L60 120L78 134V152M44 176H76";
const SPIRAL =
  "M100 100a6 6 0 0 1 12 0a12 12 0 0 1-24 0a18 18 0 0 1 36 0a24 24 0 0 1-48 0a30 30 0 0 1 60 0a36 36 0 0 1-72 0a42 42 0 0 1 84 0a48 48 0 0 1-96 0";
const SPOTS = [6, 17, 31, 46, 63, 79, 92];

const time = (a: PublishedBlog) =>
  a.publishedAt ? new Date(a.publishedAt).getTime() : 0;

const Flower = ({ angles }: { angles: number[] }) => (
  <>
    {angles.map((angle) => (
      <path key={angle} d={PETAL} transform={`rotate(${angle})`} />
    ))}
  </>
);

// Decorative line art: batik kawung, gunungan, trance spiral, pendulum and incense.
function Backdrop() {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <svg className={styles.kawung}>
        <defs>
          <pattern
            id="blog-kawung"
            width="80"
            height="80"
            patternUnits="userSpaceOnUse"
          >
            {[45, 135, 225, 315].map((angle) => (
              <ellipse
                key={angle}
                cx="40"
                cy="18"
                rx="11"
                ry="20"
                transform={`rotate(${angle} 40 40)`}
              />
            ))}
            <circle cx="40" cy="40" r="3" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#blog-kawung)" />
      </svg>

      {[styles.gunLeft, styles.gunRight].map((place) => (
        <svg
          key={place}
          className={`${styles.line} ${place}`}
          viewBox="0 0 120 180"
        >
          <path d={GUNUNGAN} pathLength="1" />
        </svg>
      ))}

      {[styles.spiralTop, styles.spiralLow].map((place) => (
        <svg
          key={place}
          className={`${styles.line} ${place}`}
          viewBox="0 0 200 200"
        >
          <g className={styles.spin}>
            <path d={SPIRAL} />
            <circle cx="100" cy="100" r="92" className={styles.dashed} />
          </g>
        </svg>
      ))}

      <svg
        className={`${styles.line} ${styles.pendulum}`}
        viewBox="0 0 160 260"
      >
        <g className={styles.swing}>
          <path d="M80 0V190" />
          <circle cx="80" cy="214" r="24" />
          <circle cx="80" cy="214" r="11" />
        </g>
      </svg>

      <svg className={`${styles.line} ${styles.incense}`} viewBox="0 0 100 220">
        <path d="M50 150V190M26 190H74Q70 214 50 214T26 190Z" />
        {[
          "M50 144C20 112 80 88 48 52S60 20 52 4",
          "M50 144C76 118 30 96 58 66S38 30 46 12",
        ].map((d) => (
          <path key={d} d={d} className={styles.smoke} />
        ))}
      </svg>
    </div>
  );
}

// Bottom celebration: candi bentar, gong ripples, lanterns, petals, lotus and water.
function Celebration({ burst }: { burst: number }) {
  return (
    <div className={styles.scene} aria-hidden="true">
      <svg className={styles.sky}>
        {SPOTS.map((x) => (
          <svg key={x} x={`${x}%`} y="100%" className={styles.open}>
            <g className={styles.lantern}>
              <path d="M-9-24H9L14-4L8 8H-8L-14-4Z" />
              <path d="M0-24V8M-4 8V18M4 8V18" />
            </g>
          </svg>
        ))}
        {SPOTS.map((x) => (
          <svg key={x} x={`${x + 4}%`} y="0" className={styles.open}>
            <g className={styles.fall}>
              <g transform="scale(.35)">
                <Flower angles={[0, 72, 144, 216, 288]} />
              </g>
            </g>
          </svg>
        ))}
        {burst > 0 && (
          <svg key={burst} x="50%" y="70%" className={styles.open}>
            {Array.from({ length: 12 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 30})`}>
                <path d={PETAL} className={styles.burst} />
              </g>
            ))}
          </svg>
        )}
      </svg>

      <svg className={styles.gate} viewBox="0 0 240 180">
        {[20, 40, 60].map((r) => (
          <circle key={r} cx="120" cy="100" r={r} className={styles.ripple} />
        ))}
        {[1, -1].map((flip) => (
          <path
            key={flip}
            transform={`translate(120 0) scale(${flip} 1)`}
            d="M14 180V30L24 10L34 30V60H50V92H68V122H86V150H102V180Z"
          />
        ))}
      </svg>

      <svg
        className={styles.water}
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
      >
        <path d="M0 30Q180 0 360 30T720 30T1080 30T1440 30V90H0Z" />
        <path d="M0 55Q180 30 360 55T720 55T1080 55T1440 55V90H0Z" />
      </svg>

      <svg className={styles.lotuses}>
        {[8, 24, 76, 92].map((x) => (
          <svg key={x} x={`${x}%`} y="70%" className={styles.open}>
            <g className={styles.float}>
              <Flower angles={[-60, 60, -30, 30, 0]} />
            </g>
          </svg>
        ))}
      </svg>
    </div>
  );
}

export function BlogSection({
  articles,
  standalone = false,
}: {
  articles: PublishedBlog[];
  standalone?: boolean;
}) {
  const { t, lang } = useLanguage();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [burst, setBurst] = useState(0);

  const hi = lang === "hi";
  const q = query.trim().toLowerCase();
  const sorted = [...articles].sort(
    (a, b) => Number(!!b.featured) - Number(!!a.featured) || time(b) - time(a),
  );
  const matches = sorted.filter(
    (a) =>
      (category === ALL || a.category === category) &&
      (!q ||
        [a.title, a.excerpt, a.category].some((s) =>
          s?.toLowerCase().includes(q),
        )),
  );
  // The /blog page keeps every link in the HTML for crawlers and hides the rest.
  const listed = standalone ? matches : matches.slice(0, PAGE_SIZE);
  const topics = [...new Set(articles.map((a) => a.category).filter(Boolean))];

  const faqs = [
    {
      q: hi
        ? `${SITE_NAME} पर क्या पढ़ सकते हैं?`
        : `What can I read on ${SITE_NAME}?`,
      a: t.blog.lead,
    },
    ...(topics.length
      ? [
          {
            q: hi
              ? "लेख किन विषयों पर हैं?"
              : "Which topics do the articles cover?",
            a: topics.join(", "),
          },
        ]
      : []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${SITE_URL}blog#blog`,
        url: `${SITE_URL}blog`,
        name: t.blog.heading,
        description: t.blog.lead,
        inLanguage: hi ? "hi" : "en",
        about: { "@type": "Thing", name: "Gendam" },
        publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        blogPost: (standalone ? sorted : sorted.slice(0, PAGE_SIZE)).map(
          (a) => ({
            "@type": "BlogPosting",
            headline: a.title,
            description: a.excerpt,
            url: `${SITE_URL}blog/${a.slug}`,
            ...(a.publishedAt && {
              datePublished: new Date(a.publishedAt).toISOString(),
            }),
            ...(a.featuredImage && {
              image: new URL(normalizeGoogleDriveImageUrl(a.featuredImage), SITE_URL).href,
            }),
            ...(a.authorName && {
              author: { "@type": "Person", name: a.authorName },
            }),
          }),
        ),
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  const filter = (next: string) => {
    setCategory(next);
    setLimit(PAGE_SIZE);
  };

  return (
    <section id="blog" className={styles.section} aria-label={t.blog.heading}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Backdrop />

      <div className={`site-container ${styles.inner}`}>
        {!standalone && (
          <header className={styles.header}>
            <h2>{t.blog.heading}</h2>
            <p>{t.blog.lead}</p>
          </header>
        )}

        <div className={styles.toolbar}>
          <div className={styles.filters}>
            {[ALL, ...topics].map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={item === category}
                onClick={() => filter(item)}
              >
                {item === ALL ? t.blog.allCategoryLabel : item}
              </button>
            ))}
          </div>
          <div className={styles.search}>
            <Search aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(PAGE_SIZE);
              }}
              placeholder={t.blog.searchPlaceholder}
              aria-label={t.blog.searchAria}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={hi ? "खोज साफ़ करें" : "Clear search"}
              >
                <X aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {listed.length ? (
          <div className={styles.grid}>
            {listed.map((a, i) => (
              <article key={a.slug} className={styles.card} hidden={i >= limit}>
                <div className={styles.media}>
                  {a.featuredImage ? (
                    <img
                      src={getGoogleDriveProxyUrl(a.featuredImage)}
                      alt={a.featuredImageAlt || a.title}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <BookOpen aria-hidden="true" />
                  )}
                </div>
                <div className={styles.body}>
                  <p className={styles.meta}>
                    <span className={styles.chip}>
                      {a.category || (hi ? "अन्य" : "Uncategorized")}
                    </span>
                    <span>
                      <Clock aria-hidden="true" />
                      {a.readingTime} {hi ? "मिनट" : "min read"}
                    </span>
                  </p>
                  <h3>
                    <Link href={`/blog/${a.slug}`}>{a.title}</Link>
                  </h3>
                  <p className={styles.excerpt}>{a.excerpt}</p>
                  <p className={styles.meta}>
                    {a.publishedAt && (
                      <time dateTime={new Date(a.publishedAt).toISOString()}>
                        <CalendarDays aria-hidden="true" />
                        {new Date(a.publishedAt).toLocaleDateString(
                          t.blog.dateLocale,
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            timeZone: "Asia/Kolkata",
                          },
                        )}
                      </time>
                    )}
                    {a.authorName && <span>{a.authorName}</span>}
                  </p>
                  <BlogLikeButton
                    slug={a.slug}
                    lang={a.lang}
                    initialLikes={a.likeCount}
                    compact
                  />
                  <span className={styles.read} aria-hidden="true">
                    {t.blog.readShort}
                    <ArrowRight />
                  </span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className={styles.empty} role="status">
            <BookOpen aria-hidden="true" />
            {q
              ? `${t.blog.emptyPrefix} “${query}”. ${t.blog.emptySuffix}`
              : hi
                ? "अभी कोई प्रकाशित लेख उपलब्ध नहीं है।"
                : "No published articles are available yet."}
          </p>
        )}

        <div className={styles.actions}>
          {standalone ? (
            listed.length > limit && (
              <button
                type="button"
                className={styles.primary}
                onClick={() => setLimit(limit + PAGE_SIZE)}
              >
                {hi ? "और लेख दिखाएँ" : "Show more articles"}
              </button>
            )
          ) : (
            <Link href="/blog" className={styles.primary}>
              {t.blog.allArticles}
              <ArrowRight aria-hidden="true" />
            </Link>
          )}
          <button
            type="button"
            className={styles.secondary}
            onClick={() => setBurst(burst + 1)}
          >
            <Sparkles aria-hidden="true" />
            {hi ? "फूल बरसाएँ" : "Shower petals"}
          </button>
        </div>

        <dl className={styles.faq}>
          {faqs.map((f) => (
            <div key={f.q}>
              <dt>{f.q}</dt>
              <dd>{f.a}</dd>
            </div>
          ))}
        </dl>
      </div>

      <Celebration burst={burst} />
    </section>
  );
}
