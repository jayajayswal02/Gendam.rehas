"use client";

import React from "react";
import { cn } from "@/lib/utils";

/* Button */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "secondary" | "outline" | "ghost" | "danger" | "gold";
  size?: "sm" | "md" | "lg" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "md", ...props }, ref) => {
    const variants: Record<string, string> = {
      default:
        "bg-[#3B075B] text-white hover:bg-[#64108A] shadow-sm focus-visible:ring-[#64108A]",
      secondary:
        "bg-[#64108A]/10 text-[#3B075B] hover:bg-[#64108A]/20 focus-visible:ring-[#64108A]",
      gold:
        "bg-[#D9AD55] text-[#21152B] hover:bg-[#e3bd6f] shadow-sm font-semibold focus-visible:ring-[#D9AD55]",
      outline:
        "border border-[#E5DDEE] bg-white text-[#21152B] hover:bg-[#F8F5FC] hover:border-[#64108A]/40",
      ghost: "text-[#21152B] hover:bg-[#64108A]/10 hover:text-[#3B075B]",
      danger: "bg-red-600 text-white hover:bg-red-700 shadow-sm focus-visible:ring-red-500",
    };
    const sizes: Record<string, string> = {
      sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
      md: "h-9 px-4 text-sm rounded-lg gap-2",
      lg: "h-11 px-6 text-sm rounded-xl gap-2",
      icon: "h-9 w-9 rounded-lg justify-center",
    };
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center font-medium transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 whitespace-nowrap",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

/* Card */
export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#E5DDEE] bg-white shadow-[0_2px_12px_rgba(59,7,91,0.04)]",
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-5 py-4 border-b border-[#EFEAF5]", className)} {...props} />;
}

export function CardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("text-base font-semibold text-[#21152B] font-sans", className)}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-xs text-[#6C5F78] mt-0.5", className)} {...props} />;
}

export function CardContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5", className)} {...props} />;
}

/* Badge */
export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "success" | "warning" | "danger" | "info" | "gold" | "outline";
}) {
  const styles: Record<string, string> = {
    default: "bg-[#3B075B]/10 text-[#3B075B] border-[#3B075B]/20",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-700 border-amber-200",
    danger: "bg-red-50 text-red-700 border-red-200",
    info: "bg-blue-50 text-blue-700 border-blue-200",
    gold: "bg-[#D9AD55]/20 text-[#5C410A] border-[#D9AD55]/50",
    outline: "bg-white text-[#6C5F78] border-[#E5DDEE]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}

/* Input, Select, Textarea, Label */
export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "w-full h-10 px-3.5 rounded-lg border border-[#E5DDEE] bg-white text-sm text-[#21152B] placeholder:text-[#9A8FA6] transition-colors focus:outline-none focus:border-[#64108A] focus:ring-2 focus:ring-[#64108A]/15 disabled:opacity-60",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDEE] bg-white text-sm text-[#21152B] placeholder:text-[#9A8FA6] transition-colors focus:outline-none focus:border-[#64108A] focus:ring-2 focus:ring-[#64108A]/15 resize-y disabled:opacity-60",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "w-full h-10 px-3 rounded-lg border border-[#E5DDEE] bg-white text-sm text-[#21152B] transition-colors focus:outline-none focus:border-[#64108A] focus:ring-2 focus:ring-[#64108A]/15 disabled:opacity-60",
      className
    )}
    {...props}
  />
));
Select.displayName = "Select";

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("block text-xs font-semibold text-[#21152B] mb-1.5", className)}
      {...props}
    />
  );
}

/* Modal Dialog */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  maxWidth = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-[#21152B]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={cn(
          "w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-[#E5DDEE] shadow-2xl",
          maxWidth
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#EFEAF5] bg-[#F8F5FC]/60 flex items-start justify-between gap-4 sticky top-0 z-10 backdrop-blur-sm">
          <div>
            <h3 className="text-lg font-semibold text-[#3B075B] font-sans">{title}</h3>
            {description && <p className="text-xs text-[#6C5F78] mt-0.5">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg hover:bg-[#3B075B]/10 text-[#6C5F78] hover:text-[#3B075B] flex items-center justify-center cursor-pointer text-lg leading-none"
          >
            ×
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

/* Confirmation Dialog */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Confirm Delete",
  description = "This action cannot be undone. Are you sure you want to proceed?",
  confirmLabel = "Delete",
  loading = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  confirmLabel?: string;
  loading?: boolean;
}) {
  return (
    <Dialog open={open} onClose={onClose} title={title} description={description} maxWidth="max-w-md">
      <div className="flex items-center justify-end gap-2.5 pt-2">
        <Button variant="outline" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={loading}>
          {loading ? "Processing..." : confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}

/* Table */
export function TableWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[680px]">{children}</table>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-[#EAE2F3]", className)} />;
}
