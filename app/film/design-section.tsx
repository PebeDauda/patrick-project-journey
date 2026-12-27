"use client";

import { useEffect, useRef, useState } from "react";
import { Arrow } from "../journey-experience";
import type { Locale } from "../types";
import { MAIL, mailTo } from "../kontakt";
import Klip from "./klip";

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
  const [selected, select] = useState(0);
  const [auto, setAuto] = useState(false);
  const stage = useRef<HTMLDivElement>(null), chosen = useRef(false);

  // Skærmen bladrer selv videre, indtil man vælger noget.
  useEffect(() => {
    if (!stage.current) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const view = new IntersectionObserver(([entry]) => setAuto(entry.isIntersecting && !reduced.matches && !chosen.current), { threshold: 0.35 });
    view.observe(stage.current);
    return () => view.disconnect();
  }, []);
  useEffect(() => {
    if (!auto) return;
    const timer = setTimeout(() => select((selected + 1) % services.length), 7000);
    return () => clearTimeout(timer);
  }, [auto, selected]);
  const pick = (i: number) => { chosen.current = true; setAuto(false); select(i); };
  const da = locale === "da";
  return (
    <section id="design" className="design-section" aria-labelledby="design-title">
      <div className="design-intro">
        <h2 id="design-title">{da ? "Hjemmesidedesign" : "Website design"}</h2>
        <p>{da ? "Jeg designer og bygger hjemmesider, der bevæger sig." : "I design and build websites that move."}</p>
      </div>
      <div className="design-stage" ref={stage}>
        <figure className="design-screen">
          <div className="clip-screen">
            {services.map(({ site, number }, i) => (
              <div key={site + number} data-on={selected === i}>
                <Klip site={site} number={number} active={selected === i} />
              </div>
            ))}
          </div>
          <figcaption>{services[selected].name}</figcaption>
        </figure>
        <fieldset className="design-options" data-auto={auto}>
          <legend className="sr-only">{da ? "Vælg en ydelse" : "Choose a service"}</legend>
          {services.map((service, i) => {
            const [title, description] = service[locale];
            return (
              <label key={service.site + service.number}>
                <input type="radio" name="design-service" value={i} checked={selected === i} onChange={() => pick(i)} onClick={() => pick(i)} />
                <span><strong>{title}</strong>{description}</span>
              </label>
            );
          })}
        </fieldset>
      </div>
      <div className="design-links">
        <a href="/hjemmesider">{da ? "Se alle hjemmesider" : "See all websites"}<Arrow /></a>
        <a href={mailTo(locale)}>{da ? "Skriv til mig" : "Write to me"}<Arrow /></a>
        <p>{da ? "Vil du hyre mig? Fortæl kort om dit projekt på" : "Want to hire me? Tell me briefly about your project at"} <a href={mailTo(locale)}>{MAIL}</a></p>
      </div>
    </section>
  );
}
