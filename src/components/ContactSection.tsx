"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent,
  type RefObject,
} from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Globe2,
  Loader2,
  Mail,
  Search,
  Send,
  X,
} from "lucide-react";
import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js/max";
import { useLanguage } from "./LanguageProvider";
import { SectionHeading } from "./SectionHeading";
import { SITE_EMAIL } from "@/lib/site-contact";
import styles from "./ContactSection.module.css";

const SITE = "https://gendam.rehas.in/";
const EMAIL = SITE_EMAIL;
const CODES = getCountries()
  .map((country) => [country, `+${getCountryCallingCode(country)}`] as const)
  .sort(([a], [b]) => a.localeCompare(b));

const flag = (country: CountryCode) =>
  country
    .toUpperCase()
    .replace(/./g, (char) =>
      String.fromCodePoint(127397 + char.charCodeAt(0)),
    );

const countryName = (country: CountryCode, lang: "en" | "hi") =>
  new Intl.DisplayNames([lang], { type: "region" }).of(country) ?? country;

const isValidPhone = (countryCode: string, phoneNumber: string) => {
  const country = countryCode as CountryCode;
  const phone = parsePhoneNumberFromString(phoneNumber.trim(), country);
  return Boolean(phone?.isValid() && phone.country === country);
};

const COPY = {
  en: {
    phone: "Phone number",
    phonePlaceholder: "Enter your phone number",
    phoneError: "Please enter a valid phone number.",
    code: "Country code",
    close: "Close",
    done: "Done",
    thanks: "Thank you!",
    faqTitle: "Questions about contacting Rehas Gendam",
    faq: [
      [
        "How can I contact Rehas Gendam about Gendam?",
        `Send the enquiry form on this page or email ${EMAIL}.`,
      ],
      [
        "What details does the enquiry form need?",
        "Your name, email address, phone number with country code, a topic and a message of at least 10 characters.",
      ],
      [
        "How do I know my enquiry was received?",
        "A confirmation with a reference number appears on screen after you send the form.",
      ],
      [
        "Which languages does the form support?",
        "The form is available in English and Hindi.",
      ],
    ],
  },
  hi: {
    phone: "फ़ोन नंबर",
    phonePlaceholder: "अपना फ़ोन नंबर दर्ज करें",
    phoneError: "कृपया मान्य फ़ोन नंबर दर्ज करें।",
    code: "देश कोड",
    close: "बंद करें",
    done: "ठीक है",
    thanks: "धन्यवाद!",
    faqTitle: "रेहास गेंदम से संपर्क के बारे में प्रश्न",
    faq: [
      [
        "गेंदम के बारे में रेहास गेंदम से कैसे संपर्क करें?",
        `इस पृष्ठ का फ़ॉर्म भेजें या ${EMAIL} पर ईमेल करें।`,
      ],
      [
        "फ़ॉर्म में कौन-सी जानकारी चाहिए?",
        "आपका नाम, ईमेल, देश कोड सहित फ़ोन नंबर, विषय और कम से कम 10 अक्षरों का संदेश।",
      ],
      [
        "कैसे पता चलेगा कि मेरा संदेश मिल गया?",
        "फ़ॉर्म भेजने के बाद स्क्रीन पर संदर्भ संख्या के साथ पुष्टि दिखाई देती है।",
      ],
      [
        "फ़ॉर्म किन भाषाओं में उपलब्ध है?",
        "फ़ॉर्म अंग्रेज़ी और हिंदी में उपलब्ध है।",
      ],
    ],
  },
};

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

