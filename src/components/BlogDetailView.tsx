"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Flower2,
  Share2,
  UserRound,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import {
  getGoogleDriveProxyUrl,
  normalizeGoogleDriveImageUrl,
} from "@/lib/image-url";
import type { PublishedBlog } from "@/lib/blog";
import styles from "./BlogDetailView.module.css";
import { BlogLikeButton } from "./BlogLikeButton";

const SITE_URL = "https://gendam.rehas.in";
const SITE_NAME = "Rehas Gendam";

const COPY = {
  en: {
    home: "Home",
    blog: "Blog",
    crumbs: "Breadcrumb",
    summary: "In short",
    by: "By",
    read: "min read",
    updated: "Updated",
    share: "Share",
    copied: "Link copied",
    offer: "Shower marigold petals",
    progress: "Reading progress",
  },
  hi: {
    home: "होम",
    blog: "ब्लॉग",
    crumbs: "पृष्ठ पथ",
    summary: "संक्षेप में",
    by: "लेखक:",
    read: "मिनट का पाठ",
    updated: "अद्यतन",
    share: "साझा करें",
    copied: "लिंक कॉपी हुआ",
    offer: "गेंदे की पंखुड़ियाँ बरसाएँ",
    progress: "पढ़ने की प्रगति",
  },
};

const range = (count: number) => Array.from({ length: count }, (_, i) => i);

/* Scalloped outline that gives each ring its ruffled marigold edge */
const ruffle = (radius: number, lobes: number) => {
  const point = (step: number, r: number) => {
    const angle = (step / lobes) * Math.PI * 2;
    return `${(Math.cos(angle) * r).toFixed(2)} ${(Math.sin(angle) * r).toFixed(2)}`;
  };
  const curves = range(lobes).map(
    (i) => `Q${point(i + 0.5, radius * 1.3)} ${point(i + 1, radius)}`,
  );
  return `M${point(0, radius)}${curves.join("")}Z`;
};

const RINGS = [ruffle(20, 16), ruffle(15, 13), ruffle(10, 10), ruffle(5, 7)];
const PETAL = "M10 1C16 4 19 11 14 18Q12 15 10 18Q8 15 6 18C1 11 4 4 10 1Z";
const LEAF = "M0 0C8 8 9 22 0 36C-9 22-8 8 0 0ZM0 3V32";

function Bloom({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {RINGS.map((d, i) => (
        <path
          key={d}
          d={d}
          className={i % 2 ? styles.petalLight : styles.petalDeep}
        />
      ))}
    </g>
  );
}

function Petals({ count, className }: { count: number; className: string }) {
  return (
    <div className={className} aria-hidden="true">
      {range(count).map((i) => (
        <svg key={i} viewBox="0 0 20 20" className={styles.petal}>
          <path d={PETAL} />
        </svg>
      ))}
    </div>
  );
}

function Toran() {
  return (
    <div className={styles.toran} aria-hidden="true">
      {range(13).map((i) => {
        const blooms = i % 2 ? 2 : 3;
        const end = blooms * 36 + 6;
        return (
          <svg key={i} viewBox={`0 0 50 ${end + 40}`} className={styles.strand}>
            <path d={`M25 0V${end}`} className={styles.stem} />
            {range(blooms).map((n) => (
              <Bloom key={n} x={25} y={22 + n * 36} scale={0.85} />
            ))}
            <path
              d={LEAF}
              transform={`translate(25 ${end})`}
              className={styles.leaf}
            />
          </svg>
        );
      })}
    </div>
  );
}

function Garden() {
  return (
    <div className={styles.garden} aria-hidden="true">
      <Petals count={10} className={styles.rising} />
      {range(11).map((i) => {
        const top = [42, 70, 30, 58][i % 4];
        return (
          <svg key={i} viewBox="0 0 80 150" className={styles.plant}>
            <path d={`M40 150Q30 110 40 ${top}`} className={styles.stem} />
            <path
              d={LEAF}
              transform="translate(36 128) rotate(125)"
              className={styles.leaf}
            />
            <path
              d={LEAF}
              transform="translate(36 108) rotate(-125)"
              className={styles.leaf}
            />
            <Bloom x={40} y={top} scale={i % 3 ? 1 : 1.25} />
          </svg>
        );
      })}
    </div>
  );
}

