"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Mail, MessageCircle } from "lucide-react";
import { getCountries, getCountryCallingCode, parsePhoneNumberFromString } from "libphonenumber-js/max";
import type { CountryCode } from "libphonenumber-js";
import { useLanguage } from "@/components/LanguageProvider";
import styles from "./PublicLeadExperience.module.css";

interface PublicService {
  id: number;
  title: string;
}

interface PublicContactSettings {
  whatsappNumber: string;
  email: string;
  whatsappMessage: string;
  whatsappEnabled: boolean;
  emailEnabled: boolean;
  popupEnabled: boolean;
  popupDelaySeconds: number;
}

interface PublicConfig {
  settings: PublicContactSettings;
  services: PublicService[];
}

interface CountryOption {
  code: CountryCode;
  name: string;
  callingCode: string;
  flag: string;
}

interface LeadForm {
  fullName: string;
  countryCode: CountryCode;
  phoneNumber: string;
  serviceId: string;
  website: string;
}

const SESSION_KEY = "gendam-lead-magnet-dismissed-v2";

function countryFlag(code: string): string {
  return String.fromCodePoint(
    ...Array.from(code, (character) => character.charCodeAt(0) + 127397)
  );
}

function validateName(value: string): string {
  const name = value.trim();
  if (!name) return "Please enter your full name.";
  if (name.length < 2 || name.length > 100) return "Name must be between 2 and 100 characters.";
  if (!/^[\p{L}\p{M}][\p{L}\p{M}\s.'’\-]*$/u.test(name)) return "Please enter a valid name.";
  if ((name.match(/\p{L}/gu) || []).length < 2) return "Please enter a valid full name.";
  return "";
}

function validatePhone(countryCode: CountryCode, value: string): string {
  if (!value.trim()) return "Please enter your phone number.";
  const phone = parsePhoneNumberFromString(value, countryCode);
  if (!phone?.isValid() || phone.country !== countryCode) {
    return "Enter a valid phone number for this country.";
  }
  return "";
}

function getText(language: "en" | "hi") {
  return language === "hi"
    ? {
        title: "हमसे संपर्क करें",
        description: "अपनी जानकारी साझा करें और हमारी टीम आपसे संपर्क करेगी।",
        name: "पूरा नाम",
        country: "देश कोड",
        phone: "फ़ोन नंबर",
        service: "सेवा",
        other: "अन्य",
        submit: "संपर्क अनुरोध भेजें",
        close: "बंद करें",
        success: "धन्यवाद! आपकी जानकारी सुरक्षित रूप से भेज दी गई है।",
        loadError: "सेवाएं लोड नहीं हो सकीं। कृपया बाद में पुनः प्रयास करें।",
        submitError: "आपका अनुरोध भेजा नहीं जा सका। कृपया पुनः प्रयास करें।",
        duplicate: "इस फ़ोन नंबर से अनुरोध पहले ही प्राप्त हो चुका है।",
        searchCountry: "देश खोजें...",
      }
    : {
        title: "Let’s connect",
        description: "Share your details and our team will get in touch with you.",
        name: "Full name",
        country: "Country code",
        phone: "Phone number",
        service: "Service",
        other: "Other",
        submit: "Request a call",
        close: "Close",
        success: "Thank you. Your request has been securely received.",
        loadError: "Services could not be loaded. Please try again later.",
        submitError: "Your request could not be sent. Please try again.",
        duplicate: "A request has already been received for this phone number.",
        searchCountry: "Search countries...",
      };
}

export default function PublicLeadExperience() {
  const { lang } = useLanguage();
  const copy = getText(lang);
  const [config, setConfig] = useState<PublicConfig | null>(null);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState<LeadForm>({
    fullName: "",
    countryCode: "IN",
    phoneNumber: "",
    serviceId: "other",
    website: "",
  });
  const [showPopup, setShowPopup] = useState(false);
  const [countryOpen, setCountryOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");
  const [activeCountryCode, setActiveCountryCode] = useState<CountryCode | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [submitted, setSubmitted] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const focusBeforeOpen = useRef<HTMLElement | null>(null);
  const dismissed = useRef(false);

  const countries = useMemo<CountryOption[]>(() => {
    const names = new Intl.DisplayNames([lang], { type: "region" });
    return getCountries()
      .map((code) => ({
        code,
        name: names.of(code) || code,
        callingCode: `+${getCountryCallingCode(code)}`,
        flag: countryFlag(code),
      }))
      .sort((a, b) => a.name.localeCompare(b.name, lang));
  }, [lang]);

  const selectedCountry = countries.find((country) => country.code === form.countryCode);
  const visibleCountries = countries
    .filter((country) => {
      const query = countrySearch.trim().toLocaleLowerCase(lang);
      return (
        !query ||
        country.name.toLocaleLowerCase(lang).includes(query) ||
        country.callingCode.includes(query) ||
        country.code.toLocaleLowerCase(lang).includes(query)
      );
    })
    .slice(0, 100);
  const activeCountryIndex = visibleCountries.findIndex(
    (country) => country.code === activeCountryCode
  );
  const activeCountry = visibleCountries[activeCountryIndex < 0 ? 0 : activeCountryIndex];

  useEffect(() => {
    let active = true;
    fetch(`/api/lead-magnet/config?lang=${lang}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Configuration request failed.");
        return (await response.json()) as PublicConfig;
      })
      .then((result) => {
        if (!active) return;
        setConfig(result);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, [lang]);

  useEffect(() => {
    if (!config?.settings.popupEnabled || dismissed.current) return;
    try {
      if (sessionStorage.getItem(SESSION_KEY)) {
        dismissed.current = true;
        return;
      }
    } catch {
      // Session storage can be unavailable in restricted browsing modes.
    }
    const delay = Math.max(5, config.settings.popupDelaySeconds) * 1000;
    const timer = window.setTimeout(() => setShowPopup(true), delay);
    return () => window.clearTimeout(timer);
  }, [config]);

  const closePopup = useCallback(() => {
    dismissed.current = true;
    setShowPopup(false);
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // The in-memory guard still prevents reopening during this visit.
    }
  }, []);

  useEffect(() => {
    const target = window as typeof window & {
      __rehasOpenEnquiry?: boolean;
    };
    const openEnquiry = () => {
      dismissed.current = false;
      setShowPopup(true);
      target.__rehasOpenEnquiry = false;
    };
    if (target.__rehasOpenEnquiry) openEnquiry();
    window.addEventListener("rehas-open-enquiry", openEnquiry);
    return () =>
      window.removeEventListener("rehas-open-enquiry", openEnquiry);
  }, []);

  useEffect(() => {
    if (!showPopup) {
      focusBeforeOpen.current?.focus();
      return;
    }
    focusBeforeOpen.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const firstFocusable = dialogRef.current?.querySelector<HTMLElement>(
      "button, input, select, textarea, a[href]"
    );
    firstFocusable?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePopup();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          "button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]"
        )
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [showPopup, closePopup]);

  const setField = <K extends keyof LeadForm>(key: K, value: LeadForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: "" }));
  };

  const validateForm = () => {
    const nextErrors = {
      fullName: validateName(form.fullName),
      countryCode:
        countryOpen && countrySearch.trim()
          ? "Choose a country from the list."
          : "",
      phoneNumber: validatePhone(form.countryCode, form.phoneNumber),
    };
    setFieldErrors(nextErrors);
    return !Object.values(nextErrors).some(Boolean);
  };

  const submitForm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current || !validateForm()) return;
    submittingRef.current = true;
    setSubmitting(true);
    setFormError("");
    try {
      const response = await fetch("/api/lead-magnet/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          countryCode: form.countryCode,
          phoneNumber: form.phoneNumber,
          serviceId: form.serviceId,
          language: lang,
          website: form.website,
        }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        setFormError(
          response.status === 409 ? copy.duplicate : result.error || copy.submitError
        );
        return;
      }
      setSubmitted(true);
      dismissed.current = true;
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // The in-memory guard still prevents reopening during this visit.
      }
    } catch {
      setFormError(copy.submitError);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const selectCountry = (country: CountryOption) => {
    setField("countryCode", country.code);
    if (form.phoneNumber) {
      setFieldErrors((current) => ({
        ...current,
        phoneNumber: validatePhone(country.code, form.phoneNumber),
      }));
    }
    setCountrySearch("");
    setCountryOpen(false);
  };

  const settings = config?.settings;
  const whatsappHref =
    settings?.whatsappEnabled && settings.whatsappNumber
      ? `https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(settings.whatsappMessage)}`
      : "";

  const trackContactClick = (type: "WHATSAPP" | "EMAIL") => {
    fetch("/api/contact-click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, path: window.location.pathname }),
      keepalive: true,
    }).catch((error) => console.error("Contact click tracking failed:", error));
  };

  return (
    <>
      {config === null && !loadError ? (
        <nav className={styles.contactButtons} aria-label="Loading quick contact">
          <span className={styles.contactSkeleton} aria-hidden="true" />
          <span className={styles.contactSkeleton} aria-hidden="true" />
        </nav>
      ) : (whatsappHref || (settings?.emailEnabled && settings.email)) ? (
        <nav className={styles.contactButtons} aria-label="Quick contact">
          {whatsappHref && (
            <a
              className={styles.contactButton}
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Contact us on WhatsApp"
              onClick={() => trackContactClick("WHATSAPP")}
            >
              <MessageCircle className={styles.contactGlyph} aria-hidden="true" />
              <span className={styles.contactTooltip}>WhatsApp</span>
            </a>
          )}
          {settings?.emailEnabled && settings.email && (
            <a
              className={styles.contactButton}
              href={`mailto:${settings.email}`}
              aria-label={`Email ${settings.email}`}
              onClick={() => trackContactClick("EMAIL")}
            >
              <Mail className={styles.contactGlyph} aria-hidden="true" />
              <span className={styles.contactTooltip}>Email</span>
            </a>
          )}
        </nav>
      ) : null}

      {showPopup && config && (
        <div
          className={styles.popupBackdrop}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePopup();
          }}
        >
          <section
            ref={dialogRef}
            className={styles.popup}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-title"
            aria-describedby="lead-description"
          >
            <header className={styles.popupHeader}>
              <div>
                <p className={styles.eyebrow}>Rehas Gendam</p>
                <h2 id="lead-title">{copy.title}</h2>
                <p id="lead-description">{copy.description}</p>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                onClick={closePopup}
                aria-label={copy.close}
              >
                <span aria-hidden="true">×</span>
              </button>
            </header>

            {submitted ? (
              <p className={styles.successMessage} role="status">{copy.success}</p>
            ) : (
              <form className={styles.form} onSubmit={submitForm} noValidate>
                <div className={styles.field}>
                  <label htmlFor="lead-full-name">{copy.name}</label>
                  <input
                    id="lead-full-name"
                    autoComplete="name"
                    maxLength={100}
                    required
                    value={form.fullName}
                    onChange={(event) => {
                      setField("fullName", event.target.value);
                      if (fieldErrors.fullName) {
                        setFieldErrors((current) => ({
                          ...current,
                          fullName: validateName(event.target.value),
                        }));
                      }
                    }}
                    onBlur={() =>
                      setFieldErrors((current) => ({
                        ...current,
                        fullName: validateName(form.fullName),
                      }))
                    }
                    aria-invalid={Boolean(fieldErrors.fullName)}
                    aria-describedby={fieldErrors.fullName ? "lead-name-error" : undefined}
                  />
                  {fieldErrors.fullName && (
                    <span className={styles.fieldError} id="lead-name-error">
                      {fieldErrors.fullName}
                    </span>
                  )}
                </div>

                <div className={styles.phoneFields}>
                  <div className={styles.field}>
                    <label htmlFor="lead-country-search">{copy.country}</label>
                    <div
                      className={styles.countryPicker}
                      onBlur={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                          setCountryOpen(false);
                        }
                      }}
                    >
                      <input
                        id="lead-country-search"
                        role="combobox"
                        required
                        aria-expanded={countryOpen}
                        aria-controls="lead-country-options"
                        aria-activedescendant={
                          countryOpen && activeCountry
                            ? `lead-country-${activeCountry.code}`
                            : undefined
                        }
                        aria-autocomplete="list"
                        autoComplete="off"
                        value={
                          countryOpen
                            ? countrySearch
                            : `${selectedCountry?.flag || ""} ${selectedCountry?.name || ""} ${selectedCountry?.callingCode || ""}`
                        }
                        placeholder={copy.searchCountry}
                        onFocus={() => {
                          setCountrySearch("");
                          setActiveCountryCode(form.countryCode);
                          setCountryOpen(true);
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Escape" && countryOpen) {
                            event.preventDefault();
                            event.stopPropagation();
                            setCountryOpen(false);
                            setCountrySearch("");
                            return;
                          }
                          if (event.key === "ArrowDown" && visibleCountries.length > 0) {
                            event.preventDefault();
                            setCountryOpen(true);
                            const nextIndex =
                              activeCountryIndex < 0
                                ? 0
                                : Math.min(activeCountryIndex + 1, visibleCountries.length - 1);
                            setActiveCountryCode(visibleCountries[nextIndex].code);
                          } else if (
                            event.key === "ArrowUp" &&
                            visibleCountries.length > 0
                          ) {
                            event.preventDefault();
                            setCountryOpen(true);
                            const nextIndex =
                              activeCountryIndex < 0
                                ? visibleCountries.length - 1
                                : Math.max(activeCountryIndex - 1, 0);
                            setActiveCountryCode(visibleCountries[nextIndex].code);
                          } else if (
                            event.key === "Enter" &&
                            countryOpen &&
                            activeCountry
                          ) {
                            event.preventDefault();
                            selectCountry(activeCountry);
                          }
                        }}
                        onChange={(event) => {
                          setCountrySearch(event.target.value);
                          setActiveCountryCode(null);
                          setCountryOpen(true);
                          setFieldErrors((current) => ({ ...current, countryCode: "" }));
                        }}
                        aria-invalid={Boolean(fieldErrors.countryCode)}
                        aria-describedby={fieldErrors.countryCode ? "lead-country-error" : undefined}
                      />
                      {countryOpen && (
                        <>
                          <div
                            className={styles.countryOptions}
                            id="lead-country-options"
                            role="listbox"
                            aria-label={copy.country}
                          >
                            {visibleCountries.map((country) => (
                              <div
                                key={country.code}
                                id={`lead-country-${country.code}`}
                                className={styles.countryOption}
                                role="option"
                                aria-selected={country.code === form.countryCode}
                                data-active={country.code === activeCountry?.code}
                                onMouseDown={(event) => event.preventDefault()}
                                onMouseMove={() => setActiveCountryCode(country.code)}
                                onClick={() => selectCountry(country)}
                              >
                                <span aria-hidden="true">{country.flag}</span>
                                <span>{country.name}</span>
                                <span className={styles.callingCode}>{country.callingCode}</span>
                              </div>
                            ))}
                          </div>
                          {visibleCountries.length === 0 && (
                            <div className={styles.noCountries} role="status">
                              No countries found.
                            </div>
                          )}
                        </>
                      )}
                    </div>
                    {fieldErrors.countryCode && (
                      <span className={styles.fieldError} id="lead-country-error">
                        {fieldErrors.countryCode}
                      </span>
                    )}
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="lead-phone">{copy.phone}</label>
                    <input
                      id="lead-phone"
                      type="tel"
                      required
                      autoComplete="tel-national"
                      inputMode="tel"
                      value={form.phoneNumber}
                      onChange={(event) => {
                        setField("phoneNumber", event.target.value);
                        if (fieldErrors.phoneNumber) {
                          setFieldErrors((current) => ({
                            ...current,
                            phoneNumber: validatePhone(form.countryCode, event.target.value),
                          }));
                        }
                      }}
                      onBlur={() =>
                        setFieldErrors((current) => ({
                          ...current,
                          phoneNumber: validatePhone(form.countryCode, form.phoneNumber),
                        }))
                      }
                      aria-invalid={Boolean(fieldErrors.phoneNumber)}
                      aria-describedby={fieldErrors.phoneNumber ? "lead-phone-error" : undefined}
                    />
                    {fieldErrors.phoneNumber && (
                      <span className={styles.fieldError} id="lead-phone-error">
                        {fieldErrors.phoneNumber}
                      </span>
                    )}
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="lead-service">{copy.service}</label>
                  <select
                    id="lead-service"
                    value={form.serviceId}
                    onChange={(event) => setField("serviceId", event.target.value)}
                  >
                    <option value="other">{copy.other}</option>
                    {config.services.map((service) => (
                      <option key={service.id} value={service.id}>{service.title}</option>
                    ))}
                  </select>
                  {loadError && <span className={styles.fieldError}>{copy.loadError}</span>}
                </div>

                <div className={styles.honeypot} aria-hidden="true">
                  <label htmlFor="lead-website">Website</label>
                  <input
                    id="lead-website"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(event) => setField("website", event.target.value)}
                  />
                </div>

                {formError && <p className={styles.formError} role="alert">{formError}</p>}
                <button className={styles.submitButton} type="submit" disabled={submitting}>
                  {submitting && <span className={styles.spinner} aria-hidden="true" />}
                  {submitting ? (lang === "hi" ? "भेजा जा रहा है..." : "Sending...") : copy.submit}
                </button>
              </form>
            )}
          </section>
        </div>
      )}
    </>
  );
}
