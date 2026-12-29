import React from "react";
import type { Metadata } from "next";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";
import { SciencePsychologySection } from "@/components/SciencePsychologySection";

export const metadata: Metadata = {
  title: "Science & Psychology — Rehas Gendam",
  description:
    "The cognitive science, attentional framing, and psychology behind suggestion and social influence.",
};

export default function PsychologyPage() {
  return (
    <main>
      <PageBreadcrumb
        items={[{ label: "Psychology", labelHi: "मनोविज्ञान" }]}
      />
      <SciencePsychologySection />
    </main>
  );
}
