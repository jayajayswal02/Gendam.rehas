"use client";

import { useId, useState, type PointerEvent } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Brain, Crown, Magnet, Sun } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import styles from "./HeroSection.module.css";

const SITE_NAME = "Rehas Gendam";
const SITE_URL = "https://gendam.rehas.in/";

// Move this copy into your translations.
const QUALITIES = [
  {
    id: "wibawa",
    name: "Wibawa",
    Icon: Crown,
    text: "Inner authority that is trusted without many words.",
  },
  {
    id: "pancaran",
    name: "Pancaran",
    Icon: Sun,
    text: "Radiance that comes from inner stillness.",
  },
  {
    id: "daya",
    name: "Daya Tarik",
    Icon: Magnet,
    text: "A natural pull that draws people to listen.",
  },
];

const steps = (count: number) =>
  Array.from({ length: count }, (_, i) => (360 / count) * i);

const FLOWERS = [14, 31, 47, 66, 84];
const FIREFLIES = [
  [9, 38],
  [16, 70],
  [34, 12],
  [48, 84],
  [57, 18],
  [72, 8],
  [84, 56],
  [91, 30],
];
// [x, y, scale] of the mega mendung clouds
const CLOUDS = [
  [170, 110, 1],
  [640, 60, 0.7],
  [1270, 130, 1.15],
  [760, 700, 0.9],
];
// [top, width] of each gate tier, from the peak down to the base
const TIERS = [
  [110, 28],
  [160, 44],
  [215, 62],
  [280, 80],
  [355, 98],
  [440, 118],
  [530, 138],
];

const PETAL = "M0 0C-9 -6 -9 -20 0 -24C9 -20 7 -7 0 0Z";
const GUNUNGAN =
  "M200 40C210 88 254 108 278 152C308 208 298 276 256 326H144C102 276 92 208 122 152C146 108 190 88 200 40Z";

// Frangipani, a flower known for its fragrance (gandha).
function Flower() {
  return (
    <>
      {steps(5).map((angle) => (
        <path
          key={angle}
          d={PETAL}
          className={styles.petal}
          transform={`rotate(${angle})`}
        />
      ))}
      <circle r="4" className={styles.gold} />
    </>
  );
}

// Batik, clouds, mandalas and hills that fill the backdrop.
function Backdrop() {
  const kawung = useId();

  return (
    <svg
      className={styles.backdrop}
      viewBox="0 0 1440 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern
          id={kawung}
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
      <rect width="1440" height="800" fill={`url(#${kawung})`} />

      {[
        [330, 380],
        [1110, 370],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <g className={styles.spin}>
            {[150, 230, 310].map((r) => (
              <circle key={r} r={r} strokeDasharray="2 10" />
            ))}
            {steps(16).map((angle) => (
              <path
                key={angle}
                d="M0 -230C34 -262 26 -296 0 -310C-26 -296 -34 -262 0 -230Z"
                transform={`rotate(${angle})`}
              />
            ))}
          </g>
        </g>
      ))}

      {CLOUDS.map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <g className={styles.drift}>
            {[1, 0.74, 0.48].map((k) => (
              <path
                key={k}
                transform={`scale(${k})`}
                d="M-120 30C-150 30 -150 -14 -112 -12C-112 -50 -60 -60 -44 -32C-30 -80 50 -80 56 -30C82 -58 132 -40 118 -8C156 -12 158 30 122 30Z"
              />
            ))}
          </g>
        </g>
      ))}

      {[0, 26, 52].map((dy) => (
        <path
          key={dy}
          className={styles.ridge}
          pathLength="1"
          transform={`translate(0 ${dy})`}
          d="M0 700C120 690 180 610 290 640S470 730 600 690S800 590 930 650S1130 730 1240 660S1390 640 1440 670"
        />
      ))}
    </svg>
  );
}