/* Gaze and spiral: the ring completes as the visitor fills the form */
function Gaze({
  progress,
  irisRef,
}: {
  progress: number;
  irisRef: RefObject<SVGGElement | null>;
}) {
  return (
    <svg className={styles.gaze} viewBox="0 0 240 240" aria-hidden="true">
      <g className={styles.rays}>
        {Array.from({ length: 16 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${i * 22.5} 120 120)`}
            d="M120 8c6 9 6 15 0 24-6-9-6-15 0-24Z"
          />
        ))}
      </g>
      <circle className={styles.track} cx="120" cy="120" r="80" />
      <circle
        className={styles.progress}
        cx="120"
        cy="120"
        r="80"
        pathLength={4}
        strokeDasharray={`${progress} 4`}
        transform="rotate(-90 120 120)"
      />
      <path d="M52 120q68-62 136 0-68 62-136 0Z" />
      <path d="M62 98q58-42 116 0" />
      <g ref={irisRef}>
        <circle cx="120" cy="120" r="28" />
        <path
          className={styles.spiral}
          d="M120 120a4 4 0 0 1 8 0 8 8 0 0 1-16 0 12 12 0 0 1 24 0 16 16 0 0 1-32 0 20 20 0 0 1 40 0"
        />
      </g>
    </svg>
  );
}

/* Repeating gaze motif, like the patterned backdrops of the other sections */
function Pattern() {
  return (
    <svg className={styles.pattern} aria-hidden="true">
      <defs>
        <pattern
          id="ct-gaze-tile"
          width="96"
          height="64"
          patternUnits="userSpaceOnUse"
        >
          <path d="M24 32q24-20 48 0-24 20-48 0Z" />
          <circle cx="48" cy="32" r="5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#ct-gaze-tile)" />
    </svg>
  );
}

/* Joglo roof that shelters the enquiry pavilion */
function Roof() {
  return (
    <svg className={styles.roof} viewBox="0 0 940 130" aria-hidden="true">
      <path
        className={styles.eave}
        d="M10 104Q22 120 52 118Q260 100 350 60h240q90 40 298 58 30 2 42-14-8 26-40 24H50q-32 2-40-24Z"
      />
      <path className={styles.crown} d="M350 60l48-50h144l48 50Z" />
      <path
        className={styles.trim}
        d="M372 10q4 10 26 0h144q22 10 26 0M350 60h240M50 128h840"
      />
    </svg>
  );
}

/* Penjor: the arched festive bamboo pole */
function Penjor() {
  return (
    <svg viewBox="0 0 120 220" aria-hidden="true">
      <path className={styles.pole} d="M24 218C20 120 26 20 76 14q30-2 34 40" />
      <g className={styles.sway}>
        <path className={styles.trim} d="M110 54v26" />
        <path
          className={styles.leaf}
          d="M110 80q-16 18 0 38 16-20 0-38ZM110 118v22"
        />
      </g>
      {[52, 88, 124, 160].map((y) => (
        <path
          key={y}
          className={styles.leaf}
          d={`M23 ${y}q22-6 28 16-22 4-28-16Z`}
        />
      ))}
    </svg>
  );
}

function Lotus() {
  return (
    <svg className={styles.lotus} viewBox="0 0 80 56" aria-hidden="true">
      <path d="M40 4q18 22 0 44-18-22 0-44ZM40 48C18 50 8 34 8 18q26 4 32 30ZM40 48c22 2 32-14 32-30q-26 4-32 30ZM14 52h52" />
    </svg>
  );
}

/* Falling melati (jasmine) */
function Melati() {
  return (
    <div className={styles.shower} aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <svg key={i} viewBox="-12 -12 24 24">
          {[0, 72, 144, 216, 288].map((a) => (
            <path
              key={a}
              transform={`rotate(${a})`}
              d="M0 0C-6-4-5-11 0-11S6-4 0 0Z"
            />
          ))}
          <circle r="2" />
        </svg>
      ))}
    </div>
  );
}

/* Hills and water stretch to the width; the figures keep their own shape */
function Landscape() {
  return (
    <div className={styles.landscape} aria-hidden="true">
      <svg
        className={styles.hills}
        viewBox="0 0 1200 200"
        preserveAspectRatio="none"
      >
        <path
          className={styles.hillFar}
          d="M0 140L260 40l220 90 200-60 190 60 150-90 180 100v60H0Z"
        />
        <path
          className={styles.hillNear}
          d="M0 150q200-50 420-6t420-4 360 0v60H0Z"
        />
        <path
          className={styles.water}
          d="M0 176q150-12 300 0t300 0 300 0 300 0v24H0Z"
        />
      </svg>
      <div className={styles.figures}>
        <Penjor />
        <Lotus />
        <Lotus />
        <Lotus />
        <Penjor />
      </div>
    </div>
  );
}

export function ContactSection() {
  const { lang, t } = useLanguage();
  const c = lang === "hi" ? COPY.hi : COPY.en;
  const empty = {
    name: "",
    email: "",
    countryCode: "IN",
    phone: "",
    message: "",
  };

  const [form, setForm] = useState(empty);
  const [topic, setTopic] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [countryOpen, setCountryOpen] = useState(false);
  const [countryQuery, setCountryQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    message: string;
    ref: string;
  } | null>(null);
  const irisRef = useRef<SVGGElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const countryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setError(null);
    setSuccess(null);
  }, [lang]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (success && dialog && !dialog.open) dialog.showModal();
  }, [success]);

  useEffect(() => {
    if (!countryOpen) return;
    const close = (event: MouseEvent) => {
      if (!countryRef.current?.contains(event.target as Node))
        setCountryOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCountryOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [countryOpen]);

  const checks = {
    name: form.name.trim().length >= 2,
    email: isEmail(form.email),
    phone: isValidPhone(form.countryCode, form.phone),
    message: form.message.trim().length >= 10,
  };
  const progress = Object.values(checks).filter(Boolean).length;
  const selectedCountry = form.countryCode as CountryCode;
  const filteredCountries = CODES.filter(([country, code]) =>
    `${country} ${code} ${countryName(country, lang)}`
      .toLowerCase()
      .includes(countryQuery.trim().toLowerCase()),
  );

  const bind = (key: keyof typeof empty) => ({
    id: `ct-${key}`,
    name: key,
    value: form[key],
    onChange: (e: { target: { value: string } }) =>
      setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  const followPointer = (e: PointerEvent<HTMLElement>) => {
    const iris = irisRef.current;
    const box = iris?.ownerSVGElement?.getBoundingClientRect();
    if (
      !iris ||
      !box ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const dx = e.clientX - (box.left + box.width / 2);
    const dy = e.clientY - (box.top + box.height / 2);
    const d = Math.hypot(dx, dy) || 1;
    const reach = Math.min(d / 20, 14);
    iris.setAttribute(
      "transform",
      `translate(${(dx / d) * reach} ${(dy / d) * reach * 0.4})`,
    );
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    setError(null);
    setSuccess(null);

    const errors = {
      name: t.contact.errors.nameInvalid,
      email: t.contact.errors.emailInvalid,
      phone: c.phoneError,
      message: t.contact.errors.messageInvalid,
    };
    const invalid = (Object.keys(errors) as (keyof typeof errors)[]).find(
      (k) => !checks[k],
    );
    if (invalid) {
      setError(errors[invalid]);
      formEl.querySelector<HTMLElement>(`#ct-${invalid}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "contact",
          lang,
          name: form.name.trim(),
          email: form.email.trim(),
          countryCode: `+${getCountryCallingCode(form.countryCode as CountryCode)}`,
          phone: form.phone.trim(),
          category: t.contact.topics[topic] ?? t.contact.topics[0],
          message: form.message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.contact.errors.generic);
        return;
      }
      setSuccess({
        message: data.message || t.contact.successMessage,
        ref: data.referenceId,
      });
      setForm((f) => ({ ...empty, countryCode: f.countryCode }));
    } catch {
      setError(t.contact.errors.network);
    } finally {
      setSubmitting(false);
    }
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE}#organization`,
        name: "Rehas Gendam",
        url: SITE,
        email: EMAIL,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "enquiries",
          email: EMAIL,
          availableLanguage: ["en", "hi"],
        },
      },
      {
        "@type": "ContactPage",
        "@id": `${SITE}#contact`,
        url: `${SITE}#contact`,
        name: t.contact.heading,
        description: t.contact.lead,
        inLanguage: lang,
        about: { "@id": `${SITE}#organization` },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE}#contact-faq`,
        inLanguage: lang,
        mainEntity: c.faq.map(([q, a]) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };

  return (
    <section
      id="contact"
      lang={lang}
      className={styles.section}
      onPointerMove={followPointer}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Pattern />
      <Melati />

      <div className={`site-container ${styles.content}`}>
        <SectionHeading
          align="center"
          eyebrow={t.contact.eyebrow}
          title={t.contact.heading}
          description={t.contact.lead}
        />

        <div className={styles.pavilion}>
          <Roof />
          <div className={styles.grid}>
            <div className={styles.intro}>
              <Gaze progress={progress} irisRef={irisRef} />
              <address className={styles.info}>
                <a href={`mailto:${EMAIL}`}>
                  <Mail aria-hidden="true" />
                  <span>
                    <strong>{t.contact.emailLabel}</strong>
                    {EMAIL}
                  </span>
                </a>
                <p>
                  <Globe2 aria-hidden="true" />
                  <span>
                    <strong>{t.contact.focusLabel}</strong>
                    {t.contact.focusValue}
                  </span>
                </p>
              </address>
            </div>

            <form className={styles.card} onSubmit={handleSubmit} noValidate>
              <h3>{t.contact.formHeading}</h3>
              <div className={styles.row}>
                <label>
                  {t.contact.nameLabel}
                  <input
                    {...bind("name")}
                    autoComplete="name"
                    required
                    placeholder={t.contact.namePlaceholder}
                  />
                </label>
                <label>
                  {t.contact.emailFieldLabel}
                  <input
                    {...bind("email")}
                    type="email"
                    autoComplete="email"
                    required
                    placeholder={t.contact.emailPlaceholder}
                  />
                </label>
              </div>

              <div>
                <label htmlFor="ct-phone">{c.phone}</label>
                <div className={styles.phone}>
                  <div ref={countryRef} className={styles.countryPicker}>
                    <button
                      type="button"
                      className={styles.countryButton}
                      onClick={() => setCountryOpen((open) => !open)}
                      aria-label={c.code}
                      aria-expanded={countryOpen}
                    >
                      <span aria-hidden="true">{flag(selectedCountry)}</span>
                      <span>
                        +{getCountryCallingCode(selectedCountry)}
                      </span>
                      <ChevronDown aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className={styles.countrySearchButton}
                      onClick={() => setCountryOpen(true)}
                      aria-label={
                        lang === "hi"
                          ? "देश या कोड खोजें"
                          : "Search country or code"
                      }
                    >
                      <Search aria-hidden="true" />
                    </button>
                    {countryOpen && (
                      <div className={styles.countryMenu}>
                        <label className={styles.countrySearch}>
                          <Search aria-hidden="true" />
                          <input
                            autoFocus
                            type="search"
                            value={countryQuery}
                            onChange={(event) =>
                              setCountryQuery(event.target.value)
                            }
                            placeholder={
                              lang === "hi"
                                ? "देश या कोड खोजें"
                                : "Search country or code"
                            }
                            aria-label={
                              lang === "hi"
                                ? "देश या कोड खोजें"
                                : "Search country or code"
                            }
                          />
                        </label>
                        <div className={styles.countryOptions}>
                          {filteredCountries.map(([country, code]) => (
                            <button
                              key={country}
                              type="button"
                              className={styles.countryOption}
                              onClick={() => {
                                setForm((f) => ({
                                  ...f,
                                  countryCode: country,
                                }));
                                setCountryOpen(false);
                                setCountryQuery("");
                              }}
                            >
                              <span aria-hidden="true">{flag(country)}</span>
                              <span>{countryName(country, lang)}</span>
                              <strong>{code}</strong>
                            </button>
                          ))}
                          {filteredCountries.length === 0 && (
                            <p className={styles.noCountries}>
                              {lang === "hi"
                                ? "कोई देश नहीं मिला"
                                : "No countries found"}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  <input
                    {...bind("phone")}
                    type="tel"
                    autoComplete="tel-national"
                    required
                    placeholder={c.phonePlaceholder}
                  />
                </div>
              </div>

              <fieldset>
                <legend>{t.contact.topicLabel}</legend>
                <div className={styles.chips}>
                  {t.contact.topics.map((label, i) => (
                    <label key={label} className={styles.chip}>
                      <input
                        type="radio"
                        name="topic"
                        checked={topic === i}
                        onChange={() => setTopic(i)}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <label>
                {t.contact.messageLabel}
                <textarea
                  {...bind("message")}
                  rows={5}
                  required
                  placeholder={t.contact.messagePlaceholder}
                />
              </label>

              {error && (
                <p role="alert" className={styles.error}>
                  <AlertCircle aria-hidden="true" />
                  {error}
                </p>
              )}

              <button
                type="submit"
                className={styles.button}
                disabled={submitting}
              >
                {submitting ? (
                  <Loader2 className={styles.spin} aria-hidden="true" />
                ) : (
                  <Send aria-hidden="true" />
                )}
                {submitting
                  ? t.contact.submittingButton
                  : t.contact.submitButton}
              </button>
            </form>
          </div>
        </div>
      </div>

      <Landscape />

      {success && (
        <dialog
          ref={dialogRef}
          className={styles.dialog}
          aria-labelledby="ct-thanks"
          onClose={() => setSuccess(null)}
        >
          <button
            type="button"
            className={styles.close}
            aria-label={c.close}
            onClick={() => dialogRef.current?.close()}
          >
            <X aria-hidden="true" />
          </button>
          <CheckCircle2 className={styles.tick} aria-hidden="true" />
          <h3 id="ct-thanks">{c.thanks}</h3>
          <p>{success.message}</p>
          <p className={styles.ref}>
            {t.contact.refLabel} <strong>{success.ref}</strong>
          </p>
          <Lotus />
          <button
            type="button"
            className={styles.button}
            onClick={() => dialogRef.current?.close()}
          >
            {c.done}
          </button>
        </dialog>
      )}
    </section>
  );
}
