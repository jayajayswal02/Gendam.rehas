import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GENDAM_TYPES } from "@/lib/gendam-data";
import { TypeDetailView } from "@/components/TypeDetailView";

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
  if (!GENDAM_TYPES.some((t) => t.slug === slug)) notFound();
  return <TypeDetailView slug={slug} />;
}
