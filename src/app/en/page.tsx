import React from "react";
import type { Metadata } from "next";
import HomePage from "../page";

export const metadata: Metadata = {
  title: "Rehas Gendam — Discover the Mysteries of Ilmu Gendam",
  description:
    "Explore traditional Indonesian mysticism, Javanese spiritual traditions, and the modern psychology of suggestion in English.",
};

export default function EnglishHomePage() {
  return <HomePage />;
}
