"use client";
/* eslint-disable @next/next/no-html-link-for-pages -- fuld indlæsning giver browserens egen bløde overgang mellem siderne */

import { useEffect, useRef, useState } from "react";
import Klip, { counts } from "../film/klip";
import Film from "../film/film";
import { pinned } from "../film/tid";
import { Arrow } from "../journey-experience";
import ContactLinks from "../kontaktlinks";
import KineticNavigation from "../kinetic-navigation";
import type { Locale } from "../types";
import { useLocale } from "../use-locale";

export type Website = {
  locale: Locale;
  id: string;
  index: string;
  name: string;
  state: "live" | "building";
  url: string;
  text: string;
  next?: string;
  link: string;
  /** Skærmbilleder fra Sanity. Uden dem bruges de lokale i public/assets/sider/. */
  screenshots?: string[] | null;
};

const copy = {
  da: { titleA: "Hjemmesider,", titleB: "jeg bygger.", intro: "Hver side begyndte som en historie, nogen ville fortælle. Nogle er ude i verden. Andre er midt i første kapitel.", live: "Live", building: "Under opbygning", next: "Næste skridt", shot: "Skærmbillede af", bench: "På værkstedet", benchText: "Mine andre projekter: apps og værktøjer. Tryk på et navn med pil for at læse mere.", back: "Tilbage til rejsen", list: "Hjemmesider" },
  en: { titleA: "Websites", titleB: "I build.", intro: "Every site began as a story someone wanted to tell. Some are out in the world. Others are still in their first chapter.", live: "Live", building: "In progress", next: "Next step", shot: "Screenshot of", bench: "In the workshop", benchText: "My other projects: apps and tools. Choose a name with an arrow to read more.", back: "Back to the journey", list: "Websites" },
};

const workshop: Record<Locale, [string, string, string, string?][]> = {
  da: [
    ["NEURO Ring", "En privat iPhone-app, der henter målinger direkte fra en smartring og forklarer dem.", "I brug", "neuro-ring"],
    ["WOBS til Claude Desktop", "Motoren bag WOBS: en guidet samtale, der samler kandidatens egne erfaringer.", "Under udvikling", "wobs"],
    ["NEURO-appen", "En rolig app med ét lille skridt ad gangen og plads til fællesskab.", "Prototype", "neuro"],
    ["PatrickOS", "Et arbejdsrum til AI-specialister med tydelige roller, kontekst og menneskelig godkendelse.", "Fundament", "patrickos"],
  ],
  en: [
    ["NEURO Ring", "A private iPhone app that reads measurements directly from a smart ring and explains them.", "In use", "neuro-ring"],
    ["WOBS for Claude Desktop", "The engine behind WOBS: a guided conversation that gathers the candidate’s own experience.", "In development", "wobs"],
    ["The NEURO app", "A calm app that takes one small step at a time, with room for community.", "Prototype", "neuro"],
    ["PatrickOS", "A workspace for AI specialists with clear roles, context and human approval.", "Foundation", "patrickos"],
  ],
};

// Hver scene får sidens egen farve som lys, så billederne falder i ét med rummet.
const lights: Record<string, string> = {
  "ink-art": "radial-gradient(ellipse 75% 80% at 72% 50%,#4a3516 0,#17110b 58%,#0f0b0a 100%)",
  teamnord: "radial-gradient(ellipse 75% 80% at 72% 50%,#17418f 0,#0a1c4c 55%,#070f2c 100%)",
  neuro: "radial-gradient(ellipse 75% 80% at 72% 50%,#7a4a78 0,#3a1c44 55%,#1f0f28 100%)",
  wobs: "radial-gradient(ellipse 75% 80% at 72% 50%,#7a3f52 0,#3a1d36 55%,#1d1020 100%)",
  portfolio: "radial-gradient(ellipse 75% 80% at 72% 50%,#5a2418 0,#210d0c 55%,#0c0808 100%)",
  "project-journey": "radial-gradient(ellipse 75% 80% at 72% 50%,#5c2c55 0,#301a38 55%,#1d1020 100%)",
};

const rest = [
  { target: "#vaerksted", glow: "radial-gradient(ellipse 70% 70% at 15% 40%,#45284f 0,transparent 80%)" },
  { target: "#slut", glow: "radial-gradient(ellipse 80% 60% at 50% 100%,#54294c 0,transparent 80%)" },
];

