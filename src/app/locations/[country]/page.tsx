import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCountries, getStatesForCountry, slugifyLocation } from "@/lib/location-seo";
import styles from "../locations.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ country: string }> }): Promise<Metadata> {
  const { country } = await params;
  const name = getCountries().find((item) => slugifyLocation(item) === country);
  if (!name) return { title: "Location not found" };
  return {
    title: `Gendam Learning in ${name}`,
    description: `Explore online Gendam learning resources and cultural education in ${name}.`,
    alternates: { canonical: `https://gendam.rehas.in/locations/${country}` },
  };
}

export default async function CountryLocations({ params }: { params: Promise<{ country: string }> }) {
  const { country } = await params;
  const name = getCountries().find((item) => slugifyLocation(item) === country);
  if (!name) notFound();
  const states = getStatesForCountry(name);
  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <p className={styles.eyebrow}>Country learning resources</p>
        <h1>Gendam learning in {name}</h1>
        <p>Choose a province or state to explore online Gendam education.</p>
        <div className={styles.grid}>
          {states.map((state) => (
            <Link key={state} href={`/locations/${country}/${slugifyLocation(state)}`} className={styles.card}>
              {state}
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
