import React from "react";
import type { Metadata } from "next";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";
import { ContactSection } from "@/components/ContactSection";

export const metadata: Metadata = {
  title: "Contact — Rehas Gendam",
  description:
    "Get in touch with the Rehas Gendam research and editorial team for cultural inquiries, feedback, or questions.",
};

export default function ContactPage() {
  return (
    <main>
      <PageBreadcrumb items={[{ label: "Contact", labelHi: "संपर्क" }]} />
      <ContactSection />
    </main>
  );
}
