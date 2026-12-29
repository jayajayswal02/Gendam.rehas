"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Quote,
  Star,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { SectionHeading } from "./SectionHeading";
import styles from "./TestimonialsSection.module.css";

const DELAY = 5500;
const RATING = 5;

// Each item: [name, role, initials, quote]
const CONTENT = {
  en: {
    eyebrow: "Voices & Perspectives",
    heading: "What Readers & Researchers Say",
    description:
      "Reflections from cultural researchers, psychology students, and mindful readers exploring the real history and psychology behind Ilmu Gendam.",
    prev: "Previous testimonial",
    next: "Next testimonial",
    play: "Start auto-slide",
    pause: "Pause auto-slide",
    stars: "out of 5 stars",
    items: [
      [
        "Dr. Aditya Sharma",
        "Cultural Anthropology Researcher",
        "AS",
        "Finally, a resource that separates Javanese spiritual heritage from sensationalist myths. The breakdown of suggestion and attentional focus is remarkably clear.",
      ],
      [
        "Meera Krishnan",
        "Clinical Psychology Graduate",
        "MK",
        "Connecting traditional Gendam narratives with modern cognitive psychology helped me understand how rapid rapport and sensory overload actually work.",
      ],
      [
        "Rohan Deshmukh",
        "Mindfulness & Awareness Coach",
        "RD",
        "The practical distinction between folklore, stage illusion, and real-world situational awareness makes this guide genuinely empowering for everyday readers.",
      ],
      [
        "Siti Nurhaliza",
        "Southeast Asian Studies Scholar",
        "SN",
        "Respectful toward Indonesian tradition while staying grounded in evidence. The bilingual presentation makes complex cultural concepts accessible to everyone.",
      ],
      [
        "Vikramaditya Rao",
        "Behavioral Science Enthusiast",
        "VR",
        "I appreciated how the site demystifies practitioner claims without dismissing the deep historical roots of Javanese contemplative practices.",
      ],
    ],
  },
  hi: {
    eyebrow: "पाठकों और शोधकर्ताओं के विचार",
    heading: "पाठक और शोधकर्ता क्या कहते हैं",
    description:
      "इल्मु गेंडम के वास्तविक इतिहास, सांस्कृतिक संदर्भ और मनोवैज्ञानिक पहलुओं को समझने वाले शोधकर्ताओं और पाठकों के अनुभव।",
    prev: "पिछला अनुभव",
    next: "अगला अनुभव",
    play: "स्वतः स्लाइड शुरू करें",
    pause: "स्वतः स्लाइड रोकें",
    stars: "5 में से स्टार",
    items: [
      [
        "डॉ. आदित्य शर्मा",
        "सांस्कृतिक मानवविज्ञान शोधकर्ता",
        "आश",
        "अंततः एक ऐसा मंच जो जावानीस आध्यात्मिक विरासत को सनसनीखेज मिथकों से अलग करता है। सुझाव और ध्यान-केंद्रण की व्याख्या अत्यंत स्पष्ट है।",
      ],
      [
        "मीरा कृष्णन",
        "क्लिनिकल साइकोलॉजी स्नातक",
        "मीक",
        "पारंपरिक गेंडम कथाओं को आधुनिक संज्ञानात्मक मनोविज्ञान से जोड़कर समझना बेहद रोचक रहा। इससे सामाजिक प्रभाव की वास्तविक प्रक्रिया समझ आती है।",
      ],
      [
        "रोहन देशमुख",
        "माइंडफुलनेस एवं जागरूकता प्रशिक्षक",
        "रोदे",
        "लोककथाओं, मंच के भ्रम और व्यावहारिक सतर्कता के बीच का अंतर इतनी सरलता से समझाया गया है कि हर पाठक इससे सजग बन सकता है।",
      ],
      [
        "सिती नूरहलिज़ा",
        "दक्षिण-पूर्व एशियाई अध्ययन विशेषज्ञ",
        "सिनू",
        "इंडोनेशियाई परंपरा के प्रति सम्मान रखते हुए तथ्यों पर आधारित दृष्टिकोण अपनाया गया है। द्विभाषी प्रस्तुति इसे और भी उपयोगी बनाती है।",
      ],
      [
        "विक्रमादित्य राव",
        "व्यवहार विज्ञान अध्येता",
        "विरा",
        "यहाँ पारंपरिक दावों का तार्किक विश्लेषण किया गया है, बिना जावानीस चिंतन परंपरा की ऐतिहासिक गहराई को अनदेखा किए।",
      ],
    ],
  },
};

