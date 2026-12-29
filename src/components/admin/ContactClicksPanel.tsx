"use client";

import { useEffect, useState } from "react";
import { Mail, MessageCircle } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";
import styles from "./ContactClicksPanel.module.css";

interface ContactClick {
  id: number;
  click_type: "WHATSAPP" | "EMAIL";
  ip_address: string;
  browser: string;
  device_type: string;
  path: string;
  created_at: string;
}

type Range = "today" | "weekly" | "monthly" | "all";

export function ContactClicksPanel() {
  const [range, setRange] = useState<Range>("weekly");
  const [clicks, setClicks] = useState<ContactClick[]>([]);
  const [summary, setSummary] = useState({ total: 0, whatsapp: 0, email: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    fetch(`/api/admin/contact-clicks?range=${range}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load contact clicks.");
        return data;
      })
      .then((data) => {
        if (!active) return;
        setClicks(data.clicks || []);
        setSummary(data.summary || { total: 0, whatsapp: 0, email: 0 });
      })
      .catch((reason) => {
        if (active) setError(reason instanceof Error ? reason.message : "Unable to load contact clicks.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range]);

  return (
    <section className={styles.panel}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Quick contact activity</p>
          <h2>WhatsApp & email clicks</h2>
          <p>Track public WhatsApp and email contact actions by device and browser.</p>
        </div>
        <div className={styles.filters} aria-label="Contact click date range">
          {(["today", "weekly", "monthly", "all"] as Range[]).map((value) => (
            <button
              type="button"
              key={value}
              className={range === value ? styles.active : ""}
              onClick={() => setRange(value)}
            >
              {value === "today"
                ? "Today"
                : value === "weekly"
                  ? "Weekly"
                  : value === "monthly"
                    ? "Monthly"
                    : "All"}
            </button>
          ))}
        </div>
      </header>

      <div className={styles.summary}>
        <div><span>Total clicks</span><strong>{summary.total}</strong></div>
        <div><span><MessageCircle size={15} /> WhatsApp</span><strong>{summary.whatsapp}</strong></div>
        <div><span><Mail size={15} /> Email</span><strong>{summary.email}</strong></div>
      </div>

      {error ? (
        <p role="alert" className={styles.error}>{error}</p>
      ) : loading ? (
        <p className={styles.loading}>Loading contact clicks…</p>
      ) : clicks.length === 0 ? (
        <p className={styles.empty}>No contact clicks found for this range.</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Type</th>
                <th>IP address</th>
                <th>Browser</th>
                <th>Device</th>
                <th>Page</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              {clicks.map((click) => (
                <tr key={click.id}>
                  <td>
                    <span className={click.click_type === "WHATSAPP" ? styles.whatsapp : styles.email}>
                      {click.click_type === "WHATSAPP" ? <MessageCircle size={14} /> : <Mail size={14} />}
                      {click.click_type === "WHATSAPP" ? "WhatsApp" : "Email"}
                    </span>
                  </td>
                  <td>{click.ip_address || "Unavailable"}</td>
                  <td>{click.browser || "Other"}</td>
                  <td><span className={styles.device}>{click.device_type || "unknown"}</span></td>
                  <td><code>{click.path || "/"}</code></td>
                  <td>{formatRelativeTime(click.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
