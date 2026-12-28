"use client";

import {lazy, Suspense, useEffect, useRef, useState} from "react";
import {PlayfulWord} from "./playful-type";
import {PortfolioPin,PortraitCard,MagneticLink,spotlightMove,spotlightReset,pointerEffectsAllowed} from "./lively-details";
import {JourneyStoryboard,ProjectContext} from "./journey-storyboard";
import type {Locale, Project} from "./types";

export function Arrow({down=false}:{down?:boolean}) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={`arrow-icon ${down?"down":""}`}><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5"/></svg>;
}

export function useSceneVisibility() {
  const ref=useRef<HTMLDivElement>(null);
  const [visible,setVisible]=useState(false);
  useEffect(()=>{const node=ref.current;if(!node)return;const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.08});observer.observe(node);return()=>observer.disconnect()},[]);
  return {ref,visible};
}

const ringScreens=[{id:"forside",da:"Forside",en:"Home"},{id:"idag",da:"I dag",en:"Today"},{id:"moenstre",da:"Mønstre",en:"Patterns"}];

const tabs=[["now","Bygget indtil nu","Built so far"],["next","Næste skridt","Next step"],["destination","Retningen","The direction"]] as const;

/** Status, næste skridt og billeder. Åbner inde i projektets eget kort. */
function ProjectStatus({project,locale}:{project:Project;locale:Locale}) {
  const [tab,setTab]=useState("now");
  const da=locale==="da",ring=project.id==="neuro-ring";
  return <div className="project-status" id={`status-${project.id}`}>
    <div className="evidence-tabs" role="group" aria-label={da?`Status for ${project.title}`:`Status of ${project.title}`}>{tabs.map(([key,dansk,english])=><button key={key} aria-pressed={tab===key} onClick={()=>setTab(key)}>{da?dansk:english}</button>)}</div>
    <p key={tab} aria-live="polite">{project[tab as "now"|"next"|"destination"]}</p>
    <JourneyStoryboard id={project.id} locale={locale} tab={tab} onTab={setTab}/>
    <small>{da?"Status gennemgået 28. december 2026. ":"Status reviewed 28 December 2026. "}{ring?(da?"Appen er til eget brug og er ikke medicinsk udstyr.":"The app is for personal use and is not a medical device."):project.id==="portfolio"?"":(da?"Prototyper er ikke lancerede produkter.":"Prototypes are not launched products.")}</small>
  </div>;
}

