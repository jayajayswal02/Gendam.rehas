"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { useToast } from "@/components/admin/ui/ToastProvider";
import {
  contactSettingsDefaults,
  type ContactSettings,
} from "@/lib/lead-magnet";
import styles from "./ContactSettingsPage.module.css";

async function readError(response: Response, fallback: string): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string };
    return data.error || fallback;
  } catch {
    return fallback;
  }
}

export default function ContactSettingsPage() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<ContactSettings>(contactSettingsDefaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/contact-settings", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(await readError(response, "Settings could not be loaded."));
        return (await response.json()) as { settings: ContactSettings };
      })
      .then((data) => {
        if (active) setSettings(data.settings);
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(error instanceof Error ? error.message : "Settings could not be loaded.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const update = <K extends keyof ContactSettings>(key: K, value: ContactSettings[K]) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setLoadError("");
    try {
      const response = await fetch("/api/admin/contact-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!response.ok) {
        toast(await readError(response, "Contact settings could not be saved."), "error");
        return;
      }
      const data = (await response.json()) as { settings: ContactSettings };
      setSettings(data.settings);
      toast("Contact settings saved.", "success");
    } catch {
      toast("Contact settings could not be saved. Check your connection.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.loadingState} role="status">
        <span />
        Loading contact settings…
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <p className={styles.eyebrow}>Rehas Gendam · ADMINISTRATION</p>
        <h1>Contact Settings</h1>
        <p>Control visitor contact links and the lead enquiry popup.</p>
      </header>

      {loadError && <p className={styles.errorBanner} role="alert">{loadError}</p>}

      <form className={styles.form} onSubmit={save}>
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <h2>Phone / WhatsApp contact</h2>
            <p>Set the public phone number and WhatsApp message.</p>
          </div>
          <div className={styles.cardBody}>
            <label className={styles.field} htmlFor="contact-whatsapp-number">
              <span>International phone / WhatsApp number</span>
              <input
                id="contact-whatsapp-number"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                placeholder="+<country calling code><phone number>"
                value={settings.whatsappNumber}
                onChange={(event) => update("whatsappNumber", event.target.value)}
              />
              <small>Include the country calling code, for example with a leading +.</small>
            </label>
            <label className={styles.field} htmlFor="contact-whatsapp-message">
              <span>Default WhatsApp message</span>
              <textarea
                id="contact-whatsapp-message"
                rows={3}
                maxLength={300}
                value={settings.whatsappMessage}
                onChange={(event) => update("whatsappMessage", event.target.value)}
              />
              <small>{settings.whatsappMessage.length}/300 characters</small>
            </label>
            <Toggle
              checked={settings.whatsappEnabled}
              label="Show floating WhatsApp button"
              onChange={(checked) => update("whatsappEnabled", checked)}
            />
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <h2>Email contact</h2>
            <p>Visitors can use this address from the floating email button.</p>
          </div>
          <div className={styles.cardBody}>
            <label className={styles.field} htmlFor="contact-email">
              <span>Contact email address</span>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                maxLength={254}
                value={settings.email}
                onChange={(event) => update("email", event.target.value)}
              />
            </label>
            <Toggle
              checked={settings.emailEnabled}
              label="Show floating email button"
              onChange={(checked) => update("emailEnabled", checked)}
            />
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <h2>Lead enquiry popup</h2>
            <p>Keep the popup disabled until a service and contact workflow are ready.</p>
          </div>
          <div className={styles.cardBody}>
            <Toggle
              checked={settings.popupEnabled}
              label="Enable the public lead enquiry popup"
              onChange={(checked) => update("popupEnabled", checked)}
            />
            <label className={styles.field} htmlFor="contact-popup-delay">
              <span>Popup delay</span>
              <div className={styles.delayInput}>
                <input
                  id="contact-popup-delay"
                  type="number"
                  min={5}
                  max={3600}
                  step={1}
                  required
                  value={settings.popupDelaySeconds}
                  onChange={(event) =>
                    update("popupDelaySeconds", Number(event.target.value))
                  }
                />
                <span>seconds</span>
              </div>
              <small>Choose at least 5 seconds; longer delays are less disruptive.</small>
            </label>
          </div>
        </section>

        <div className={styles.saveRow}>
          <button type="submit" className={styles.saveButton} disabled={saving}>
            <Save aria-hidden="true" />
            {saving ? "Saving…" : "Save contact settings"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Toggle({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className={styles.toggle}>
      <span>{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}
