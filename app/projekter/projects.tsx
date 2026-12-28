"use client";
/* eslint-disable @next/next/no-html-link-for-pages -- fuld indlæsning giver browserens egen bløde overgang mellem siderne */

import Film from "../film/film";
import { Arrow, ProjectPreview } from "../journey-experience";
import { MAIL, mailTo } from "../kontakt";
import KineticNavigation from "../kinetic-navigation";
import { projectList } from "../project-list";
import type { Locale, Project } from "../types";
import { useLocale } from "../use-locale";

const copy = {
  da: { titleA: "Projekter,", titleB: "jeg udvikler.", intro: "Se designet, prøv visningerne, og læs, hvor langt hvert projekt er.", list: "Projekter", sites: "Se alle hjemmesider", back: "Tilbage til rejsen" },
  en: { titleA: "Projects", titleB: "I develop.", intro: "See the design, try the views and read how far each project has come.", list: "Projects", sites: "See all websites", back: "Back to the journey" },
};

const lights = [
  { target: ".sites-top", glow: "radial-gradient(ellipse 65% 70% at 78% 40%,#56294f 0,#331b3a 46%,transparent 82%)" },
  { target: ".project-gallery", glow: "radial-gradient(ellipse 80% 55% at 12% 20%,#3f2346 0,transparent 75%),radial-gradient(ellipse 60% 60% at 95% 85%,#4a2440 0,transparent 75%)" },
  { target: "#slut", glow: "radial-gradient(ellipse 80% 60% at 50% 100%,#54294c 0,transparent 80%)" },
];

export default function Projects({ projects }: { projects: Record<Locale, Project[]> }) {
  const [locale, setLocale] = useLocale();
  const t = copy[locale], items = projectList(locale, projects[locale]);
  return (
    <main className="v4 sites" id="top" data-motion="running">
      <Film lights={lights} />
      <KineticNavigation page="projects" locale={locale} onLocale={() => setLocale(locale === "da" ? "en" : "da")} />
      <div className="sites-top">
        <h1>{t.titleA} <em>{t.titleB}</em></h1>
        <p>{t.intro}</p>
        <nav className="project-jump" aria-label={t.list}>{items.map((project) => <a key={project.id} href={`#${project.id}`}>{project.title}</a>)}</nav>
      </div>
      <div className="project-gallery projects-page">
        {items.map((project, i) => (
          <div className="project-sheet" id={project.id} key={project.id} style={{ "--sheet": i } as React.CSSProperties}><ProjectPreview project={project} locale={locale} /></div>
        ))}
      </div>
      <footer className="v4-footer" id="slut">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="closing-logo" data-film="logo"><img src="/assets/neurodevergents-3d.webp" alt="NeuroDevergents" width={3600} height={800} loading="lazy" /></div>
        <div><a href="/">{t.back}<Arrow /></a><a href="/hjemmesider">{t.sites}<Arrow /></a><a className="footer-mail" href={mailTo(locale)}>{MAIL}</a><span>Patrick Bennett · 2026</span></div>
      </footer>
    </main>
  );
}
