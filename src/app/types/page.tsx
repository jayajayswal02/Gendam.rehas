import type { Metadata } from "next";
import { TypesIndexView } from "@/components/TypesIndexView";

export const metadata: Metadata = {
  title: "Types of Gendam — Broad Descriptions",
  description:
    "Explore five broad descriptions of Gendam: Traditional, Psychological, Energy, Attraction, and Distance Gendam.",
};

export default function TypesIndexPage() {
  return <TypesIndexView />;
}
