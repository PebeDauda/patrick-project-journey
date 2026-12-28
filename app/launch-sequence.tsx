"use client";
import {useEffect,useRef,useState} from "react";
import LogoDust from "./logo-dust";
import type {Locale} from "./types";
const slides=[{id:"wobs",name:"WOBS",src:"/assets/projects/wobs-web.jpg"},{id:"neuro",name:"NEURO",src:"/assets/projects/neuro-web.jpg"},{id:"neuro-ring",name:"NEURO RING",src:"/assets/projects/neuro-ring-forside.webp"},{id:"portfolio",name:"PORTFOLIO",src:"/assets/projects/portfolio-web.jpg"},{id:"patrickos",name:"PATRICKOS / WORKSPACE",src:"/assets/projects/patrickos-workspace.jpg"},{id:"wobs-app",name:"WOBS / APP",src:"/assets/projects/wobs-app.jpg"},{id:"neuro-app",name:"NEURO / APP",src:"/assets/projects/neuro-app.jpg"}];
export default function LaunchSequence({locale}:{locale:Locale}){
 const dialog=useRef<HTMLDialogElement>(null),[open,setOpen]=useState(false),[phase,setPhase]=useState("gallery"),[reduced,setReduced]=useState(true),time=useRef(0);const da=locale==="da";
 function start(){time.current=0;setPhase("gallery");setOpen(true)}
 function close(){setOpen(false);try{sessionStorage.setItem("journey-launch-v18","seen")}catch{};dialog.current?.close();document.documentElement.classList.remove("launch-open");}
 useEffect(()=>{const mq=matchMedia("(prefers-reduced-motion: reduce)"),update=()=>setReduced(mq.matches);update();mq.addEventListener("change",update);let seen=false;try{seen=sessionStorage.getItem("journey-launch-v18")==="seen"}catch{};if((!seen&&!location.hash)||new URLSearchParams(location.search).get("intro")==="1")start();return()=>{mq.removeEventListener("change",update);document.documentElement.classList.remove("launch-open")}},[]);
 useEffect(()=>{if(open){if(!dialog.current?.open)dialog.current?.showModal();document.documentElement.classList.add("launch-open")}else{dialog.current?.close();document.documentElement.classList.remove("launch-open")}},[open]);
 useEffect(()=>{if(!open||reduced)return;let frame=0,last=0;const tick=(now:number)=>{const dt=last?Math.min(now-last,80):0;last=now;if(!document.hidden){time.current+=dt;dialog.current?.style.setProperty("--launch-progress",String(Math.min(1,time.current/5200)));setPhase(time.current>4550?"leaving":time.current>1700?"logo":"gallery");if(time.current>=5200){close();return}}frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)},[open,reduced]);
 return <>
 <dialog ref={dialog} className="modal launch-dialog" data-phase={phase} data-reduced={reduced} aria-labelledby="launch-title" onCancel={e=>{e.preventDefault();close()}}><div className="modal-box launch-shell">
 <div className="launch-top"><span>PROJECT JOURNEY</span><span>WOBS / NEURO / NEURO RING / PORTFOLIO / PATRICKOS</span></div>
 <div className="launch-heading"><span>{da?"FRA NYSGERRIGHED TIL VIRKELIGHED":"FROM CURIOSITY TO REALITY"}</span><h2 id="launch-title">{da?"Idéer i bevægelse.":"Ideas in motion."}</h2><p>{da?"Fem projekter. Tusind forbindelser.":"Five projects. A thousand connections."}</p></div>
 <div className="launch-grid-space" aria-hidden="true"><div className="launch-grid-field">{[0,1,2].map(row=><div className="launch-grid-row" key={row}>{[0,1].map(copy=><div className="launch-grid-group" key={copy}>{slides.map((slide,i)=><figure key={slide.id} className={`launch-tile tile-${slide.id}`}><img src={slides[(i+row*2)%slides.length].src} alt="" width="1440" height="1000"/><figcaption><span>0{(i+row*2)%slides.length+1}</span>{slides[(i+row*2)%slides.length].name}<span>↗︎</span></figcaption></figure>)}</div>)}</div>)}</div></div>
 <LogoDust elapsed={time} active={open} reduced={reduced}/>
 <div className="launch-bottom"><span>{da?"DESIGN · TEKNOLOGI · MENNESKER":"DESIGN · TECHNOLOGY · PEOPLE"}</span><span>{da?"Udforsk det, der tager form.":"Explore what is taking shape."}</span></div>
 {reduced&&<form method="dialog" className="launch-entry" onSubmit={e=>{e.preventDefault();close()}}><button type="submit">{da?"Træd ind i projekterne":"Enter the projects"} →</button></form>}
 </div></dialog></>
}
