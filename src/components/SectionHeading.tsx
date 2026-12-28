import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  eyebrow?: string;
  description?: string;
  titleId?: string;
  align?: "center" | "start";
  tone?: "light" | "dark";
  className?: string;
  children?: ReactNode;
}

export function SectionHeading({
  title,
  eyebrow,
  description,
  titleId,
  align = "center",
  tone = "light",
  className,
  children,
}: SectionHeadingProps) {
  const centered = align === "center";
  const dark = tone === "dark";

  return (
    <header className={cn("w-full", centered ? "text-center" : "text-left", className)}>
      {eyebrow && (
        <p
          className={cn(
            "mb-2 text-xs font-semibold uppercase tracking-[0.18em]",
            dark ? "text-[var(--secondary)]" : "text-[var(--primary)]"
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        id={titleId}
        className={cn(
          "font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-tight text-balance",
          dark ? "text-white" : "text-[var(--primary)]"
        )}
      >
        {title}
      </h2>
      <span
        aria-hidden="true"
        className={cn(
          "my-4 block h-[3px] w-16 rounded-full",
          centered && "mx-auto",
          "bg-[var(--secondary)]"
        )}
      />
      {description && (
        <p className={cn("text-base sm:text-lg leading-relaxed", dark ? "text-white/85" : "text-[var(--text-secondary)]")}>
          {description}
        </p>
      )}
      {children && <div className="mt-5">{children}</div>}
    </header>
  );
}
