"use client";
import type {Locale} from "./types";
import {PlayfulWord} from "./playful-type";
type Tool={name:string;icon?:string;mark?:string;da:string;en:string};
// Værktøjer og skills, der bruges i projekterne og i website-templaten. Syv i hver række fylder præcis én omgang.
const rows:Tool[][]=[
 [
  {name:"Claude Code",icon:"claude",da:"AI & udvikling",en:"AI & development"},
  {name:"Codex",da:"AI & udvikling",en:"AI & development"},
  {name:"Website Workflow",da:"Min egen arbejdsgang",en:"My own workflow"},
  {name:"Impeccable",da:"Skill til UI & kvalitet",en:"Skill for UI & quality"},
  {name:"GPT Taste",da:"Skill til layout",en:"Skill for layout"},
  {name:"Scroll Craft",da:"Skill til scroll & film",en:"Skill for scroll & film"},
  {name:"Modern Web Guidance",da:"Skill til HTML & CSS",en:"Skill for HTML & CSS"},
 ],[
  {name:"Photoshop",mark:"Ps",da:"Billeder & design",en:"Images & design"},
  {name:"Three.js",icon:"three",da:"3D i browseren",en:"3D in the browser"},
  {name:"Blender",da:"3D-modeller & film",en:"3D models & film"},
  {name:"Core 3D Animation",da:"Skill til bevægelse",en:"Skill for motion"},
  {name:"HyperFrames",da:"Video",en:"Video"},
  {name:"FFmpeg",da:"Film til web",en:"Film for the web"},
  {name:"WebGL",da:"Lys & relief",en:"Light & relief"},
 ],[
  {name:"React",icon:"react",da:"Grænseflader",en:"Interfaces"},
  {name:"TypeScript",icon:"typescript",da:"Kode",en:"Code"},
  {name:"Node.js",icon:"node",da:"Udvikling",en:"Development"},
  {name:"Tailwind CSS",icon:"tailwind",da:"Styling",en:"Styling"},
  {name:"Sanity",icon:"sanity",da:"Indhold",en:"Content"},
  {name:"Cloudflare",icon:"cloudflare",da:"Hosting",en:"Hosting"},
  {name:"GitHub",icon:"github",da:"Versionsstyring",en:"Version control"},
 ],[
  {name:"Playwright",icon:"playwright",da:"Browser & test",en:"Browser & testing"},
  {name:"Chrome DevTools",da:"Fejlfinding",en:"Debugging"},
  {name:"Lighthouse",da:"Hastighed & SEO",en:"Speed & SEO"},
  {name:"axe-core",da:"Tilgængelighed",en:"Accessibility"},
  {name:"SiteOne Crawler",da:"Kontrol af hele siden",en:"Full site checks"},
  {name:"SEO On Page",da:"Skill til søgning",en:"Skill for search"},
  {name:"Context7",da:"Aktuel dokumentation",en:"Current documentation"},
 ],
];
export default function ToolsCloud({locale}:{locale:Locale}){
 const da=locale==="da";
 return <section className="tools-cloud chapter" id="tools" aria-labelledby="tools-title"><div className="tools-heading"><div><span className="tools-eyebrow">{da?"MIN DIGITALE VÆRKTØJSKASSE":"MY DIGITAL TOOLKIT"}</span><h2 id="tools-title">{da?"Fra idé til handling.":"From idea to action."}<br/><PlayfulWord text={da?"Med de rigtige værktøjer.":"With the right tools."} words={da?["Med de rigtige værktøjer.","Med plads til at prøve.","Med blik for detaljen."]:["With the right tools.","With room to experiment.","With an eye for detail."]}/></h2></div><div><p>{da?"AI til sparring. Design til retning. Kode til at bygge og test til at lære. Her er de værktøjer og skills, jeg bruger i projekterne.":"AI for sparring. Design for direction. Code to build and testing to learn. These are the tools and skills I use in the projects."}</p></div></div>
 <ul className="sr-only">{rows.flat().map(tool=><li key={tool.name}>{tool.name}: {tool[locale]}</li>)}</ul>
 <div className="tools-rows" aria-hidden="true">{rows.map((group,row)=><div className="tools-row" key={row}><div className="tools-track">{[0,1].map(copy=><div className="tools-group" key={copy} data-copy={copy}>{group.map(tool=><div className="card tool-tile" key={tool.name}>
  {tool.icon?<img src={`/assets/tools/${tool.icon}.svg`} width="40" height="40" alt="" loading="lazy"/>:tool.mark&&<b className="tool-mark">{tool.mark}</b>}
  <strong className={tool.icon||tool.mark?undefined:"tool-wordmark"}>{tool.name}</strong><span>{tool[locale]}</span>
 </div>)}</div>)}</div></div>)}</div>
 </section>
}