export function ProjectPreview({project,locale}:{project:Project;locale:Locale}) {
  const [open,setOpen]=useState(false);
  const {ref,visible}=useSceneVisibility();
  const da=locale==="da";
  const ring=project.id==="neuro-ring",[screen,setScreen]=useState(0);
  const [view,setView]=useState<"website"|"app">("website");
  const zoom=useRef<HTMLDialogElement>(null);
  const hasApp=project.id==="neuro"||project.id==="wobs";
  const isOS=project.id==="patrickos";
  const caption=ring?(da?"Appen med demodata":"The app with demo data"):isOS?(da?"AI-arbejdsrum · struktur":"AI workspace · structure"):view==="app"?(project.id==="neuro"?(da?"Klikbar app-prototype":"Interactive app prototype"):(da?"Syntetisk webdemo":"Synthetic web demo")):(project.id==="portfolio"?(da?"Offentlig hjemmeside":"Public website"):(da?"Hjemmesideudkast":"Website design"));
  function move(event:React.PointerEvent<HTMLDivElement>) {
    if(!pointerEffectsAllowed(event))return;
    const rect=event.currentTarget.getBoundingClientRect();event.currentTarget.style.setProperty("--tilt-x",`${(event.clientY-rect.top-rect.height/2)/rect.height*-5}deg`);event.currentTarget.style.setProperty("--tilt-y",`${(event.clientX-rect.left-rect.width/2)/rect.width*5}deg`);
  }
  return <article className={`project-showcase showcase-${project.id}`} onPointerMove={spotlightMove} onPointerLeave={spotlightReset} onPointerCancel={spotlightReset}>
    <div className="showcase-copy"><div className="showcase-title"><h2>{ring&&<img className="app-icon" src="/assets/projects/neuro-ring-ikon.webp" alt="" width="320" height="320" loading="lazy"/>}{project.title}</h2><span className="stage-label">{project.status}</span></div><p>{project.summary}</p><ProjectContext id={project.id} locale={locale}/>{project.id==="portfolio"&&<MagneticLink className="portfolio-launch" href="https://patrick-bennett-portfolio.ppbb94.workers.dev/">{da?"Åbn min portfolio":"Open my portfolio"}<Arrow/></MagneticLink>}<button className={`project-read atlas-${project.id}`} aria-expanded={open} aria-controls={`status-${project.id}`} onClick={()=>setOpen(!open)}>{open?(da?"Skjul status":"Hide status"):(da?"Se status og næste skridt":"See status and next steps")}<Arrow down/></button></div>
    <div className="preview-gradient" data-visible={visible}><div className="showcase-scene" ref={ref} data-visible={visible} data-view={view} onPointerMove={move} onPointerLeave={event=>{event.currentTarget.style.setProperty("--tilt-x","0deg");event.currentTarget.style.setProperty("--tilt-y","0deg")}}>
      {isOS?<div className="workspace-preview"><div className="workspace-heading"><img src="/assets/patrickos-brain-clean.webp" width="90" height="90" alt=""/><strong>PatrickOS</strong><span>{da?"Fra mission til handling":"From mission to action"}</span></div><div className="workspace-lead">Chief of Staff</div><div className="workspace-lines" aria-hidden="true"/><div className="workspace-roles">{["Research Analyst","Business Strategist","Creative Director","AI Engineer","Project Manager"].map(role=><span key={role}>{role}</span>)}</div><p>{da?"Rollerne i det eksisterende arbejdsrum":"Roles in the existing workspace"}</p></div>:
      project.id==="portfolio"?<PortfolioPin locale={locale}/>:
      ring?<div className="device-composition ring-phones">{ringScreens.map((item,i)=><button key={item.id} className="ring-phone" data-slot={(i-screen+3)%3} onClick={()=>setScreen(i)} aria-label={da?`Vis ${item.da}`:`Show ${item.en}`} aria-pressed={screen===i}><img src={`/assets/projects/neuro-ring-${item.id}.webp`} alt="" width="1206" height="2622" loading="lazy"/></button>)}</div>:
      <div className={`device-composition ${project.id==="neuro"?"has-phone":""}`}>
        <div className={`browser-frame ${view==="app"&&project.id==="wobs"?"app-active":""}`}><div className="browser-toolbar"><span/><span/><span/><small>{project.id==="portfolio"?"patrick-bennett-portfolio":project.title.toLowerCase()}</small></div><div className="browser-screen"><img src={`/assets/projects/${project.id}-${view==="app"&&project.id==="wobs"?"app":"web"}.jpg`} alt={da?`${project.title}: faktisk ${view==="app"&&project.id==="wobs"?"demo":"hjemmeside"}`:`${project.title}: actual ${view==="app"&&project.id==="wobs"?"demo":"website"}`} width="1440" height="1000" loading="lazy"/></div></div>
        {project.id==="neuro"&&<div className="phone-frame"><div className="phone-camera"/><img src="/assets/projects/neuro-app.jpg" alt={da?"NEUROs app-prototype på en mobilskærm":"NEURO app prototype on a phone screen"} width="390" height="844" loading="lazy"/></div>}
      </div>}
      <div className="showcase-controls"><span>{caption}</span>{!isOS&&<button className="preview-zoom" onClick={()=>zoom.current?.showModal()}>{da?"Forstør":"Enlarge"}<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5" stroke="currentColor" strokeWidth="1.5"/></svg></button>}{ring&&<div className="view-switch" role="group" aria-label={da?"Vælg skærm":"Choose screen"}>{ringScreens.map((item,i)=><button key={item.id} aria-pressed={screen===i} onClick={()=>setScreen(i)}>{item[locale]}</button>)}</div>}{hasApp&&<div className="view-switch" aria-label={da?"Vælg visning":"Choose view"}><button aria-pressed={view==="website"} onClick={()=>setView("website")}>{da?"Web":"Website"}</button><button aria-pressed={view==="app"} onClick={()=>setView("app")}>{project.id==="neuro"?"App":"Demo"}</button></div>}</div>
    </div></div>
    {open&&<ProjectStatus project={project} locale={locale}/>}
    {!isOS&&<dialog className="preview-lightbox" ref={zoom} aria-label={`${project.title} · ${caption}`}><div className="lightbox-bar"><span>{project.title} · {caption}</span><button onClick={()=>zoom.current?.close()}>{da?"Luk visning":"Close view"}</button></div><img src={ring?`/assets/projects/neuro-ring-${ringScreens[screen].id}.webp`:`/assets/projects/${project.id}-${view==="app"?"app":"web"}.jpg`} alt={`${project.title} · ${ring?ringScreens[screen][locale]:caption}`}/></dialog>}
  </article>;
}

export function NeuralExperience({locale}:{locale:Locale}) {
  return <section className="vision-film" id="vision" data-film="vision"><div className="film-pin vision-pin">
    <div className="neural-copy"><h2>{locale==="da"?<>En idé tænder.<br/>Forbindelserne <PlayfulWord text="følger." words={["følger.","vokser.","forgrener sig."]}/></>:<>An idea sparks.<br/>Connections <PlayfulWord text="follow." words={["follow.","grow.","branch out."]}/></>}</h2><p>{locale==="da"?"Det starter med nysgerrighed. En forbindelse bliver til flere, og noget nyt tager form. Sådan føles det at arbejde på tværs af mennesker, kreativitet og teknologi.":"It starts with curiosity. One connection leads to another, and something new takes shape. That is how it feels to work across people, creativity and technology."}</p></div>
    <div className="mind" data-film="mind" aria-hidden="true"><img src="/assets/hjerne/hel.webp" alt="" width="2800" height="2778" loading="lazy"/></div>
  </div></section>;
}

export function AboutPatrick({locale}:{locale:Locale}) {
  const da=locale==="da";
  return <section className="about-patrick chapter" id="about"><div className="about-portrait"><PortraitCard locale={locale}/></div><div className="about-content"><h2>{da?<>Mennesket bag<br/><PlayfulWord text="projekterne." words={["projekterne.","nysgerrigheden.","forbindelserne.","de skæve idéer."]}/></>:<>The person behind<br/><PlayfulWord text="the projects." words={["the projects.","the curiosity.","the connections.","the unexpected ideas."]}/></>}</h2><p className="about-intro">{da?"Jeg hedder Patrick. Jeg forbinder mennesker, idéer og muligheder og kan lide at gøre det abstrakte konkret.":"I'm Patrick. I connect people, ideas and opportunities, and enjoy making the abstract tangible."}</p><p>{da?"Min karriere har bevæget sig gennem salg, rekruttering, retail, natteliv, events og marketing. I dag tager jeg erfaringerne med ind i digital produktudvikling med AI som værktøj.":"My career has moved through sales, recruitment, retail, nightlife, events and marketing. Today, I bring that experience into digital product development, with AI as a tool."}</p><p>{da?"Her samler jeg arbejdet undervejs: det, der er bygget, det, der bliver afprøvet, og de idéer, som stadig skal finde deres form.":"This is where I collect the work as it unfolds: what has been built, what is being tested and ideas still finding their shape."}</p><MagneticLink className="about-link" href="https://patrick-bennett-portfolio.ppbb94.workers.dev/">{da?"Se min erfaring og mine cases":"Explore my experience and selected work"}<Arrow/></MagneticLink></div></section>;
}
