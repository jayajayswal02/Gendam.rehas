import type { Metadata } from "next";
import { LegalPageView } from "@/components/LegalPageView";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms of use for Rehas Gendam (Ilmu Gendam).",
};

export default function TermsPage() {
  return <LegalPageView kind="terms" />;
}
