"use client";
import Film from "./film/film";
import DesignSection from "./film/design-section";
import ProjectsSection from "./film/projects-section";
import ProcessFilm from "./film/process-film";
import {useLocale} from "./use-locale";
import {OpeningHeadline} from "./playful-type";
import ToolsCloud from "./tools-cloud";
import LaunchSequence from "./launch-sequence";
import {MAIL,mailTo} from "./kontakt";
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
 {target:"#slut",glow:"radial-gradient(ellipse 80% 60% at 50% 100%,#54294c 0,transparent 80%)"},
];

// Kun projekter. Hjemmesiderne har deres egen fane. Ringen drejer og laves med scripts/neuro-ring.mjs.
const ribbon = [
  { id: "wobs", name: "WOBS", width: 338, height: 83 },
  { id: "neuro", name: "NEURO", width: 817, height: 260 },
  { id: "neuro-ring", name: "NEURO Ring", width: 340, height: 251 },
  { id: "patrickos", name: "PatrickOS", width: 900, height: 223 },
];

export default function Journey({projects}:{projects:Record<Locale,Project[]>}) {
 const [locale,setLocale]=useLocale();const da=locale==="da";
 return <main className="v4" data-motion="running">
 <Film lights={lights}/>
 <KineticNavigation locale={locale} onLocale={()=>setLocale(da?"en":"da")}/>
 <section className="neural-opening" id="top"><div className="opening-title"><OpeningHeadline locale={locale}/><p>{da?"Et levende univers af projekter, mennesker og forbindelser.":"A living universe of projects, people and connections."}</p><a className="opening-enter" href="#projects">{da?"Træd ind i projekterne":"Enter the projects"}<Arrow/></a><LaunchSequence locale={locale}/></div>
 <div className="opening-sculpture"><div className="mind" data-film="hero" aria-hidden="true"><img src="/assets/hjerne/hel-lille.webp" alt="" width="1400" height="1389" fetchPriority="high"/></div><img className="opening-logo" src="/assets/neurodevergents.png" alt="NeuroDevergents" width="4899" height="887"/></div></section>
 <nav className="kinetic-ribbon" aria-label={da?"Projektgenveje":"Project shortcuts"}>
   <div>{[0,1,2,3,4,5].map(copy => (
     <div className="ribbon-group" key={copy} aria-hidden={copy > 0 || undefined}>
       {ribbon.map(({id,name,width,height}) => (
         <a key={id} href={`/projekter#${id}`} tabIndex={copy ? -1 : 0}>
           <picture>{id==="neuro-ring"&&<source media="(prefers-reduced-motion: reduce)" srcSet="/assets/baand/neuro-ring-stille.webp"/>}<img className={`mark-${id}`} src={`/assets/baand/${id}.webp`} alt={name} width={width} height={height}/></picture>
         </a>
       ))}
     </div>
   ))}</div>
 </nav>
 <DesignSection locale={locale}/>

 <ProjectsSection locale={locale} projects={projects[locale]}/>
 <ToolsCloud locale={locale}/>
 <ProcessFilm locale={locale}/>
 <NeuralExperience locale={locale}/>
 <AboutPatrick locale={locale}/>
 <footer className="v4-footer" id="slut"><div className="closing-logo" data-film="logo"><img src="/assets/neurodevergents-3d.webp" alt="NeuroDevergents" width="3600" height="800" loading="lazy"/></div><div><p>{da?"Nysgerrigheden fortsætter. Gå på opdagelse i det næste projekt.":"Curiosity continues. Explore the next project."}</p><a href="https://patrick-bennett-portfolio.ppbb94.workers.dev/" target="_blank" rel="noreferrer">{da?"Se min portfolio":"Explore my portfolio"}<Arrow/></a></div><a href="/projekter" className="footer-type"><span>{da?"Vi stopper":"We keep"}<br/><em>{da?"ikke her.":"exploring."}</em></span><Arrow/></a><div><span>Patrick Bennett · 2026</span><a className="footer-mail" href={mailTo(locale)}>{MAIL}</a><span>{da?"Bygget af arbejdet undervejs.":"Built from the work as it unfolds."}</span></div></footer>
 </main>;
}
