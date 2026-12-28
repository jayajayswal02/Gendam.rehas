import type { Metadata } from "next";
import { LegalPageView } from "@/components/LegalPageView";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy practices for GENDAM (Ilmu Gendam).",
};

export default function PrivacyPolicyPage() {
  return <LegalPageView kind="privacy" />;
}
