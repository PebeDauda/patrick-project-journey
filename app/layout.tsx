import type { Metadata } from "next";
import "./globals.css";
import "./experience.css";
import "./kinetic.css";
import "./launch.css";
import "./film/film.css";
import { draftMode } from "next/headers";
import { VisualEditing } from "next-sanity/visual-editing";

import {
  defaultDesignSettings,
  isValidFontPairing,
  isValidPalette,
} from "./design-settings";
import { SanityLive, sanityFetch } from "./sanity/live";
import { designSettingsQuery } from "./sanity/queries";

const title = "NeuroDevergents | Idéer skal mærkes";
const description = "Et levende univers af projekter, mennesker og forbindelser. Patrick Bennett viser arbejdet bag NeuroDevergents, fra første spørgsmål til færdig løsning.";

export const metadata: Metadata = {
  metadataBase: new URL("https://neurodevergents.pages.dev"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: "NeuroDevergents", title, description, locale: "da_DK", images: [{ url: "/assets/deling.jpg", width: 1200, height: 630, alt: "NeuroDevergents: Idéer skal mærkes." }] },
  twitter: { card: "summary_large_image" },
};

async function loadDesignSettings() {
  try {
    const {data} = await sanityFetch({query: designSettingsQuery});
    if (data) {
      return {
        palette: isValidPalette(data.palette) ? data.palette : defaultDesignSettings.palette,
        fontPairing: isValidFontPairing(data.fontPairing)
          ? data.fontPairing
          : defaultDesignSettings.fontPairing,
      };
    }
  } catch {
    // Sanity utilgængelig — siden bruger de indbyggede designindstillinger.
  }

  return defaultDesignSettings;
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const {isEnabled: isDraftMode} = await draftMode();
  const {palette, fontPairing} = await loadDesignSettings();

  return (
    <html lang="da" suppressHydrationWarning data-theme="dark" data-palette={palette} data-font={fontPairing}>
      <body className="antialiased">
        {/* Skrifterne hentes med det samme, så overskriften ikke først står i en forkert skrift. */}
        <link rel="preload" as="font" type="font/ttf" href="/assets/fonts/barlow-condensed-600.ttf" crossOrigin="anonymous" />
        <link rel="preload" as="font" type="font/ttf" href="/assets/fonts/manrope-400.ttf" crossOrigin="anonymous" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        {children}
        {/* Holder indhold hentet med sanityFetch opdateret uden genindlæsning. */}
        <SanityLive />
        {/* Klik-til-redigering. Kun i draft mode, så almindelige besøgende ikke påvirkes. */}
        {isDraftMode && <VisualEditing />}
      </body>
    </html>
  );
}
