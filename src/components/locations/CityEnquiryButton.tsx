"use client";

import { ArrowRight } from "lucide-react";

export function CityEnquiryButton({
  className,
  label = "Ask about online learning",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        const target = window as typeof window & {
          __rehasOpenEnquiry?: boolean;
        };
        target.__rehasOpenEnquiry = true;
        window.dispatchEvent(new CustomEvent("rehas-open-enquiry"));
      }}
    >
      {label}
      <ArrowRight size={18} aria-hidden="true" />
    </button>
  );
}
