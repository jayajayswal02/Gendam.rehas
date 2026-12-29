import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GENDAM_TYPES } from "@/lib/gendam-data";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";
import { TypeDetailView } from "@/components/TypeDetailView";

const HINDI_TYPE_NAMES: Record<string, string> = {
  "traditional-gendam": "पारंपरिक गेंडम",
  "psychological-gendam": "मनोवैज्ञानिक गेंडम",
  "energy-gendam": "ऊर्जा गेंडम",
  "attraction-gendam": "आकर्षण गेंडम",
  "distance-gendam": "दूरी गेंडम",
};

export async function generateStaticParams() {
  return GENDAM_TYPES.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = GENDAM_TYPES.find((t) => t.slug === slug);
  if (!item) return { title: "Type Not Found" };
  return {
    title: `${item.title} — Ilmu Gendam Overview`,
    description: `${item.title}: ${item.subtitle} ${item.shortDescription}`,
  };
}

export default async function TypeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = GENDAM_TYPES.find((t) => t.slug === slug);
  if (!item) notFound();
  return (
    <main>
      <PageBreadcrumb
        items={[
          { label: "Types of Gendam", labelHi: "गेंडम के प्रकार", href: "/types" },
          {
            label: item.title,
            labelHi: HINDI_TYPE_NAMES[item.slug] ?? item.title,
          },
        ]}
      />
      <TypeDetailView slug={slug} />
    </main>
  );
}
