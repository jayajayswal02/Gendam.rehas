import type { Metadata } from "next";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";
import { TypesIndexView } from "@/components/TypesIndexView";

export const metadata: Metadata = {
  title: "Types of Gendam — Broad Descriptions",
  description:
    "Explore five broad descriptions of Gendam: Traditional, Psychological, Energy, Attraction, and Distance Gendam.",
};

export default function TypesIndexPage() {
  return (
    <main>
      <PageBreadcrumb
        items={[{ label: "Types of Gendam", labelHi: "गेंडम के प्रकार" }]}
      />
      <TypesIndexView />
    </main>
  );
}