/** Scroll er tidslinjen: 0 når scenen rammer toppen, 1 når den slipper. */
function useFilmStrips(locale: Locale) {
  const [frames, setFrames] = useState<Record<string, number>>({});
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const scenes = [...(ref.current?.querySelectorAll<HTMLElement>(".site") ?? [])];
    const current: Record<string, number> = {};
    let frame = 0;
    const draw = () => {
      frame = 0;
      let changed = false;
      // Topbjælken får farven fra den scene, der står under den.
      const under = scenes.find((scene) => { const box = scene.getBoundingClientRect(); return box.top <= innerHeight * 0.4 && box.bottom > innerHeight * 0.4; });
      const [, middle, outer] = (under && lights[under.id]?.match(/#[0-9a-f]{6}/g)) || [];
      ref.current?.style.setProperty("--bar-a", outer ?? "#1d1020");
      ref.current?.style.setProperty("--bar-b", middle ?? "#2a1733");
      for (const scene of scenes) {
        const box = scene.getBoundingClientRect();
        if (box.bottom < -innerHeight || box.top > innerHeight * 2) continue;
        const progress = pinned(box, innerHeight);
        const count = scene.querySelector(".site-strip")?.childElementCount ?? 1;
        // Hver side bliver stående, og skiftet sker blødt midt imellem to.
        const step = progress * (count - 1), from = Math.floor(step);
        const turn = Math.min(1, Math.max(0, (step - from - 0.25) / 0.5));
        scene.style.setProperty("--p", count > 1 ? ((from + turn * turn * (3 - 2 * turn)) / (count - 1)).toFixed(4) : "0");
        const center = Math.round(progress * (count - 1));
        if (current[scene.id] !== center) {
          current[scene.id] = center;
          changed = true;
        }
      }
      if (changed) setFrames({ ...current });
    };
    const queue = () => { frame ||= requestAnimationFrame(draw); };
    draw();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", queue); removeEventListener("resize", queue); };
  }, [locale]);
  return { film: ref, frames };
}

export default function Websites({ websites }: { websites: Record<Locale, Website[]> }) {
  const [locale, setLocale] = useLocale();
  const t = copy[locale];
  const { film, frames } = useFilmStrips(locale);
  return (
    <main ref={film} className="v4 sites" id="top" data-motion="running">
      <Film lights={[{ target: "#top .sites-top", glow: "radial-gradient(ellipse 65% 70% at 78% 40%,#56294f 0,#331b3a 46%,transparent 82%)" }, ...websites[locale].filter((site) => lights[site.id]).map((site) => ({ target: `#${site.id}`, glow: lights[site.id] })), ...rest]} />
      <KineticNavigation page="sites" locale={locale} onLocale={() => setLocale(locale === "da" ? "en" : "da")} />
      <div className="sites-top">
        <h1>{t.titleA} <em>{t.titleB}</em></h1>
        <p>{t.intro}</p>
        <nav className="project-jump" aria-label={t.list}>{websites[locale].map((site) => <a key={site.id} href={`#${site.id}`}>{site.name}</a>)}<a href="#vaerksted">{t.bench}</a></nav>
      </div>
      {websites[locale].map((site) => {
        const shots = site.screenshots?.length ? site.screenshots.map((src) => ({ src, clip: 0 }))
          : Array.from({ length: counts[site.id] ?? 0 }, (_, i) => ({ src: `/assets/sider/film/${site.id}-${i + 1}.webp`, clip: i + 1 }));
        const outside = /^https?:/.test(site.url);
        return (
          <section className="site" key={site.id} id={site.id} aria-labelledby={`${site.id}-navn`}>
            <div className="site-frame">
              <div className="site-text">
                <p className="site-state" data-state={site.state}><i />{t[site.state]}</p>
                <h2 id={`${site.id}-navn`}>{site.name}</h2>
                <p>{site.text}</p>
                {site.next && <p className="site-next">{t.next}: {site.next}</p>}
                <a className="site-link" href={site.url} {...(outside ? { target: "_blank", rel: "noopener" } : {})}>{site.link}<Arrow /></a>
              </div>
              <div className="site-window">
                <div className="site-strip" style={{ "--shots": shots.length } as React.CSSProperties}>
                  {shots.map(({ src, clip }, index) => (
                    <Klip key={src} site={site.id} number={clip} poster={src}
                      active={frames[site.id] === index} alt={index ? "" : `${t.shot} ${site.name}`} />
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      })}
      <section className="workshop" id="vaerksted" aria-labelledby="vaerksted-navn">
        <div><h2 id="vaerksted-navn">{t.bench}</h2><p>{t.benchText}</p></div>
        <ul>{workshop[locale].map(([name, text, state, id]) => <li key={name}><h3>{id ? <a href={`/projekter#${id}`}>{name}<Arrow /></a> : name}</h3><p>{text}</p><span>{state}</span></li>)}</ul>
      </section>
      <footer className="v4-footer" id="slut">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="closing-logo" data-film="logo"><img src="/assets/neurodevergents-3d.webp" alt="NeuroDevergents" width={3600} height={800} loading="lazy" /></div>
        <div><a href="/">{t.back}<Arrow /></a><ContactLinks locale={locale} /><span>Patrick Bennett · 2026</span></div>
      </footer>
    </main>
  );
}
