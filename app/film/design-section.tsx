/* eslint-disable @next/next/no-html-link-for-pages -- fuld indlæsning giver browserens egen bløde overgang mellem siderne */
import { Arrow } from "../journey-experience";
import type { Locale } from "../types";
import { MAIL, mailTo } from "../kontakt";
import Klip from "./klip";
import ShowcaseSection from "./showcase-section";

const services = [
  {
    site: "teamnord", number: 1, name: "Team Nord",
    da: ["Design fra bunden", "Jeg tegner sidens struktur og vælger skrift, farver og billeder."],
    en: ["Design from scratch", "I plan the site structure and choose type, colours and images."],
  },
  {
    site: "ink-art", number: 1, name: "Ink & Art",
    da: ["Film og bevægelse", "Jeg bruger korte film og lader bevægelser følge din scroll."],
    en: ["Film and motion", "I combine short films with motion that follows your scroll."],
  },
  {
    site: "ink-art", number: 2, name: "Ink & Art",
    da: ["Booking og funktioner", "Jeg bygger vejen fra valg af ydelse til en ledig tid."],
    en: ["Booking and features", "I build the steps from choosing a service to finding an available time."],
  },
  {
    site: "portfolio", number: 1, name: "Portfolio",
    da: ["Klar til Google, mobil og to sprog", "Jeg tilpasser siden til mobilen og sætter søgetitler op på dansk og engelsk."],
    en: ["Ready for Google, mobile and two languages", "I adapt the layout for phones and set up search titles in Danish and English."],
  },
];

export default function DesignSection({ locale }: { locale: Locale }) {
  const da = locale === "da";
  return (
    <ShowcaseSection id="design" title={da ? "Hjemmesidedesign" : "Website design"}
      intro={da ? "Jeg designer og bygger hjemmesider, der bevæger sig." : "I design and build websites that move."}
      legend={da ? "Vælg en ydelse" : "Choose a service"}
      items={services.map((service) => ({
        key: service.site + service.number, name: service.name, title: service[locale][0], text: service[locale][1],
        screen: (active) => <Klip site={service.site} number={service.number} active={active} />,
      }))}
      links={() => <>
        <a href="/hjemmesider">{da ? "Se alle hjemmesider" : "See all websites"}<Arrow /></a>
        <a href={mailTo(locale)}>{da ? "Skriv til mig" : "Write to me"}<Arrow /></a>
        <p>{da ? "Vil du hyre mig? Fortæl kort om dit projekt på" : "Want to hire me? Tell me briefly about your project at"} <a href={mailTo(locale)}>{MAIL}</a></p>
      </>} />
  );
}