// One half of a candi bentar, the split temple gate. CSS mirrors the right half.
function Gate({ className }: { className: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 200 640"
      preserveAspectRatio="xMinYMax meet"
      aria-hidden="true"
      focusable="false"
    >
      <path
        className={styles.draw}
        pathLength="1"
        d="M140 40C128 66 140 80 134 96L112 110H140"
      />
      {TIERS.map(([y, w], i) => {
        const next = TIERS[i + 1]?.[0] ?? 610;
        const x = 140 - w;
        return (
          <g key={y}>
            <path
              className={styles.stone}
              d={`M140 ${y}H${x}V${y + 14}H${x + 12}V${next}H140Z`}
            />
            <path
              className={styles.draw}
              pathLength="1"
              d={`M${x} ${y}C${x - 22} ${y - 2} ${x - 20} ${y - 30} ${x - 2} ${
                y - 26
              }C${x + 10} ${y - 22} ${x + 2} ${y - 9} ${x - 5} ${y - 15}`}
            />
            <path
              className={styles.draw}
              pathLength="1"
              d={`M140 ${y + 7}H${x + 6}M132 ${y + 24}H${x + 22}V${
                next - 10
              }H132Z`}
            />
            <path
              className={styles.gem}
              d={`M${140 - w / 2} ${y + 28}l8 10l-8 10l-8 -10Z`}
            />
          </g>
        );
      })}
      <path className={styles.stone} d="M0 610H152V640H0Z" />

      {/* Hanging oil lamp */}
      <g className={styles.lantern}>
        <path className={styles.draw} d="M174 0V190" />
        <path
          className={styles.gold}
          d="M158 204L174 190L190 204ZM160 238H188L174 256Z"
        />
        <path
          className={styles.draw}
          d="M162 204V238M186 204V238M174 256V276"
        />
        <circle className={styles.halo} cx="174" cy="221" r="16" />
        <path
          className={styles.flame}
          d="M174 208C184 220 184 232 174 235C164 232 164 220 174 208Z"
        />
      </g>

      {/* Incense smoke */}
      {[
        "M170 560C140 520 195 490 165 450S150 390 180 350",
        "M170 560C196 525 148 500 178 455S188 400 162 370",
      ].map((d) => (
        <path key={d} d={d} className={styles.smoke} />
      ))}
      <path
        className={styles.draw}
        d="M170 562V600M154 610L162 598H178L186 610"
      />
    </svg>
  );
}

// Gunungan with tree of life, gateway and lamp; layers follow the quality.
function Emblem({ label }: { label: string }) {
  return (
    <svg
      className={styles.art}
      viewBox="0 0 400 400"
      role="img"
      aria-label={label}
    >
      <circle cx="200" cy="200" r="180" className={styles.orbit} />
      <g className={styles.spin}>
        {steps(24).map((angle) => (
          <path
            key={angle}
            className={styles.lotus}
            d="M200 36C214 48 212 64 200 72C188 64 186 48 200 36Z"
            transform={`rotate(${angle} 200 200)`}
          />
        ))}
      </g>
      <circle cx="200" cy="200" r="126" className={styles.disc} />

      <g className={styles.radiance}>
        {steps(36).map((angle, i) => (
          <path
            key={angle}
            d={i % 2 ? "M200 48V68" : "M200 28V72"}
            transform={`rotate(${angle} 200 200)`}
          />
        ))}
      </g>
      <g className={styles.pull}>
        {[110, 145, 180].map((r) => (
          <circle key={r} cx="200" cy="200" r={r} />
        ))}
      </g>

      <path className={styles.mountain} d={GUNUNGAN} />
      <path
        className={styles.rim}
        d={GUNUNGAN}
        transform="translate(16 17) scale(.92)"
      />

      {/* Kalpataru, the tree of life */}
      <g className={styles.carving}>
        <path
          pathLength="1"
          d="M200 262V88M200 232C170 232 146 214 144 190C142 170 166 166 168 184C169 195 157 196 156 189M200 232C230 232 254 214 256 190C258 170 234 166 232 184C231 195 243 196 244 189M200 178C178 176 158 160 160 142C162 126 182 128 180 142C179 150 171 149 172 144M200 178C222 176 242 160 240 142C238 126 218 128 220 142C221 150 229 149 228 144M200 130C186 128 176 116 182 108M200 130C214 128 224 116 218 108"
        />
        {/* Wings */}
        <path
          pathLength="1"
          d="M168 300C144 298 122 280 116 248C132 264 148 268 168 268M168 288C148 284 134 272 130 256M168 278C156 276 148 270 144 264M232 300C256 298 278 280 284 248C268 264 252 268 232 268M232 288C252 284 266 272 270 256M232 278C244 276 252 270 256 264"
        />
      </g>

      {/* Gapura, the gateway */}
      <path className={styles.gold} d="M158 272L200 246L242 272Z" />
      <path className={styles.door} d="M168 272H232V326H168Z" />
      <path
        className={styles.rim}
        d="M200 272V326M176 280H193V318H176ZM207 280H224V318H207Z"
      />

      <circle cx="200" cy="192" r="46" className={styles.halo} />
      <path
        className={styles.flame}
        d="M200 150C222 178 226 208 200 224C174 208 178 178 200 150Z"
      />
      <path
        className={styles.core}
        d="M200 182C211 196 211 210 200 217C189 210 189 196 200 182Z"
      />
      <path
        className={styles.gold}
        d="M164 226H236C230 244 216 250 200 250S170 244 164 226Z"
      />
      <path className={styles.plinth} d="M132 326H268L282 346H118Z" />

      <path
        className={styles.crown}
        d="M172 36L178 10L190 24L200 4L210 24L222 10L228 36Z"
      />
    </svg>
  );
}

