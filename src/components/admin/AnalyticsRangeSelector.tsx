"use client";

import styles from "./AnalyticsRangeSelector.module.css";

type Range = "daily" | "weekly" | "monthly";

export function AnalyticsRangeSelector({
  value,
  onChange,
}: {
  value: Range;
  onChange: (range: Range) => void;
}) {
  return (
    <div className={styles.selector} aria-label="Analytics date range">
      {(["daily", "weekly", "monthly"] as Range[]).map((range) => (
        <button
          type="button"
          key={range}
          className={value === range ? styles.active : ""}
          onClick={() => onChange(range)}
        >
          {range === "daily" ? "Daily" : range === "weekly" ? "Weekly" : "Monthly"}
        </button>
      ))}
    </div>
  );
}