export function BlogDetailView({
  article,
  related,
}: {
  article: PublishedBlog;
  related: PublishedBlog[];
}) {
  const { t } = useLanguage();
  const lang = article.lang === "hi" ? "hi" : "en";
  const copy = COPY[lang];
  const articleRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [shower, setShower] = useState(0);

  useEffect(() => {
    const update = () => {
      const node = articleRef.current;
      if (!node) return;
      const { top, height } = node.getBoundingClientRect();
      const distance = Math.max(height - window.innerHeight, 1);
      setProgress(Math.min(100, Math.max(0, (-top / distance) * 100)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const url = article.canonicalUrl || `${SITE_URL}/blog/${article.slug}`;
  const image = getGoogleDriveProxyUrl(article.featuredImage);
  const summary = article.seoDescription || article.excerpt;
  const formatDate = (value: string | Date) =>
    new Date(value).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });

  /* Wide tables scroll inside their own box on small screens */
  const bodyHtml = (article.bodyHtml || "")
    .replace(/<table\b/gi, `<div class="${styles.tableWrap}"><table`)
    .replace(/<\/table>/gi, "</table></div>");

  const publisher = { "@type": "Organization", name: SITE_NAME, url: SITE_URL };
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: article.title,
        description: summary || undefined,
        image:
          normalizeGoogleDriveImageUrl(
            article.ogImage || article.featuredImage,
          ) || undefined,
        datePublished: article.publishedAt || undefined,
        dateModified: article.updatedAt || undefined,
        author: article.authorName
          ? { "@type": "Person", name: article.authorName }
          : publisher,
        publisher,
        mainEntityOfPage: url,
        inLanguage: lang,
        articleSection: article.category || undefined,
        keywords: article.tags.join(", ") || undefined,
        about: {
          "@type": "Thing",
          name: "Marigold (Gendam)",
          sameAs: "https://en.wikipedia.org/wiki/Tagetes",
        },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["#article-title", "#article-summary"],
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: copy.home, item: SITE_URL },
          { name: copy.blog, item: `${SITE_URL}/blog` },
          { name: article.title, item: url },
        ].map((crumb, i) => ({
          "@type": "ListItem",
          position: i + 1,
          ...crumb,
        })),
      },
    ],
  };

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: article.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      /* Share sheet dismissed or clipboard blocked */
    }
  };

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <progress
        className={styles.progress}
        max={100}
        value={progress}
        aria-label={copy.progress}
      />

      <div className={styles.backdrop} aria-hidden="true">
        {range(2).map((i) => (
          <svg key={i} viewBox="-30 -30 60 60" className={styles.lineBloom}>
            {RINGS.map((d) => (
              <path key={d} d={d} />
            ))}
          </svg>
        ))}
      </div>
      <Petals count={12} className={styles.falling} />
      <Toran />

      <div className={styles.wrap}>
        <nav className={styles.crumbs} aria-label={copy.crumbs}>
          <Link href="/blog" className={styles.button}>
            <ArrowLeft size={16} aria-hidden="true" />
            {t.blog.backToAll}
          </Link>
          <ol>
            <li>
              <Link href="/">{copy.home}</Link>
            </li>
            <li>
              <ChevronRight size={14} aria-hidden="true" />
              <Link href="/blog">{copy.blog}</Link>
            </li>
          </ol>
        </nav>

        <article ref={articleRef} className={styles.article} lang={lang}>
          <header className={styles.header}>
            {article.category && (
              <span className={styles.chip}>{article.category}</span>
            )}
            <h1 id="article-title">{article.title}</h1>
            <div className={styles.meta}>
              {article.authorName && (
                <span>
                  <UserRound size={15} aria-hidden="true" />
                  {copy.by} {article.authorName}
                </span>
              )}
              {article.publishedAt && (
                <span>
                  <CalendarDays size={15} aria-hidden="true" />
                  <time dateTime={new Date(article.publishedAt).toISOString()}>
                    {formatDate(article.publishedAt)}
                  </time>
                </span>
              )}
              {article.updatedAt && (
                <span>
                  {copy.updated}
                  <time dateTime={new Date(article.updatedAt).toISOString()}>
                    {formatDate(article.updatedAt)}
                  </time>
                </span>
              )}
              <span>
                <Clock size={15} aria-hidden="true" />
                {article.readingTime} {copy.read}
              </span>
              <button type="button" className={styles.button} onClick={share}>
                {copied ? (
                  <Check size={16} aria-hidden="true" />
                ) : (
                  <Share2 size={16} aria-hidden="true" />
                )}
                <span aria-live="polite">
                  {copied ? copy.copied : copy.share}
                </span>
              </button>
              <BlogLikeButton
                slug={article.slug}
                lang={article.lang}
                initialLikes={article.likeCount}
              />
            </div>
          </header>

          {image && (
            <img
              src={image}
              alt={article.featuredImageAlt || article.title}
              className={styles.featured}
            />
          )}

          {summary && (
            <section className={styles.summary}>
              <h2>
                <Flower2 size={18} aria-hidden="true" />
                {copy.summary}
              </h2>
              <p id="article-summary">{summary}</p>
            </section>
          )}

          <div
            className={styles.body}
            dangerouslySetInnerHTML={{ __html: bodyHtml }}
          />

          {article.tags.length > 0 && (
            <ul className={styles.tags}>
              {article.tags.map((tag) => (
                <li key={tag} className={styles.chip}>
                  {tag}
                </li>
              ))}
            </ul>
          )}

          <div className={styles.offer}>
            <button
              type="button"
              className={styles.button}
              onClick={() => setShower((n) => n + 1)}
            >
              <Flower2 size={18} aria-hidden="true" />
              {copy.offer}
            </button>
            {shower > 0 && (
              <Petals key={shower} count={14} className={styles.burst} />
            )}
          </div>
        </article>

        {related.length > 0 && (
          <aside className={styles.related}>
            <h2>{t.blog.continueReading}</h2>
            <div className={styles.grid}>
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/blog/${item.slug}`}
                  className={styles.card}
                >
                  {item.category && (
                    <span className={styles.chip}>{item.category}</span>
                  )}
                  <h3>{item.title}</h3>
                  <p>{item.excerpt}</p>
                  <span className={styles.more}>
                    {t.blog.readArticle}
                    <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </aside>
        )}
      </div>
      <Garden />
    </div>
  );
}
