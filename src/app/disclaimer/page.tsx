import type { Metadata } from "next";
import { LegalPageView } from "@/components/LegalPageView";

export const metadata: Metadata = {
  title: "Educational Disclaimer",
  description: "Distinction between traditional Indonesian beliefs and modern psychology.",
};

export default function DisclaimerPage() {
  return <LegalPageView kind="disclaimer" />;
}
