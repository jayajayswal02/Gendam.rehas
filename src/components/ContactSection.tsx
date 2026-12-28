"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Globe2, Loader2, Mail, Send } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export function ContactSection() {
  const { lang, t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topicIndex, setTopicIndex] = useState(0);
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ message: string; ref: string } | null>(null);

  useEffect(() => {
    setError(null);
    setSuccess(null);
  }, [lang]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (name.trim().length < 2) {
      setError(t.contact.errors.nameInvalid);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t.contact.errors.emailInvalid);
      return;
    }
    if (message.trim().length < 10) {
      setError(t.contact.errors.messageInvalid);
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
          name: name.trim(),
          email: email.trim(),
          category: t.contact.topics[topicIndex] ?? t.contact.topics[0],
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.contact.errors.generic);
        return;
      }
      setSuccess({ message: data.message || t.contact.successMessage, ref: data.referenceId });
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setError(t.contact.errors.network);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 sm:py-24 bg-[var(--background)]">
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="ornate-divider justify-start text-xs uppercase tracking-[0.18em] font-semibold text-[var(--primary)] mb-4">
                {t.contact.eyebrow}
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--primary)] mb-4">
                {t.contact.heading}
              </h2>
              <p className="text-[var(--text-secondary)] text-base leading-relaxed">
                {t.contact.lead}
              </p>
            </div>

            <div className="space-y-4">
              <div className="rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--border)] p-5 flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[var(--primary-light)] text-[var(--primary)] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-[var(--primary)]">
                    {t.contact.emailLabel}
                  </h3>
                  <a
                    href="mailto:info@gendamtraditions.com"
                    className="text-sm text-[var(--text-secondary)] hover:text-[var(--primary)] transition-colors"
                  >
                    info@gendamtraditions.com
                  </a>
                </div>
              </div>

              <div className="rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--border)] p-5 flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[var(--primary-light)] text-[var(--primary)] flex items-center justify-center shrink-0">
                  <Globe2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-[var(--primary)]">
                    {t.contact.focusLabel}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)]">{t.contact.focusValue}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-[var(--radius-lg)] bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-md)] p-6 sm:p-9">
            <h3 className="font-display text-2xl font-semibold text-[var(--primary)] mb-6">
              {t.contact.formHeading}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ct-name" className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                    {t.contact.nameLabel}
                  </label>
                  <input
                    id="ct-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.contact.namePlaceholder}
                    className="w-full px-4 py-2.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--background)]/40 text-sm focus:border-[var(--primary)] focus:bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="ct-email" className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                    {t.contact.emailFieldLabel}
                  </label>
                  <input
                    id="ct-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.contact.emailPlaceholder}
                    className="w-full px-4 py-2.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--background)]/40 text-sm focus:border-[var(--primary)] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ct-topic" className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                  {t.contact.topicLabel}
                </label>
                <select
                  id="ct-topic"
                  value={topicIndex}
                  onChange={(e) => setTopicIndex(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--background)]/40 text-sm focus:border-[var(--primary)] focus:bg-white"
                >
                  {t.contact.topics.map((topic, idx) => (
                    <option key={topic} value={idx}>
                      {topic}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ct-message" className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                  {t.contact.messageLabel}
                </label>
                <textarea
                  id="ct-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.contact.messagePlaceholder}
                  className="w-full px-4 py-2.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--background)]/40 text-sm focus:border-[var(--primary)] focus:bg-white resize-y"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-[var(--radius-sm)] bg-[var(--danger)]/10 border border-[var(--danger)]/35 px-4 py-3 text-sm text-[var(--danger)] flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="rounded-[var(--radius-sm)] bg-[var(--success)]/10 border border-[var(--success)]/35 px-4 py-3 text-sm text-[var(--success)] flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    {success.message} {t.contact.refLabel} <strong>{success.ref}</strong>
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[var(--primary)] text-white font-semibold text-sm sm:text-[15px] hover:bg-[var(--primary-dark)] transition-colors disabled:opacity-70 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t.contact.submittingButton}
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 text-[var(--secondary)]" />
                    {t.contact.submitButton}
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
