import React from "react";
import type { Metadata } from "next";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";
import { WhatIsGendamSection } from "@/components/WhatIsGendamSection";

export const metadata: Metadata = {
  title: "What Is Gendam? — Rehas Gendam",
  description:
    "Explore the meaning, cultural origins, and Javanese spiritual context of Ilmu Gendam.",
};

export default function WhatIsGendamPage() {
  return (
    <main>
      <PageBreadcrumb
        items={[{ label: "What Is Gendam", labelHi: "गेंडम क्या है" }]}
      />
      <WhatIsGendamSection />
    </main>
  );
}
