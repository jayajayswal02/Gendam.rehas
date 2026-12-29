import React from "react";
import type { Metadata } from "next";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";
import { PractitionerClaimsSection } from "@/components/PractitionerClaimsSection";

export const metadata: Metadata = {
  title: "Practitioner Claims — Rehas Gendam",
  description:
    "Examining traditional practitioner claims about Ilmu Gendam through cultural and critical perspectives.",
};

export default function ClaimsPage() {
  return (
    <main>
      <PageBreadcrumb
        items={[{ label: "Claims", labelHi: "दावे" }]}
      />
      <PractitionerClaimsSection />
    </main>
  );
}
