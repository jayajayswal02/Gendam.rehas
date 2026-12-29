import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { Playfair_Display, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import { LanguageProvider, type Language } from "@/components/LanguageProvider";
import { PublicChrome } from "@/components/PublicChrome";
import { LIVE_SITE_URL } from "@/lib/site-url";

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-devanagari",
  display: "swap",
});

const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || LIVE_SITE_URL;

export const metadata: Metadata = {
  ...(configuredSiteUrl ? { metadataBase: new URL(configuredSiteUrl) } : {}),
  verification: {
    google: "uYJ1oovO6crLF5RSrHE6fgIOcd48-doCUZQlPBhUhLQ",
  },
  title: {
    default: "Rehas Gendam — Discover the Mysteries of Ilmu Gendam",
    template: "%s | Rehas Gendam — Ilmu Gendam",
  },
  description:
    "Explore traditional Indonesian mysticism, Javanese spiritual traditions, and the modern psychology of suggestion surrounding Gendam (Ilmu Gendam).",
  keywords: [
    "Gendam",
    "Ilmu Gendam",
    "Gendam Traditions",
    "Gendam Beliefs",
    "Indonesian Mysticism",
    "Javanese Spiritual Traditions",
    "Tenaga Dalam",
    "Niat",
    "Psychology and Suggestion",
  ],
  openGraph: {
    title: "Rehas Gendam — Discover the Mysteries of Ilmu Gendam",
    description:
      "Explore Traditional Indonesian Mysticism, Spiritual Beliefs and Psychological Influence — available in English and Hindi.",
    type: "website",
    locale: "en_US",
    siteName: "Rehas Gendam",
    url: LIVE_SITE_URL,
    images: [
      {
        url: `${LIVE_SITE_URL}/og-image.webp`,
        width: 1200,
        height: 630,
        alt: "Rehas Gendam — Ilmu Gendam",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rehas Gendam — Discover the Mysteries of Ilmu Gendam",
    description:
      "Explore Traditional Indonesian Mysticism, Spiritual Beliefs and Psychological Influence — available in English and Hindi.",
    images: [`${LIVE_SITE_URL}/og-image.webp`],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headerStore = await headers();
  const cookieStore = await cookies();
  const headerLang = headerStore.get("x-gendam-lang");
  const rawLang = headerLang ?? cookieStore.get("gendam-lang")?.value;
  const initialLang: Language = rawLang === "hi" ? "hi" : "en";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Rehas Gendam — Ilmu Gendam",
    inLanguage: ["en", "hi"],
    description:
      "Educational resource exploring Gendam (Ilmu Gendam), traditional Indonesian mysticism, Javanese spiritual beliefs, and the modern psychology of suggestion.",
  };

  return (
    <html
      lang={initialLang}
      data-lang={initialLang}
      className={`${playfairDisplay.variable} ${notoSansDevanagari.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[var(--background)] text-[var(--text-primary)] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LanguageProvider initialLang={initialLang}>
          <PublicChrome>{children}</PublicChrome>
        </LanguageProvider>
      </body>
    </html>
  );
}