// Line art: mega mendung clouds, watching eye, pocket watch, mind waves and lamp flame.
function Backdrop() {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <svg className={styles.clouds}>
        <defs>
          <pattern
            id="mega-mendung"
            width="160"
            height="90"
            patternUnits="userSpaceOnUse"
          >
            {[0, 8, 16].map((inset) => (
              <path
                key={inset}
                d={`M${10 + inset} 62Q${14 + inset} 40 40 ${44 + inset / 2}Q48 ${14 + inset} 80 ${22 + inset}Q112 ${10 + inset} 120 ${42 + inset / 2}Q${146 - inset} 40 ${150 - inset} 62Q80 ${82 - inset} ${10 + inset} 62Z`}
              />
            ))}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#mega-mendung)" />
      </svg>

      <svg className={`${styles.line} ${styles.eye}`} viewBox="0 0 200 140">
        <g className={styles.blink}>
          <path d="M10 70Q100-10 190 70Q100 150 10 70Z" />
          <circle cx="100" cy="70" r="30" />
          <circle cx="100" cy="70" r="11" />
        </g>
        <path d="M100 4V18M56 12L63 25M144 12L137 25M100 122V136M56 128L63 115M144 128L137 115" />
      </svg>

      <svg className={`${styles.line} ${styles.watch}`} viewBox="0 0 120 240">
        <g className={styles.swing}>
          <path d="M60 0V140" className={styles.chain} />
          <circle cx="60" cy="147" r="7" />
          <circle cx="60" cy="194" r="40" />
          <circle cx="60" cy="194" r="32" />
          <path d="M60 168V194L78 204" />
        </g>
      </svg>

      <svg
        className={`${styles.line} ${styles.waves}`}
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
      >
        {[0, 18, 36].map((y) => (
          <path
            key={y}
            transform={`translate(0 ${y})`}
            d="M0 40Q75 0 150 40T300 40T450 40T600 40T750 40T900 40T1050 40T1200 40"
          />
        ))}
      </svg>

      <svg className={`${styles.line} ${styles.lamp}`} viewBox="0 0 120 180">
        <path
          className={styles.flame}
          d="M60 20C90 62 88 96 60 108C32 96 30 62 60 20ZM60 60C72 78 70 94 60 100C50 94 48 78 60 60Z"
        />
        <path d="M22 118H98Q90 144 60 144T22 118ZM60 144V166M38 170H82" />
      </svg>
    </div>
  );
}

export function TestimonialsSection() {
  const { lang } = useLanguage();
  const c = CONTENT[lang];
  const total = c.items.length;
  const [start, setStart] = useState(0);
  const [move, setMove] = useState<"next" | "prev" | null>(null);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const touchX = useRef(0);

  // One card before the first visible one, so both directions can loop.
  const slides = c.items.map(
    (_, i) => c.items[(start + i - 1 + total) % total],
  );
  const go = (direction: "next" | "prev") =>
    setMove((current) => current ?? direction);

  const finishMove = () => {
    setStart((s) => (s + (move === "next" ? 1 : total - 1)) % total);
    setMove(null);
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing || hovered || move) return;
    const timer = setTimeout(() => setMove("next"), DELAY);
    return () => clearTimeout(timer);
  }, [playing, hovered, move, start]);

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className={styles.section}
    >
      <Backdrop />
      <div className={`site-container ${styles.container}`}>
        <SectionHeading
          eyebrow={c.eyebrow}
          title={c.heading}
          description={c.description}
          titleId="testimonials-heading"
        />

        <div>
          <div
            className={styles.viewport}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onTouchStart={(e) => {
              touchX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              const dx = e.changedTouches[0].clientX - touchX.current;
              if (Math.abs(dx) > 40) go(dx < 0 ? "next" : "prev");
            }}
          >
            <ul
              className={`${styles.track} ${move ? styles[move] : ""}`}
              onAnimationEnd={(e) =>
                e.target === e.currentTarget && finishMove()
              }
              aria-label={c.heading}
            >
              {slides.map(([name, role, initials, quote]) => (
                <li key={name} className={styles.slide}>
                  <figure className={styles.card}>
                    <Quote className={styles.quoteIcon} aria-hidden="true" />
                    <div
                      className={styles.stars}
                      role="img"
                      aria-label={`${RATING} ${c.stars}`}
                    >
                      {Array.from({ length: RATING }, (_, i) => (
                        <Star key={i} aria-hidden="true" />
                      ))}
                    </div>
                    <blockquote>{quote}</blockquote>
                    <figcaption>
                      <span className={styles.avatar} aria-hidden="true">
                        {initials}
                      </span>
                      <span>
                        <strong>{name}</strong>
                        <small>{role}</small>
                      </span>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.controls}>
            <button
              type="button"
              className={styles.navButton}
              onClick={() => go("prev")}
              aria-label={c.prev}
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <div className={styles.dots}>
              {Array.from({ length: total }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  className={styles.dot}
                  aria-label={`${i + 1} / ${total}`}
                  aria-current={i === start}
                  onClick={() => {
                    setMove(null);
                    setStart(i);
                  }}
                />
              ))}
            </div>
            <button
              type="button"
              className={styles.navButton}
              onClick={() => go("next")}
              aria-label={c.next}
            >
              <ChevronRight aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.navButton}
              onClick={() => setPlaying(!playing)}
              aria-label={playing ? c.pause : c.play}
            >
              {playing ? (
                <Pause aria-hidden="true" />
              ) : (
                <Play aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
