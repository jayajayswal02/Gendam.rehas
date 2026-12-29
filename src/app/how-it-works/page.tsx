import React from "react";
import type { Metadata } from "next";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";
import { HowItWorksSection } from "@/components/HowItWorksSection";

export const metadata: Metadata = {
  title: "How Gendam Works — Rehas Gendam",
  description:
    "Understand the mechanisms of attention, suggestion, and rapid rapport behind Ilmu Gendam.",
};

export default function HowItWorksPage() {
  return (
    <main>
      <PageBreadcrumb
        items={[{ label: "How It Works", labelHi: "यह कैसे काम करता है" }]}
      />
      <HowItWorksSection />
    </main>
  );
}
