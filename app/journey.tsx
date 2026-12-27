"use client";
import {useState} from "react";
import Film from "./film/film";
import DesignSection from "./film/design-section";
import ProcessFilm from "./film/process-film";
import {useLocale} from "./use-locale";
import {OpeningHeadline,PlayfulWord} from "./playful-type";
import {JourneyStoryboard} from "./journey-storyboard";
import ToolsCloud from "./tools-cloud";
import LaunchSequence from "./launch-sequence";
import {MAIL,mailTo} from "./kontakt";
import KineticNavigation from "./kinetic-navigation";
import {AboutPatrick,Arrow,NeuralExperience,ProjectPreview} from "./journey-experience";
import type {Locale,Project} from "./types";
import snapshot from "../content/projects.json";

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

const projectOrder = ["wobs", "neuro", "portfolio", "patrickos"];
// Kun projekter. Hjemmesiderne har deres egen fane.
const ribbon = [
  { id: "wobs", name: "WOBS", width: 338, height: 83 },
  { id: "neuro", name: "NEURO", width: 817, height: 260 },
  { id: "patrickos", name: "PatrickOS", width: 900, height: 223 },
  { id: "jobscan", name: "Jobscan" },
  { id: "templates", name: "Website-templates" },
];

export default function Journey({projects}:{projects:Record<Locale,Project[]>}) {
 const [locale,setLocale]=useLocale(),[selected,setSelected]=useState("wobs"),[tab,setTab]=useState("now");const da=locale==="da";
 const items=(projects[locale]?.length?projects[locale]:snapshot.filter(p=>p.locale===locale) as Project[]).filter(p=>projectOrder.includes(p.id)).sort((a,b)=>projectOrder.indexOf(a.id)-projectOrder.indexOf(b.id));
 const current=items.find(p=>p.id===selected)??items[0];
 function choose(id:string){setSelected(id);setTab("now");document.getElementById(`preview-${id}`)?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"})}
 return <main className="v4" data-motion="running">
 <Film lights={lights}/>
 <KineticNavigation locale={locale} onLocale={()=>setLocale(da?"en":"da")}/>
 <section className="neural-opening" id="top"><div className="opening-title"><OpeningHeadline locale={locale}/><p>{da?"Et levende univers af projekter, mennesker og forbindelser.":"A living universe of projects, people and connections."}</p><a className="opening-enter" href="#projects">{da?"Træd ind i projekterne":"Enter the projects"}<Arrow/></a><LaunchSequence locale={locale}/></div>
 <div className="opening-sculpture"><div className="mind" data-film="hero" onPointerDown={event=>event.currentTarget.closest("main")?.dispatchEvent(new Event("film:impuls"))} aria-hidden="true"><img src="/assets/hjerne/hel-lille.webp" alt="" width="1400" height="1389" fetchPriority="high"/></div><img className="opening-logo" src="/assets/neurodevergents.png" alt="NeuroDevergents" width="4899" height="887"/></div></section>
 <nav className="kinetic-ribbon" aria-label={da?"Projektgenveje":"Project shortcuts"}>
   <div>{[0,1,2,3,4,5].map(copy => (
     <div className="ribbon-group" key={copy} aria-hidden={copy > 0 || undefined}>
       {ribbon.map(({id,name,width,height}) => (
         <a key={id} href={projectOrder.includes(id) ? `#preview-${id}` : "/hjemmesider#vaerksted"} tabIndex={copy ? -1 : 0}>
           {width ? <img src={`/assets/baand/${id}.webp`} alt={name} width={width} height={height}/> : <strong>{name}</strong>}
         </a>
       ))}
     </div>
   ))}</div>
 </nav>
 <DesignSection locale={locale}/>

 <section className="v4-projects" id="projects"><div className="v4-section-intro"><h2>{da?<>Arbejde i<br/><PlayfulWord text="bevægelse." words={["bevægelse.","udvikling.","virkeligheden."]}/></>:<>Work in<br/><PlayfulWord text="motion." words={["motion.","progress.","the real world."]}/></>}</h2><p>{da?"Fire selvstændige projekter. Se det faktiske design, prøv visningerne og gå tættere på, hvor arbejdet står.":"Four independent projects. Explore the actual designs, try the views and discover where the work stands."}</p></div><nav className="project-jump" aria-label={da?"Vælg projekt":"Choose a project"}>{items.map(p=><button key={p.id} aria-pressed={selected===p.id} onClick={()=>choose(p.id)}><span>{p.title}</span><Arrow/></button>)}<a className="project-all" href="/hjemmesider">{da?"Se alle projekter":"See all projects"}<Arrow/></a></nav>
 <div className="project-gallery">{items.map((project,i)=><div className="project-sheet" id={`preview-${project.id}`} key={project.id} style={{"--sheet":i} as React.CSSProperties}><ProjectPreview project={project} locale={locale} onSelect={()=>{setSelected(project.id);document.getElementById("project-evidence")?.scrollIntoView({behavior:"smooth"})}}/></div>)}</div>
 <div className="project-evidence" id="project-evidence"><div className="evidence-heading"><h3>{current.title}</h3><span>{current.status}</span><select aria-label={da?"Projektstatus for":"Project status for"} value={selected} onChange={event=>setSelected(event.target.value)}>{items.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></div><div className="evidence-tabs" role="group" aria-label={da?"Statusvisning":"Status view"}>{[["now",da?"Bygget indtil nu":"Built so far"],["next",da?"Næste skridt":"Next step"],["destination",da?"Retningen":"The direction"]].map(([key,label])=><button key={key} aria-pressed={tab===key} onClick={()=>setTab(key)}>{label}</button>)}</div><p key={`${selected}-${tab}`}>{current[tab as "now"|"next"|"destination"]}</p><JourneyStoryboard id={selected} locale={locale} tab={tab} onTab={setTab}/><small>{da?"Status gennemgået 30. oktober 2026. Prototyper er ikke lancerede produkter.":"Status reviewed 30 October 2026. Prototypes are not launched products."}</small></div></section>
 <ToolsCloud locale={locale}/>
 <ProcessFilm locale={locale}/>
 <NeuralExperience locale={locale}/>
 <AboutPatrick locale={locale}/>
 <footer className="v4-footer" id="slut"><div className="closing-logo" data-film="logo"><img src="/assets/neurodevergents.png" alt="NeuroDevergents" width="4899" height="887" loading="lazy"/></div><div><p>{da?"Nysgerrigheden fortsætter. Gå på opdagelse i det næste projekt.":"Curiosity continues. Explore the next project."}</p><a href="https://patrick-bennett-portfolio.ppbb94.workers.dev/" target="_blank" rel="noreferrer">{da?"Se min portfolio":"Explore my portfolio"}<Arrow/></a></div><a href="#projects" className="footer-type"><span>{da?"Vi stopper":"We keep"}<br/><em>{da?"ikke her.":"exploring."}</em></span><Arrow/></a><div><span>Patrick Bennett · 2026</span><a className="footer-mail" href={mailTo(locale)}>{MAIL}</a><span>{da?"Bygget af arbejdet undervejs.":"Built from the work as it unfolds."}</span></div></footer>
 </main>;
}
