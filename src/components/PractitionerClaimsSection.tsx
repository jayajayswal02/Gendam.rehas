"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  Brain,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  ScrollText,
  ShieldAlert,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { SectionHeading } from "./SectionHeading";
import styles from "./PractitionerClaimsSection.module.css";

const PAGE_URL = "https://gendam.rehas.in/";

const COPY = {
  en: {
    locale: "en-IN",
    listName: "Claimed powers of Ilmu Gendam",
    spotlight: "Claim under the lens",
    previous: "Previous claim",
    next: "Next claim",
    explored: "Claims explored",
    complete:
      "You have looked at every claim. Stay curious, and keep questioning.",
    answerTitle: "The short answer",
    answer:
      "Gendam (Ilmu Gendam) is a traditional Indonesian mystical practice linked with Javanese culture. No reliable scientific evidence shows that it can control anyone’s mind.",
    lenses: {
      tradition:
        "In folklore and among practitioners, this is described as an ability cultivated through discipline and ritual. It is recorded here as a belief, not as a fact.",
      psychology:
        "Stories like this can be examined through suggestion, attention, confidence, expectation and social pressure.",
      evidence:
        "There is no reliable scientific evidence that Gendam can control another person's mind or will by supernatural means.",
    },
    lensNames: {
      tradition: "Tradition",
      psychology: "Psychology",
      evidence: "Evidence",
    },
    faqTitle: "Common questions about these claims",
    faqs: [
      {
        q: "What is Gendam?",
        a: "Gendam (Ilmu Gendam) is a traditional Indonesian mystical practice, associated especially with Javanese culture, that is said to influence a person's attention, emotions and awareness.",
      },
      {
        q: "Can Gendam control someone's mind?",
        a: "No reliable scientific evidence shows that it can. Claims of control are beliefs. Psychologists explain persuasion through ordinary processes such as suggestion, distraction and pressure.",
      },
      {
        q: "Are the powers claimed by practitioners proven?",
        a: "No. They are claims made by practitioners and passed on through folklore. This page describes them for education and does not endorse them.",
      },
      {
        q: "What should I do if someone uses “Gendam” to ask for money or valuables?",
        a: "Step away, hand over nothing, share no PIN or OTP, call someone you trust and report it to the police. In Indonesia the word is also used for street fraud.",
      },
    ],
  },
  hi: {
    locale: "hi-IN-u-nu-deva",
    listName: "इल्मु गेंदम की दावा की गई शक्तियाँ",
    spotlight: "इस दावे पर एक नज़र",
    previous: "पिछला दावा",
    next: "अगला दावा",
    explored: "देखे गए दावे",
    complete: "आपने सभी दावे देख लिए हैं। जिज्ञासु रहें और प्रश्न पूछते रहें।",
    answerTitle: "संक्षिप्त उत्तर",
    answer:
      "गेंदम (इल्मु गेंदम) जावा की संस्कृति से जुड़ी इंडोनेशिया की एक पारंपरिक रहस्यमयी साधना है। इसका कोई विश्वसनीय वैज्ञानिक प्रमाण नहीं है कि यह किसी के मन को नियंत्रित कर सकती है।",
    lenses: {
      tradition:
        "लोककथाओं और साधकों के अनुसार यह अनुशासन और अनुष्ठान से विकसित होने वाली क्षमता है। यहाँ इसे विश्वास के रूप में दर्ज किया गया है, तथ्य के रूप में नहीं।",
      psychology:
        "ऐसी कथाओं को सुझाव, ध्यान, आत्मविश्वास, अपेक्षा और सामाजिक दबाव के आधार पर परखा जा सकता है।",
      evidence:
        "ऐसा कोई विश्वसनीय वैज्ञानिक प्रमाण नहीं है कि गेंदम अलौकिक तरीके से किसी के मन या इच्छा को नियंत्रित कर सकता है।",
    },
    lensNames: {
      tradition: "परंपरा",
      psychology: "मनोविज्ञान",
      evidence: "प्रमाण",
    },
    faqTitle: "इन दावों से जुड़े सामान्य प्रश्न",
    faqs: [
      {
        q: "गेंदम क्या है?",
        a: "गेंदम (इल्मु गेंदम) इंडोनेशिया की एक पारंपरिक रहस्यमयी साधना है, जो विशेष रूप से जावा की संस्कृति से जुड़ी है। माना जाता है कि यह व्यक्ति के ध्यान, भावनाओं और चेतना को प्रभावित करती है।",
      },
      {
        q: "क्या गेंदम किसी के मन को नियंत्रित कर सकता है?",
        a: "इसका कोई विश्वसनीय वैज्ञानिक प्रमाण नहीं है। नियंत्रण के दावे विश्वास हैं। मनोविज्ञान प्रभाव को सुझाव, ध्यान भटकाने और दबाव जैसी सामान्य प्रक्रियाओं से समझाता है।",
      },
      {
        q: "क्या साधकों द्वारा बताई गई शक्तियाँ सिद्ध हैं?",
        a: "नहीं। ये साधकों के दावे हैं जो लोककथाओं से आगे बढ़े हैं। यह पृष्ठ केवल जानकारी के लिए इनका वर्णन करता है, समर्थन नहीं करता।",
      },
      {
        q: "कोई “गेंदम” के नाम पर पैसे या कीमती सामान माँगे तो क्या करें?",
        a: "वहाँ से हट जाएँ, कुछ न दें, पिन या ओटीपी न बताएँ, किसी भरोसेमंद व्यक्ति को बुलाएँ और पुलिस को सूचना दें। इंडोनेशिया में यह शब्द सड़क पर होने वाली ठगी के लिए भी प्रयोग होता है।",
      },
    ],
  },
};

