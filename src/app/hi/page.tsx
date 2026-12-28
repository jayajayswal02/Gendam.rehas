import React from "react";
import type { Metadata } from "next";
import HomePage from "../page";

export const metadata: Metadata = {
  title: "गेंडम — इल्मु गेंडम के रहस्यों को जानें",
  description:
    "पारंपरिक इंडोनेशियाई रहस्यवाद, जावानीस आध्यात्मिक परंपराओं और मनोवैज्ञानिक प्रभाव को शुद्ध हिन्दी में जानें।",
};

export default function HindiHomePage() {
  return <HomePage />;
}
