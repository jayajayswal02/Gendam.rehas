import React from "react";
import { ContentManager } from "@/components/admin/ContentManager";

export default function AdminHindiContentPage() {
  return (
    <ContentManager
      fixedLang="hi"
      heading="Hindi Content (हिन्दी सामग्री)"
      subheading="Dedicated workspace for managing pure Devanagari Hindi articles, pages, and services."
    />
  );
}