const LENSES = [
  { id: "tradition", Icon: ScrollText },
  { id: "psychology", Icon: Brain },
  { id: "evidence", Icon: FlaskConical },
] as const;

type Lens = (typeof LENSES)[number]["id"];

const ART = { "aria-hidden": true, focusable: false } as const;

/* Gunungan: the wayang "tree of life" */
function Gunungan({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 200 240" {...ART}>
      <path d="M100 8C112 48 176 92 176 154c0 27-18 46-42 52H66c-24-6-42-25-42-52C24 92 88 48 100 8ZM100 26c10 34 62 76 62 126 0 21-11 35-29 42H67c-18-7-29-21-29-42 0-50 52-92 62-126Z" />
      <path d="M100 56v122M100 96c-30 4-40-30-18-28 12 2 8 16-2 12M100 96c30 4 40-30 18-28-12 2-8 16 2 12M100 136c-42 6-56-36-28-34 16 2 12 22-2 16M100 136c42 6 56-36 28-34-16 2-12 22 2 16" />
      <path d="M74 206v-28l26-16 26 16v28M88 206v-20h24v20M52 206h96M44 218h112M62 218v14M138 218v14" />
      <path
        className={styles.gold}
        d="M82 150q18-16 36 0-18 16-36 0ZM96 150a4 4 0 1 0 8 0 4 4 0 1 0-8 0"
      />
    </svg>
  );
}

/* Gaze mandala: the focused attention that Gendam lore describes */
function Gaze() {
  return (
    <svg className={styles.gaze} viewBox="0 0 400 400" {...ART}>
      <g className={styles.spin}>
        {Array.from({ length: 16 }, (_, i) => (
          <path
            key={i}
            d="M200 8c22 26 22 50 0 72-22-22-22-46 0-72Z"
            transform={`rotate(${i * 22.5} 200 200)`}
          />
        ))}
      </g>
      {[118, 96, 74].map((r) => (
        <circle key={r} className={styles.pulse} cx="200" cy="200" r={r} />
      ))}
    </svg>
  );
}

/* Keris, the Javanese wavy dagger */
function Keris({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 80 280" {...ART}>
      <path d="M40 6c-14 24 14 36 0 60s14 36 0 60 14 36 0 56l-14 14h40L52 182c12-20-10-34 2-58s-14-36-2-58S46 28 40 6Z" />
      <path
        className={styles.gold}
        d="M16 196h50l-8 14H28ZM32 210c-4 24-18 36-8 56 8 12 30 8 30-6-12 4-20-4-14-16 8-14 6-22 6-34M40 24v150"
      />
    </svg>
  );
}

