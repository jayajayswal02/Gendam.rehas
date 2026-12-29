import React from "react";
import type { Metadata } from "next";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";
import { FaqSection } from "@/components/FaqSection";
import { getPublicFaqs } from "@/lib/faq";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FAQ — Rehas Gendam",
  description:
    "Frequently asked questions about Ilmu Gendam, Javanese spiritual traditions, psychological suggestion, and situational awareness.",
};

export default async function FaqPage() {
  const faqs = await getPublicFaqs();

  return (
    <main>
      <PageBreadcrumb items={[{ label: "FAQ", labelHi: "सामान्य प्रश्न" }]} />
      <FaqSection faqs={faqs} />
    </main>
  );
}
