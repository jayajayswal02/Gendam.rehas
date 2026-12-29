import { cities } from "@/lib/cities";

export interface LocationCity {
  city: string;
  state: string;
  country: string;
}

export const slugifyLocation = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const indonesiaCities: LocationCity[] = cities.filter(
  (item) => item.country === "Indonesia",
);

export const allLocationCities: LocationCity[] = cities;

export const getCountries = () =>
  [...new Set(cities.map((item) => item.country))].sort();

export const getStatesForCountry = (country: string) =>
  [...new Set(cities.filter((item) => item.country === country).map((item) => item.state))].sort();

export const getCitiesForState = (country: string, state: string) =>
  cities.filter((item) => item.country === country && item.state === state);

export const findLocation = (countrySlug: string, stateSlug: string, citySlug: string) =>
  allLocationCities.find(
    (item) =>
      slugifyLocation(item.country) === countrySlug &&
      slugifyLocation(item.state) === stateSlug &&
      slugifyLocation(item.city) === citySlug,
  );

export const locationPath = (item: LocationCity) =>
  `/locations/${slugifyLocation(item.country)}/${slugifyLocation(item.state)}/${slugifyLocation(item.city)}`;
