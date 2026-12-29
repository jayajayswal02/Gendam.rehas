import Link from "next/link";
import type { Metadata } from "next";
import { getCountries, slugifyLocation } from "@/lib/location-seo";
import styles from "./locations.module.css";

export const metadata: Metadata = {
  title: "Gendam Learning Locations",
  description: "Explore online Gendam learning locations and Indonesian cultural resources.",
  alternates: { canonical: "https://gendam.rehas.in/locations" },
};

export default function LocationsPage() {
  const countries = getCountries();
  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <p className={styles.eyebrow}>Location learning resources</p>
        <h1>Gendam learning locations</h1>
        <p>Explore online educational resources by country, province and city.</p>
        <div className={styles.grid}>
          {countries.map((country) => (
            <Link key={country} href={`/locations/${slugifyLocation(country)}`} className={styles.card}>
              {country}
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