/* Kawung batik weave with large gunungan and keris down both sides */
function Backdrop() {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <svg className={styles.kawung} width="100%" height="100%" {...ART}>
        <defs>
          <pattern
            id="pc-kawung"
            width="96"
            height="96"
            patternUnits="userSpaceOnUse"
          >
            <path d="M48 48Q20 40 0 0q40 20 48 48Zm0 0Q56 20 96 0 76 40 48 48Zm0 0q28 8 48 48-40-20-48-48Zm0 0Q40 76 0 96q20-40 48-48Z" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#pc-kawung)" />
      </svg>
      <Gunungan className={styles.mark} />
      <Keris className={styles.mark} />
      <Keris className={styles.mark} />
      <Gunungan className={styles.mark} />
    </div>
  );
}

/* Javanese night scene: volcano, split gate, gongs, incense and water */
function Landscape() {
  const gate = "M566 300H470v-22h14v-30h14v-30h14v-30h14v-30h14v-26h26Z";
  return (
    <svg
      className={styles.landscape}
      viewBox="0 36 1200 304"
      preserveAspectRatio="xMidYMax meet"
      {...ART}
    >
      <circle className={styles.moon} cx="600" cy="96" r="54" />
      <path
        className={styles.hill}
        d="M0 300 250 108l34 14 30-14 230 192ZM656 300 890 138l26 12 28-12 256 162Z"
      />
      <path d="M0 300 250 108l34 14 30-14 230 192M656 300 890 138l26 12 28-12 256 162" />
      <g className={styles.solid}>
        <path d={gate} />
        <path d={gate} transform="matrix(-1 0 0 1 1200 0)" />
      </g>
      {[150, 1050].map((x) => (
        <g key={x}>
          <path d={`M${x - 70} 300V176h140v124M${x - 84} 176h168`} />
          <g className={styles.swing}>
            <path d={`M${x - 16} 176l5 30M${x + 16} 176l-5 30`} />
            <circle className={styles.moon} cx={x} cy="246" r="42" />
            <circle cx={x} cy="246" r="26" />
            <circle className={styles.solid} cx={x} cy="246" r="9" />
          </g>
          <circle className={styles.ripple} cx={x} cy="246" r="46" />
        </g>
      ))}
      {[350, 850].map((x) => (
        <g key={x}>
          <path d={`M${x - 24} 300h48l-8-20h-32ZM${x} 280v-34`} />
          <path
            className={styles.smoke}
            d={`M${x} 244c-24-24 24-42 0-68s24-42 0-70`}
          />
        </g>
      ))}
      <path
        className={styles.water}
        d="M0 312q50-14 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0"
      />
      <path
        className={`${styles.water} ${styles.gold}`}
        d="M0 330q50 12 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0"
      />
    </svg>
  );
}

