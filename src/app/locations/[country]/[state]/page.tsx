import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getCountries,
  getCitiesForState,
  getStatesForCountry,
  slugifyLocation,
} from "@/lib/location-seo";
import styles from "../../locations.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ country: string; state: string }> }): Promise<Metadata> {
  const { country, state } = await params;
  const countryName = getCountries().find((item) => slugifyLocation(item) === country);
  const stateName = countryName && getStatesForCountry(countryName).find((item) => slugifyLocation(item) === state);
  if (!countryName || !stateName) return { title: "Location not found" };
  return {
    title: `Gendam Learning in ${stateName}, ${countryName}`,
    description: `Explore online Gendam learning resources in ${stateName}, ${countryName}.`,
    alternates: { canonical: `https://gendam.rehas.in/locations/${country}/${state}` },
  };
}

export default async function StateLocations({ params }: { params: Promise<{ country: string; state: string }> }) {
  const { country, state } = await params;
  const countryName = getCountries().find((item) => slugifyLocation(item) === country);
  const stateName = countryName && getStatesForCountry(countryName).find((item) => slugifyLocation(item) === state);
  if (!countryName || !stateName) notFound();
  const cityList = getCitiesForState(countryName, stateName);
  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <p className={styles.eyebrow}>Province learning resources</p>
        <h1>Gendam learning in {stateName}</h1>
        <p>Choose a city for online Gendam learning resources.</p>
        <div className={styles.grid}>
          {cityList.map((item) => (
            <Link key={item.city} href={`/locations/${country}/${state}/${slugifyLocation(item.city)}`} className={styles.card}>
              {item.city}
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
