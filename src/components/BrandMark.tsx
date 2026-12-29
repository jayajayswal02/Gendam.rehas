import React from "react";

export function BrandMark({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <span
      className={className}
      aria-hidden="true"
      style={{ display: "inline-flex", borderRadius: "9999px", background: "#ffffff", overflow: "hidden" }}
    >
      <img
        src="/logohalf.svg"
        className="h-full w-full object-contain rounded-full"
        alt=""
        draggable="false"
      />
    </span>
  );
}
