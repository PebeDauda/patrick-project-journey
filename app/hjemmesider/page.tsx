import type { Metadata } from "next";
import websitesContent from "../../content/websites.json";
import type { Locale } from "../types";
import { sanityFetch } from "../sanity/live";
import { websitesQuery } from "../sanity/queries";
import Websites, { type Website } from "./websites";

const title = "Hjemmesider og projekter | NeuroDevergents";
const description = "Alle projekter fra Patrick Bennett og NeuroDevergents: Ink & Art, Team Nord, WOBS, NEURO, Portfolio, Project Journey og værkstedet bag.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/hjemmesider" },
  openGraph: { type: "website", url: "/hjemmesider", title, description, locale: "da_DK", images: [{ url: "/assets/deling.jpg", width: 1200, height: 630, alt: "NeuroDevergents: Idéer skal mærkes." }] },
};

// Bevar Sanitys indhold, men brug samme rækkefølge som i menuen.
const order = new Map(websitesContent.map(({ id, index }) => [id, Number(index)]));
const position = (site: Website) => order.get(site.id) ?? Infinity;
const byLocale = (websites: Website[]): Record<Locale, Website[]> => ({
  da: websites.filter((site) => site.locale === "da").sort((a, b) => position(a) - position(b)),
  en: websites.filter((site) => site.locale === "en").sort((a, b) => position(a) - position(b)),
});

// Samme mønster som projekterne: Sanity først, og det indbyggede indhold, hvis et sprog mangler.
async function loadWebsites() {
  try {
    const { data } = await sanityFetch({ query: websitesQuery });
    const fromSanity = byLocale((data ?? []) as Website[]);
    // En liste i Sanity bruges kun, hvis den rummer alle siderne. Ellers ville nogle forsvinde.
    const ids = (websitesContent as Website[]).map((site) => site.id);
    if (ids.every((id) => fromSanity.da.some((site) => site.id === id) && fromSanity.en.some((site) => site.id === id))) return fromSanity;
  } catch {
    // Sanity utilgængelig: det indbyggede indhold bruges.
  }
  return byLocale(websitesContent as Website[]);
}

export default async function Page() {
  return <Websites websites={await loadWebsites()} />;
}