export function PractitionerClaimsSection() {
  const { lang, t } = useLanguage();
  const code = lang === "hi" ? "hi" : "en";
  const copy = COPY[code];
  const claims: readonly string[] = t.claims.items;

  const [selected, setSelected] = useState(0);
  const [lens, setLens] = useState<Lens>("tradition");
  const [seen, setSeen] = useState<number[]>([0]);
  const spotlightRef = useRef<HTMLDivElement>(null);

  const complete = seen.length >= claims.length;
  const formatNum = (n: number) => n.toLocaleString(copy.locale);

  const choose = (index: number) => {
    const next = (index + claims.length) % claims.length;
    setSelected(next);
    setSeen((list) => (list.includes(next) ? list : [...list, next]));
  };

  const chooseFromList = (index: number) => {
    choose(index);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      const calm = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      spotlightRef.current?.scrollIntoView({
        behavior: calm ? "auto" : "smooth",
        block: "nearest",
      });
    }
  };

  const site = {
    "@type": "WebSite",
    "@id": `${PAGE_URL}#website`,
    name: "Rehas Gendam",
    url: PAGE_URL,
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      site,
      {
        "@type": "WebPage",
        "@id": `${PAGE_URL}#webpage`,
        url: PAGE_URL,
        name: t.claims.heading,
        description: copy.answer,
        inLanguage: code,
        isPartOf: { "@id": site["@id"] },
        about: {
          "@type": "DefinedTerm",
          name: "Gendam",
          alternateName: "Ilmu Gendam",
          description: copy.faqs[0].a,
        },
      },
      {
        "@type": "ItemList",
        "@id": `${PAGE_URL}#claims-list`,
        name: copy.listName,
        description: t.claims.lead,
        itemListElement: claims.map((name, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${PAGE_URL}#claims-faq`,
        inLanguage: code,
        mainEntity: copy.faqs.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };

  return (
    <section
      id="powers"
      lang={code}
      aria-label={t.claims.heading}
      className={styles.section}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <header className={styles.hero}>
        <Gaze />
        <Gunungan className={`${styles.wing} ${styles.wingStart}`} />
        <Gunungan className={`${styles.wing} ${styles.wingEnd}`} />
        <div className={styles.heading}>
          <SectionHeading
            align="center"
            eyebrow={t.claims.eyebrow}
            title={t.claims.heading}
            description={t.claims.lead}
          />
        </div>
        <a
          className={styles.scroll}
          href="#pc-explore"
          aria-label={copy.listName}
        >
          <ChevronDown aria-hidden="true" />
        </a>
      </header>

      <div className={styles.body}>
        <Backdrop />
        <div id="pc-explore" className={`site-container ${styles.content}`}>
          <div className={styles.intro}>
            <div className={styles.answer}>
              <h3>{copy.answerTitle}</h3>
              <p>{copy.answer}</p>
            </div>
            <div className={styles.disclaimer} role="note">
              <ShieldAlert aria-hidden="true" />
              <p>
                <strong>{t.claims.disclaimerLabel}</strong>{" "}
                {t.claims.disclaimerPrefix}
                <strong>{t.claims.disclaimerNot}</strong>
                {t.claims.disclaimerSuffix}
              </p>
            </div>
          </div>

          <div className={styles.layout}>
            <div
              ref={spotlightRef}
              id="pc-spotlight"
              className={styles.spotlight}
            >
              <Keris className={styles.keris} />
              <Gunungan className={styles.emblem} />
              <div key={selected} className={styles.fade} aria-live="polite">
                <p className={styles.kicker}>
                  {copy.spotlight}: {formatNum(selected + 1)}
                </p>
                <p className={styles.title}>{claims[selected]}</p>
              </div>
              <div
                className={styles.lenses}
                role="group"
                aria-label={copy.spotlight}
              >
                {LENSES.map(({ id, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={lens === id}
                    onClick={() => setLens(id)}
                  >
                    <Icon aria-hidden="true" />
                    {copy.lensNames[id]}
                  </button>
                ))}
              </div>
              <p key={lens} className={`${styles.lensText} ${styles.fade}`}>
                {copy.lenses[lens]}
              </p>
              <div className={styles.nav}>
                <button
                  type="button"
                  onClick={() => choose(selected - 1)}
                  aria-label={copy.previous}
                >
                  <ChevronLeft aria-hidden="true" />
                </button>
                <label className={styles.progress}>
                  <span>
                    {copy.explored}: {formatNum(seen.length)} /{" "}
                    {formatNum(claims.length)}
                  </span>
                  <progress value={seen.length} max={claims.length} />
                </label>
                <button
                  type="button"
                  onClick={() => choose(selected + 1)}
                  aria-label={copy.next}
                >
                  <ChevronRight aria-hidden="true" />
                </button>
              </div>
            </div>

            <ol className={styles.list} aria-label={copy.listName}>
              {claims.map((claim, i) => (
                <li key={claim}>
                  <button
                    type="button"
                    className={styles.card}
                    aria-pressed={selected === i}
                    aria-controls="pc-spotlight"
                    data-seen={seen.includes(i)}
                    onClick={() => chooseFromList(i)}
                  >
                    <span className={styles.number}>{formatNum(i + 1)}</span>
                    <span className={styles.cardBody}>
                      <span className={styles.cardTitle}>{claim}</span>
                      <span className={styles.badge}>
                        <AlertCircle aria-hidden="true" />
                        {t.claims.claimBadge}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className={styles.faq}>
            <h3>{copy.faqTitle}</h3>
            <div className={styles.faqGrid}>
              {copy.faqs.map(({ q, a }) => (
                <details key={q}>
                  <summary>
                    {q}
                    <ChevronDown aria-hidden="true" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.finale} data-complete={complete}>
          <p className={styles.complete} role="status">
            {complete ? copy.complete : ""}
          </p>
          <div className={styles.petals} aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <svg key={i} viewBox="0 0 40 40" {...ART}>
                {[0, 72, 144, 216, 288].map((angle) => (
                  <path
                    key={angle}
                    d="M20 20C10 16 10 3 20 3c8 2 9 11 0 17Z"
                    transform={`rotate(${angle} 20 20)`}
                  />
                ))}
              </svg>
            ))}
          </div>
          <Landscape />
        </div>
      </div>
    </section>
  );
}
