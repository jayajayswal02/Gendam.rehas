import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  BookOpen,
  ChevronDown,
  Compass,
  Globe,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { CityEnquiryButton } from "@/components/locations/CityEnquiryButton";
import { findLocation, locationPath } from "@/lib/location-seo";
import styles from "./CityLocation.module.css";

const SITE_URL = "https://gendam.rehas.in";
const SITE_NAME = "Rehas Gendam";

type Props = {
  params: Promise<{ country: string; state: string; city: string }>;
};

export const dynamic = "force-dynamic";

const describe = (city: string, state: string, country: string) =>
  `Online Gendam learning, cultural education and beginner resources for ${city}, ${state}, ${country}.`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country, state, city } = await params;
  const item = findLocation(country, state, city);
  if (!item) return { title: "Location not found" };

  const title = `Gendam Learning in ${item.city}, ${item.state}`;
  const description = describe(item.city, item.state, item.country);
  const url = `${SITE_URL}${locationPath(item)}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type: "website",
    },
    twitter: { card: "summary", title, description },
    robots: { index: false, follow: false },
  };
}

const range = (count: number) => Array.from({ length: count }, (_, i) => i);

/* Spiral: the focus point used to picture attention and suggestion */
const SPIRAL = range(120)
  .map((i) => {
    const angle = i * 0.3;
    const radius = i * 0.4;
    return `${i ? "L" : "M"}${(Math.cos(angle) * radius).toFixed(2)} ${(Math.sin(angle) * radius).toFixed(2)}`;
  })
  .join("");

function Backdrop() {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      {range(2).map((i) => (
        <svg
          key={`spiral-${i}`}
          viewBox="-52 -52 104 104"
          className={styles.spiral}
        >
          <path d={SPIRAL} />
        </svg>
      ))}
      <svg viewBox="0 0 120 190" className={styles.pendulum}>
        <g>
          <path d="M60 0V140" />
          <circle cx="60" cy="155" r="15" />
          <circle cx="60" cy="155" r="6" />
        </g>
      </svg>
      <svg viewBox="0 0 120 70" className={styles.eye}>
        <path d="M5 35Q60 -15 115 35Q60 85 5 35Z" />
        <circle cx="60" cy="35" r="17" />
        <circle cx="60" cy="35" r="6" />
      </svg>
    </div>
  );
}

function Celebration() {
  return (
    <div className={styles.celebration} aria-hidden="true">
      <div className={styles.sparks}>
        {range(12).map((i) => (
          <svg key={i} viewBox="-10 -10 20 20" className={styles.spark}>
            <path d="M0 -9Q1.5 -1.5 9 0Q1.5 1.5 0 9Q-1.5 1.5 -9 0Q-1.5 -1.5 0 -9Z" />
          </svg>
        ))}
      </div>
      {range(9).map((i) => (
        <svg key={i} viewBox="0 0 80 130" className={styles.candle}>
          <ellipse cx="40" cy="120" rx="32" ry="6" className={styles.ripple} />
          <rect
            x="30"
            y={i % 2 ? 78 : 58}
            width="20"
            height={i % 2 ? 40 : 60}
            rx="4"
            className={styles.wax}
          />
          <g transform={`translate(40 ${i % 2 ? 76 : 56})`}>
            <g className={styles.flame}>
              <circle cy="-16" r="20" className={styles.glow} />
              <path
                d="M0 0C-14 -8 -6 -22 0 -34C6 -22 14 -8 0 0Z"
                className={styles.fire}
              />
              <path
                d="M0 -3C-6 -7 -3 -13 0 -19C3 -13 6 -7 0 -3Z"
                className={styles.core}
              />
            </g>
          </g>
        </svg>
      ))}
    </div>
  );
}

export default async function CityLocation({ params }: Props) {
  const { country, state, city } = await params;
  const item = findLocation(country, state, city);
  if (!item) notFound();

  const place = `${item.city}, ${item.state}`;
  const url = `${SITE_URL}${locationPath(item)}`;

  const topics = [
    {
      icon: Compass,
      title: "What learners can explore",
      text: "Start with Gendam origins, intention, awareness, suggestion, traditional beliefs and the difference between cultural interpretation and scientific evidence.",
    },
    {
      icon: BookOpen,
      title: "Online learning opportunities",
      text: "Beginner guides, articles, FAQ resources and enquiry support are available online. Availability of live training may change and should be confirmed before enrolment.",
    },
    {
      icon: ShieldCheck,
      title: "Benefits and limitations",
      text: "Online learning supports accessible study and reflection. It cannot guarantee supernatural results, control over others or scientifically verified extraordinary influence.",
    },
  ];
  const faq = [
    {
      q: `Can beginners learn Gendam online in ${item.city}?`,
      a: "Yes. Beginners can start with educational online resources that explain cultural context, intention, awareness and responsible practice.",
    },
    {
      q: "Is Gendam scientifically proven?",
      a: "No supernatural claim should be presented as scientifically proven. Gendam can be studied culturally and psychologically, while extraordinary claims require reliable evidence.",
    },
    {
      q: `Does ${SITE_NAME} have a physical office in ${item.city}?`,
      a: `No physical office or local practitioner is claimed. ${SITE_NAME} provides online educational resources and enquiry support.`,
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: `Gendam Learning in ${place}`,
        description: describe(item.city, item.state, item.country),
        inLanguage: "en",
        isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
        spatialCoverage: {
          "@type": "Place",
          name: `${place}, ${item.country}`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: `Gendam in ${item.city}`,
            item: url,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };

  return (
    <main className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Backdrop />

      <div className={styles.inner}>
        <header className={styles.hero}>
          <p className={styles.location}>
            <MapPin size={16} aria-hidden="true" />
            {place}, {item.country}
          </p>
          <h1>Gendam learning in {place}</h1>
          <p>
            Online Gendam education for learners in {place}, {item.country}. No
            physical office or local practitioner is claimed.
          </p>
          <div className={styles.actions}>
            <CityEnquiryButton className={styles.primary} />
            <a href="#faq" className={styles.secondary}>
              <Globe size={18} aria-hidden="true" />
              Read common questions
            </a>
          </div>
        </header>

        <div className={styles.grid}>
          {topics.map(({ icon: Icon, title, text }) => (
            <section key={title} className={styles.card}>
              <span className={styles.icon}>
                <Icon size={24} aria-hidden="true" />
              </span>
              <h2>{title}</h2>
              <p>{text}</p>
              <CityEnquiryButton
                className={styles.cardEnquiry}
                label="Enquire about this"
              />
            </section>
          ))}
        </div>

        <section id="faq" className={styles.faqs}>
          <div className={styles.faqHeading}>
            <h2>Frequently asked questions</h2>
            <CityEnquiryButton
              className={styles.secondary}
              label="Ask a question"
            />
          </div>
          {faq.map(({ q, a }, i) => (
            <details key={q} name="faq" className={styles.faq} open={i === 0}>
              <summary>
                <h3>{q}</h3>
                <ChevronDown size={20} aria-hidden="true" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
        <div className={styles.bottomEnquiry}>
          <h2>Need help choosing an online learning option?</h2>
          <p>Open the enquiry popup and share your location and learning goals.</p>
          <CityEnquiryButton className={styles.primary} />
        </div>
      </div>
      <Celebration />
    </main>
  );
}
