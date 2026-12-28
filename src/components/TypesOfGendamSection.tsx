"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Flame,
  Info,
  Magnet,
  Radio,
  ScrollText,
  X,
  type LucideIcon,
} from "lucide-react";
import type { GendamTypeDetail } from "@/lib/gendam-data";
import { useLanguage } from "./LanguageProvider";
import { SectionHeading } from "./SectionHeading";
import styles from "./TypesOfGendamSection.module.css";

const ICONS: Record<GendamTypeDetail["iconKey"], LucideIcon> = {
  ritual: ScrollText,
  psychology: Brain,
  energy: Flame,
  attraction: Magnet,
  distance: Radio,
};

const ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const EYE = "M10 60Q100 -15 190 60Q100 135 10 60Z";
const SPIRAL =
  "M60 60a5 5 0 0 1 10 0a10 10 0 0 1-20 0a15 15 0 0 1 30 0a20 20 0 0 1-40 0a25 25 0 0 1 50 0a30 30 0 0 1-60 0";

/* Gaze: the focused eye */
function Eye() {
  return (
    <g>
      {ANGLES.map((a) => (
        <path
          key={a}
          className={styles.gold}
          d="M100 -8v-14"
          transform={`rotate(${a} 100 60)`}
        />
      ))}
      <path className={styles.paper} d={EYE} />
      <circle className={styles.solidPlum} cx="100" cy="60" r="30" />
      <circle className={styles.gold} cx="100" cy="60" r="20" />
      <circle className={styles.solidGold} cx="109" cy="51" r="6" />
      <path className={styles.ink} d={EYE} />
    </g>
  );
}

/* Dupa: incense burner with rising smoke */
function Incense() {
  return (
    <g>
      <path
        className={styles.smoke}
        d="M80 100C50 75 110 60 80 30S95 8 88 0M55 108C35 85 70 75 52 48M108 108C130 85 92 70 115 42"
      />
      <path
        className={styles.ink}
        d="M80 140V100M62 140L55 108M98 140L108 108"
      />
      <path
        className={styles.solidPlum}
        d="M28 140H132Q126 180 80 182Q34 180 28 140ZM64 181L52 204H108L96 181Z"
      />
      <path className={styles.gold} d="M36 150Q80 166 124 150" />
    </g>
  );
}

/* Kembang setaman: offering flowers */
function Flower() {
  return (
    <g>
      {ANGLES.map((a) => (
        <path
          key={a}
          className={styles.petal}
          d="M60 60C42 40 46 14 60 4C74 14 78 40 60 60Z"
          transform={`rotate(${a} 60 60)`}
        />
      ))}
      <circle className={styles.solidGold} cx="60" cy="60" r="13" />
    </g>
  );
}

/* Crescent moon and stars: night rituals */
function Moon() {
  return (
    <g>
      <path
        className={styles.solidGold}
        d="M88 12A52 52 0 1 0 88 108A42 42 0 1 1 88 12Z"
      />
      <path
        className={styles.ink}
        d="M104 36v16M96 44h16M122 74v12M116 80h12M126 16v10M121 21h10"
      />
    </g>
  );
}

const Lamp = () => (
  <g>
    <path
      className={styles.flame}
      d="M60 8C36 44 40 68 60 70C80 68 84 44 60 8Z"
    />
    <path
      className={styles.solidPlum}
      d="M10 74Q60 64 110 74Q100 104 60 106Q20 104 10 74ZM52 105L40 124H80L68 105Z"
    />
    <path className={styles.gold} d="M20 82Q60 96 100 82" />
  </g>
);

function TypeMotif({
  type,
  className,
}: {
  type: GendamTypeDetail["iconKey"];
  className: string;
}) {
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true">
      {type === "ritual" && (
        <g transform="translate(16 4) scale(0.55)">
          <Incense />
        </g>
      )}
      {type === "psychology" && <path className={styles.ink} d={SPIRAL} />}
      {type === "energy" && (
        <>
          {[28, 42, 56].map((r) => (
            <circle key={r} className={styles.dashed} cx="60" cy="60" r={r} />
          ))}
          <path
            className={styles.flame}
            d="M60 30C42 56 44 82 60 84C76 82 78 56 60 30Z"
          />
        </>
      )}
      {type === "attraction" && <Flower />}
      {type === "distance" && (
        <>
          <g transform="translate(0 20) scale(0.6)">
            <Moon />
          </g>
          <path
            className={styles.ink}
            d="M74 70q14 14 0 28M86 60q24 24 0 48M98 50q34 34 0 68"
          />
        </>
      )}
    </svg>
  );
}

