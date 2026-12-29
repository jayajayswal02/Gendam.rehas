import type { Metadata } from "next";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";
import { TestimonialsSection } from "@/components/TestimonialsSection";

export const metadata: Metadata = {
  title: "Testimonials — Rehas Gendam",
  description:
    "Reader and researcher perspectives on Ilmu Gendam, cultural history, psychology, and evidence.",
};

export default function TestimonialsPage() {
  return (
    <main>
      <PageBreadcrumb
        items={[{ label: "Testimonials", labelHi: "पाठक अनुभव" }]}
      />
      <TestimonialsSection />
    </main>
  );
}
