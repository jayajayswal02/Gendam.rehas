import React from "react";
import type { Metadata } from "next";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";
import { ComparisonSection } from "@/components/ComparisonSection";

export const metadata: Metadata = {
  title: "Comparison — Rehas Gendam",
  description:
    "Compare traditional Ilmu Gendam folklore with modern hypnosis, NLP, and psychological suggestion.",
};

export default function ComparisonPage() {
  return (
    <main>
      <PageBreadcrumb
        items={[{ label: "Comparison", labelHi: "तुलना" }]}
      />
      <ComparisonSection />
    </main>
  );
}
