import React from "react";

export function BrandMark({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="21" stroke="#D8B878" strokeWidth="1.4" />
      <circle cx="24" cy="24" r="16.5" stroke="#D8B878" strokeWidth="0.8" strokeDasharray="2 3" opacity="0.7" />
      {/* Stylized Javanese Gunungan / Focused Awareness Eye */}
      <path
        d="M9 24C14 16.5 34 16.5 39 24C34 31.5 14 31.5 9 24Z"
        stroke="#D8B878"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="24" r="5.5" stroke="#F7EBD4" strokeWidth="1.3" />
      <circle cx="24" cy="24" r="2.6" fill="#D8B878" />
    </svg>
  );
}