function GendamBackdrop() {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <svg
        className={`${styles.art} ${styles.eyeLeft}`}
        viewBox="-10 -30 220 180"
      >
        <Eye />
      </svg>
      <svg className={`${styles.art} ${styles.moon}`} viewBox="0 0 140 120">
        <Moon />
      </svg>
      <svg
        className={`${styles.art} ${styles.incenseLeft}`}
        viewBox="0 0 160 210"
      >
        <Incense />
      </svg>
      <svg
        className={`${styles.art} ${styles.incenseRight}`}
        viewBox="0 0 160 210"
      >
        <Incense />
      </svg>
      <svg className={`${styles.art} ${styles.spiral}`} viewBox="0 0 120 120">
        <path className={styles.ink} d={SPIRAL} />
      </svg>
      <svg
        className={`${styles.art} ${styles.eyeRight}`}
        viewBox="-10 -30 220 180"
      >
        <Eye />
      </svg>
      <svg
        className={`${styles.art} ${styles.flowerLeft}`}
        viewBox="0 0 120 120"
      >
        <Flower />
      </svg>
      <svg
        className={`${styles.art} ${styles.flowerRight}`}
        viewBox="0 0 120 120"
      >
        <Flower />
      </svg>
      <svg className={`${styles.art} ${styles.lampLeft}`} viewBox="0 0 120 128">
        <Lamp />
      </svg>
      <svg
        className={`${styles.art} ${styles.lampRight}`}
        viewBox="0 0 120 128"
      >
        <Lamp />
      </svg>
    </div>
  );
}

export function TypesOfGendamSection() {
  const { t } = useLanguage();
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const selected = t.types.items.find((item) => item.slug === selectedSlug);
  const SelectedIcon = selected ? ICONS[selected.iconKey] : null;

  // showModal gives focus trapping and Escape to close
  useEffect(() => {
    const dialog = dialogRef.current;
    if (selectedSlug && dialog && !dialog.open) dialog.showModal();
  }, [selectedSlug]);

  const close = () => dialogRef.current?.close();

  return (
    <section id="types" className={styles.section}>
      <GendamBackdrop />
      <div className="site-container">
        <SectionHeading
          eyebrow={t.types.eyebrow}
          title={t.types.heading}
          description={t.types.lead}
          className={styles.heading}
        >
          <p className={styles.pill}>
            <Info aria-hidden="true" />
            {t.types.notePill}
          </p>
        </SectionHeading>

        {/* Lontar: palm-leaf manuscripts threaded on a cord */}
        <ul className={styles.stack}>
          {t.types.items.map((type) => {
            const Icon = ICONS[type.iconKey];
            return (
              <li key={type.slug}>
                <article
                  className={styles.leaf}
                  onClick={() => setSelectedSlug(type.slug)}
                >
                  <TypeMotif type={type.iconKey} className={styles.motif} />
                  <span className={styles.seal}>
                    <Icon aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className={styles.title}>{type.title}</h3>
                    <p className={styles.subtitle}>{type.subtitle}</p>
                  </div>
                  <p className={styles.text}>{type.shortDescription}</p>
                  <div className={styles.action}>
                    <span className={styles.tag}>{t.types.cardTag}</span>
                    {/* The click bubbles up to the leaf, which opens it */}
                    <button type="button" className={styles.more}>
                      {t.types.learnMore}
                      <ArrowRight aria-hidden="true" />
                    </button>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>

        <div className={styles.footer}>
          <Link href="/types" className={styles.outline}>
            {t.types.compareAll}
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="gendam-type-modal-title"
        onClose={() => setSelectedSlug(null)}
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        {selected && SelectedIcon && (
          <div className={styles.book}>
            <header className={styles.cover}>
              <span className={styles.seal}>
                <SelectedIcon aria-hidden="true" />
              </span>
              <div>
                <p className={styles.badge}>{t.types.modalBadge}</p>
                <h3 id="gendam-type-modal-title" className={styles.coverTitle}>
                  {selected.title}
                </h3>
              </div>
              <TypeMotif
                type={selected.iconKey}
                className={styles.coverMotif}
              />
              <button
                type="button"
                className={styles.close}
                onClick={close}
                aria-label={t.types.closeAria}
              >
                <X aria-hidden="true" />
              </button>
            </header>

            <div className={styles.body}>
              <p className={styles.text}>{selected.overview}</p>
              <div className={styles.traditional}>
                <h4>{t.types.modalTraditionalHeading}</h4>
                <ul>
                  {selected.traditionalFeatures.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
              <div className={styles.lens}>
                <h4>{t.types.modalPsychologyHeading}</h4>
                <p>{selected.psychologicalLens}</p>
              </div>
              <p className={styles.caution}>
                <strong>{t.types.modalNoteLabel}</strong> {selected.cautionNote}
              </p>
              <div className={styles.buttons}>
                <Link href={`/types/${selected.slug}`} className={styles.solid}>
                  {t.types.modalReadFull}
                  <ArrowRight aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  className={styles.outline}
                  onClick={close}
                >
                  {t.types.modalClose}
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