// Writes pointer position to CSS variables, so nothing re-renders.
function trackPointer(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const node = event.currentTarget;
  const box = node.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  node.style.setProperty("--px", `${x * 100}%`);
  node.style.setProperty("--py", `${y * 100}%`);
  node.style.setProperty("--mx", `${x * 2 - 1}`);
  node.style.setProperty("--my", `${y * 2 - 1}`);
}

export function HeroSection() {
  const { t } = useLanguage();
  const { hero } = t;
  const [active, setActive] = useState(QUALITIES[0].id);

  const stats = [
    { value: hero.stat1Value, label: hero.stat1Label },
    { value: hero.stat2Value, label: hero.stat2Label },
    { value: hero.stat3Value, label: hero.stat3Label },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}#webpage`,
    url: SITE_URL,
    name: [hero.headingStart, hero.headingHighlight].filter(Boolean).join(" "),
    description: hero.tagline,
    isPartOf: {
      "@type": "WebSite",
      "@id": `${SITE_URL}#website`,
      name: SITE_NAME,
      url: SITE_URL,
    },
    about: {
      "@type": "DefinedTerm",
      name: "Gendam",
      description: hero.interpretationText,
    },
  };

  return (
    <section
      id="home"
      className={styles.hero}
      aria-labelledby="hero-title"
      onPointerMove={trackPointer}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <Backdrop />
      <svg className={styles.sky} aria-hidden="true" focusable="false">
        {FIREFLIES.map(([x, y]) => (
          <circle
            key={x}
            cx={`${x}%`}
            cy={`${y}%`}
            r="3"
            className={styles.firefly}
          />
        ))}
        {FLOWERS.map((x) => (
          <svg key={x} x={`${x}%`} y="-30" className={styles.open}>
            <g className={styles.falling}>
              <Flower />
            </g>
          </svg>
        ))}
      </svg>
      <Gate className={`${styles.gate} ${styles.left}`} />
      <Gate className={`${styles.gate} ${styles.right}`} />

      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.badge}>
            <BookOpen aria-hidden="true" />
            {hero.badge}
          </p>
          <h1 id="hero-title" className={styles.title}>
            {hero.headingStart} <span>{hero.headingHighlight}</span>
          </h1>
          <svg
            className={styles.flourish}
            viewBox="0 0 240 24"
            aria-hidden="true"
            focusable="false"
          >
            <path
              pathLength="1"
              d="M4 14C40 2 70 22 108 12C118 9 114 1 108 5M236 14C200 2 170 22 132 12C122 9 126 1 132 5"
            />
            <path className={styles.gem} d="M120 6l7 7l-7 7l-7 -7Z" />
          </svg>
          <p className={styles.lead}>{hero.tagline}</p>
          <p className={styles.meaning}>{hero.interpretationText}</p>

          <div className={styles.actions}>
            <Link href="/#what-is-gendam" className={styles.primary}>
              {hero.primaryCta}
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link href="/#science" className={styles.secondary}>
              <Brain aria-hidden="true" />
              {hero.secondaryCta}
            </Link>
          </div>

          {/* Lontar: the palm-leaf manuscript */}
          <dl className={styles.lontar}>
            {stats.map(({ value, label }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className={styles.note}>{hero.interpretationNote}</p>
        </div>

        <figure className={styles.visual} data-active={active}>
          <div className={styles.stage}>
            <Emblem label={hero.artAlt} />
            {QUALITIES.map(({ id, name, Icon }) => (
              <button
                key={id}
                type="button"
                className={styles[id]}
                aria-pressed={id === active}
                onClick={() => setActive(id)}
              >
                <Icon aria-hidden="true" />
                {name}
              </button>
            ))}
          </div>
          <div className={styles.meaningCard} aria-live="polite">
            {QUALITIES.map(({ id, text }) => (
              <p key={id} hidden={id !== active}>
                {text}
              </p>
            ))}
          </div>
          <figcaption>{hero.artCaption}</figcaption>
        </figure>
      </div>
    </section>
  );
}
