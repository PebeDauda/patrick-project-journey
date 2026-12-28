"use client";
import {useEffect,useRef,useState} from "react";
import type {Locale} from "./types";
const slides=[{id:"wobs",name:"WOBS",src:"/assets/projects/wobs-web.jpg"},{id:"neuro",name:"NEURO",src:"/assets/projects/neuro-web.jpg"},{id:"neuro-ring",name:"NEURO RING",src:"/assets/projects/neuro-ring-forside.webp"},{id:"patrickos",name:"PATRICKOS / WORKSPACE",src:"/assets/projects/patrickos-workspace.jpg"},{id:"wobs-app",name:"WOBS / APP",src:"/assets/projects/wobs-app.jpg"},{id:"neuro-app",name:"NEURO / APP",src:"/assets/projects/neuro-app.jpg"}];
const small=(src:string)=>src.replace("/projects/","/projects/smaa/").replace(/\.\w+$/,".webp");
/** Kører, før siden tegnes: skal introen vises, dækker den fra allerførste billede, også før koden er hentet. */
const early = `(function(){try{var d=document.documentElement,s=sessionStorage,k="journey-launch-v18";if((s.getItem(k)!=="seen"&&!location.hash)||new URLSearchParams(location.search).get("intro")==="1"){d.dataset.intro=String(performance.now());setTimeout(function(){if(d.dataset.intro&&!d.classList.contains("launch-open")){delete d.dataset.intro;s.setItem(k,"seen")}},9000)}}catch(e){}})()`;
export default function LaunchSequence({locale}:{locale:Locale}){
 const dialog=useRef<HTMLDialogElement>(null),[open,setOpen]=useState(false),[phase,setPhase]=useState("gallery"),[reduced,setReduced]=useState(true),time=useRef(0);const da=locale==="da";
 function start(){const shown=Number(document.documentElement.dataset.intro);time.current=shown?Math.min(performance.now()-shown,3100):0;setPhase("gallery");setOpen(true)}
 function close(){setOpen(false);try{sessionStorage.setItem("journey-launch-v18","seen")}catch{};dialog.current?.close();document.documentElement.classList.remove("launch-open");delete document.documentElement.dataset.intro;}
 useEffect(()=>{const mq=matchMedia("(prefers-reduced-motion: reduce)"),update=()=>setReduced(mq.matches);update();mq.addEventListener("change",update);let seen=false;try{seen=sessionStorage.getItem("journey-launch-v18")==="seen"}catch{};if((!seen&&!location.hash)||new URLSearchParams(location.search).get("intro")==="1")start();return()=>{mq.removeEventListener("change",update);document.documentElement.classList.remove("launch-open")}},[]);
 useEffect(()=>{if(open){if(!dialog.current?.open)dialog.current?.showModal();document.documentElement.classList.add("launch-open")}else{dialog.current?.close();document.documentElement.classList.remove("launch-open")}},[open]);
 useEffect(()=>{if(!open||reduced)return;let frame=0,last=0;const tick=(now:number)=>{const dt=last?Math.min(now-last,80):0;last=now;if(!document.hidden){time.current+=dt;setPhase(time.current>3100?"leaving":"gallery");if(time.current>=3800){close();return}}frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)},[open,reduced]);
 return <>
 <script dangerouslySetInnerHTML={{__html:early}}/>
 <dialog ref={dialog} className="modal launch-dialog" data-phase={phase} data-reduced={reduced} aria-labelledby="launch-title" onCancel={e=>{e.preventDefault();close()}}><div className="modal-box launch-shell">
 <div className="launch-top"><span>PROJECT JOURNEY</span></div>
 <div className="launch-heading"><span>{da?"FRA NYSGERRIGHED TIL VIRKELIGHED":"FROM CURIOSITY TO REALITY"}</span><h2 id="launch-title">{da?"Det begyndte med en idé.":"It began with an idea."}</h2><p>{da?"Så byggede jeg den. Og så kom den næste.":"So I built it. Then came the next one."}</p></div>
 <div className="launch-grid-space" aria-hidden="true"><div className="launch-grid-field">{[0,1,2].map(row=><div className="launch-grid-row" key={row}>{[0,1].map(copy=><div className="launch-grid-group" key={copy}>{slides.map((slide,i)=><figure key={slide.id} className={`launch-tile tile-${slide.id}`}><img src={slides[(i+row*2)%slides.length].src} srcSet={`${small(slides[(i+row*2)%slides.length].src)} 800w, ${slides[(i+row*2)%slides.length].src} 1400w`} sizes="(max-width: 760px) 270px, 32vw" alt="" width="1440" height="1000"/><figcaption><span>0{(i+row*2)%slides.length+1}</span>{slides[(i+row*2)%slides.length].name}<span>↗︎</span></figcaption></figure>)}</div>)}</div>)}</div></div>
 <div className="launch-bottom"><span>{da?"DESIGN · TEKNOLOGI · MENNESKER":"DESIGN · TECHNOLOGY · PEOPLE"}</span><span>{da?"Udforsk det, der tager form.":"Explore what is taking shape."}</span></div>
 {reduced&&<form method="dialog" className="launch-entry" onSubmit={e=>{e.preventDefault();close()}}><button type="submit">{da?"Træd ind i projekterne":"Enter the projects"} →</button></form>}
 </div></dialog></>
}
