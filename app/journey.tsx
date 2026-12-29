"use client";
import Film from "./film/film";
import DesignSection from "./film/design-section";
import ProjectsSection from "./film/projects-section";
import ProcessFilm from "./film/process-film";
import {useLocale} from "./use-locale";
import Offer from "./film/offer";
import Pitch from "./film/pitch";
import {OpeningHeadline} from "./playful-type";
import ToolsCloud from "./tools-cloud";
import LaunchSequence from "./launch-sequence";
import ContactLinks from "./kontaktlinks";
import KineticNavigation from "./kinetic-navigation";
import {AboutPatrick,Arrow,NeuralExperience} from "./journey-experience";
import type {Locale,Project} from "./types";

// Hvert kapitels lys. De ligger oven på hinanden bag siden og glider over i det næste.
const lights=[
 {target:"#top",glow:"radial-gradient(ellipse 62% 66% at 72% 42%,#56294f 0,#331b3a 46%,transparent 82%)"},
 {target:"#design",glow:"radial-gradient(ellipse 66% 60% at 68% 52%,#663448 0,#3d2039 46%,transparent 84%)"},
 {target:"#projects",glow:"radial-gradient(ellipse 80% 55% at 12% 20%,#3f2346 0,transparent 75%),radial-gradient(ellipse 60% 60% at 95% 85%,#4a2440 0,transparent 75%)"},
 {target:"#tools",glow:"radial-gradient(ellipse 90% 70% at 50% 105%,#3b2a5c 0,transparent 78%)"},
 {target:"#process",glow:"radial-gradient(ellipse 58% 62% at 70% 48%,#6d4650 0,#3a2234 50%,transparent 84%)"},
 {target:"#vision",glow:"radial-gradient(ellipse 60% 70% at 70% 50%,#662b57 0,#351a3d 50%,transparent 84%)"},
 {target:"#about",glow:"radial-gradient(ellipse 60% 75% at 20% 50%,#52304a 0,transparent 80%)"},
 {target:"#pris",glow:"radial-gradient(ellipse 60% 75% at 74% 52%,#7a3558 0,#43203f 50%,transparent 85%)"},
 {target:"#slut",glow:"radial-gradient(ellipse 80% 60% at 50% 100%,#54294c 0,transparent 80%)"},
];

// Kun projekter. Hjemmesiderne har deres egen fane. Figurerne laves med scripts/baand-3d.mjs.
const ribbon = [
  { id: "neuro-ring", name: "NEURO Ring" },
  { id: "wobs", name: "WOBS" },
  { id: "neuro", name: "NEURO" },
  { id: "patrickos", name: "PatrickOS" },
];

export default function Journey({projects}:{projects:Record<Locale,Project[]>}) {
 const [locale,setLocale]=useLocale();const da=locale==="da";
 return <main className="v4" data-motion="running">
 <LaunchSequence locale={locale}/>
 <Film lights={lights}/>
 <KineticNavigation locale={locale} onLocale={()=>setLocale(da?"en":"da")}/>
 <section className="neural-opening" id="top"><div className="opening-title"><OpeningHeadline locale={locale}/><p>{da?"Et levende univers af projekter, mennesker og forbindelser.":"A living universe of projects, people and connections."}</p></div>
 <div className="opening-sculpture"><div className="mind" data-film="hero"><img className="hero-still" src="/assets/hjerne/forside.webp" srcSet="/assets/hjerne/forside-lille.webp 1000w, /assets/hjerne/forside.webp 1800w" sizes="(max-width: 760px) 100vw, 55vw" alt="NeuroDevergents" width="1800" height="1800" fetchPriority="high"/></div></div></section>
 <nav className="kinetic-ribbon" aria-label={da?"Projektgenveje":"Project shortcuts"}>
   <div>{[0,1,2,3,4,5].map(copy => (
     <div className="ribbon-group" key={copy} aria-hidden={copy > 0 || undefined}>
       {ribbon.map(({id,name}) => (
         <a key={id} href={`/projekter#${id}`} tabIndex={copy ? -1 : 0}>
           <picture><source media="(prefers-reduced-motion: reduce)" srcSet={`/assets/baand/${id}-stille.webp`}/><source type="image/avif" srcSet={`/assets/baand/${id}-3d.avif`}/><img src={`/assets/baand/${id}-3d.webp`} alt={name} width="340" height="251" loading="lazy" fetchPriority="low"/></picture>
         </a>
       ))}
     </div>
   ))}</div>
 </nav>
 <DesignSection locale={locale}/>
 <Offer locale={locale}/>

 <ProjectsSection locale={locale} projects={projects[locale]}/>
 <ToolsCloud locale={locale}/>
 <ProcessFilm locale={locale}/>
 <NeuralExperience locale={locale}/>
 <AboutPatrick locale={locale}/>
 <footer className="v4-footer" id="slut"><Pitch locale={locale}/><div><span className="footer-brand"><img src="/assets/neurodevergents-lille.webp" alt="NeuroDevergents" width="960" height="174" loading="lazy"/>Patrick Bennett · 2026</span><ContactLinks locale={locale} /><a href="https://patrickbennett.pages.dev/" target="_blank" rel="noreferrer">{da?"Se min portfolio":"See my portfolio"}<Arrow/></a></div></footer>
 </main>;
}
