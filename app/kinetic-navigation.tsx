"use client";
/* eslint-disable @next/next/no-html-link-for-pages -- fuld indlæsning giver browserens egen bløde overgang mellem siderne */
import { useEffect, useRef, useState } from "react";
import websites from "../content/websites.json";
import type { Locale } from "./types";
import ContactLinks from "./kontaktlinks";
import Klip from "./film/klip";
import ProjectScreen from "./film/project-screen";
import { projectList } from "./project-list";

const ids = ["top", "design", "projects", "process", "vision", "about"];
const chapters = {
  da: ["Begyndelsen", "Hjemmesidedesign", "Projekter", "Processen", "Forbindelser", "Mennesket"],
  en: ["The beginning", "Website design", "Projects", "The process", "Connections", "The person"],
};

type Props = {
  locale: Locale;
  onLocale: () => void;
  page?: "journey" | "sites" | "projects";
};

function Preview({ id, locale, active }: { id: string; locale: Locale; active: boolean }) {
  if (id.startsWith("projekt-")) return <ProjectScreen id={id.slice(8)} locale={locale} active={active} />;
  if (id === "process" || id === "vision") return <Klip site="project-journey" number={id === "process" ? 3 : 4} active={active} />;
  if (id === "top") return <Klip site="begyndelsen" active={active} />;
  if (id === "about") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="menu-portrait" src="/assets/patrick-portrait.webp" alt="" />;
  }
  const site = id === "design" ? "teamnord" : id === "projects" ? "wobs" : id;
  return <Klip site={site} active={active} />;
}

export default function KineticNavigation({ locale, onLocale, page = "journey" }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const hoverAfter = useRef(0);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [preview, setPreview] = useState("top");
  const da = locale === "da", home = page === "journey";
  const names = chapters[locale];
  const sites = websites.filter(site => site.locale === locale);
  const projects = projectList(locale).map(project => ({ id: `projekt-${project.id}`, slug: project.id, name: project.title, status: project.status }));
  const projectLabel = da ? "Projekter" : "Projects";
  const siteLabel = da ? "Hjemmesider" : "Websites";
  const chapterLabel = da ? "Kapitler" : "Chapters";
  const previews = [...ids.map((id, i) => ({ id, name: names[i] })), ...projects, ...sites];

  function show() {
    const menu = dialog.current;
    if (!menu || menu.open) return;
    setPreview(home ? ids[active] : page === "projects" ? projects[0].id : sites[0].id);
    menu.showModal();
    menu.focus({ preventScroll: true }); // ellers får «Luk» en ramme, selv når menuen åbnes med musen
    menu.scrollTop = 0;
    setOpen(true);
  }

  function close() {
    hoverAfter.current = performance.now() + 1200;
    dialog.current?.close();
    setOpen(false);
  }

  function go(event: React.MouseEvent<HTMLAnchorElement>) {
    close();
    const link = event.currentTarget;
    if (link.pathname !== location.pathname || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const section = document.getElementById(link.hash.slice(1) || "top");
    if (!section) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, "", link.href);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
    const heading = section.querySelector<HTMLElement>("h1,h2");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }

  const linkProps = (id: string) => ({
    "data-preview": preview === id,
    onPointerEnter: () => setPreview(id),
    onFocus: () => setPreview(id),
  });

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        let best = 0;
        ids.forEach((id, i) => {
          const section = document.getElementById(id);
          // «Forbindelser» toner frem på stedet og tæller først, når den kan ses.
          if (section && section.getBoundingClientRect().top < innerHeight * (id === "vision" ? -0.24 : 0.45)) best = i;
        });
        setActive(best);
        const max = document.documentElement.scrollHeight - innerHeight;
        document.documentElement.style.setProperty("--read-progress", String(max > 0 ? scrollY / max : 0));
      });
    };
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <>
    <header className="kinetic-header">
      <button className="kinetic-toggle" onClick={show} onPointerEnter={event => {
        if (performance.now() > hoverAfter.current && event.pointerType === "mouse" && matchMedia("(hover: hover) and (pointer: fine)").matches) show();
      }} aria-haspopup="dialog" aria-expanded={open}>
        MENU <svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26"><path d="M3 7h20M3 13h14M3 19h20" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
      </button>
      {home ? <span /> : <a className="site-back" href="/">{da ? "Rejsen" : "The journey"}</a>}
      <a href={home ? "#top" : "/"} className="journey-wordmark" aria-label="NEURODEVERGENTS · Patrick Bennett">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="journey-brand-logo" src="/assets/neurodevergents-lille.webp" srcSet="/assets/neurodevergents-mini.webp 600w, /assets/neurodevergents-lille.webp 960w" sizes="260px" alt="NEURODEVERGENTS" width="960" height="174" fetchPriority="high" />
      </a>
      <div className="header-actions">
        <button onClick={onLocale} aria-label={da ? "DA / EN, switch to English" : "DA / EN, skift til dansk"}>DA / EN</button>
      </div>
    </header>
    {home && <nav data-active={active} data-chapter={ids[active]} className="living-index" aria-label={da ? "Levende indholdsfortegnelse" : "Live contents"}>
      {names.map((name, i) => <a key={ids[i]} href={`#${ids[i]}`} aria-current={active === i ? "location" : undefined}><span>0{i + 1}</span><i /><b>{name}</b></a>)}
    </nav>}
    <dialog className="kinetic-dialog" tabIndex={-1} ref={dialog} aria-label={da ? "Indholdsfortegnelse" : "Contents"}
      onClose={() => { hoverAfter.current = performance.now() + 1200; setOpen(false); }}>
      <div className="kinetic-dialog-top">
        <span>PROJECT JOURNEY</span>
        <button onClick={close}>{da ? "Luk" : "Close"}<svg width="26" height="26" aria-hidden="true" viewBox="0 0 26 26"><path d="m4 4 18 18M22 4 4 22" stroke="currentColor" strokeWidth="1.5" /></svg></button>
      </div>
      <div className="kinetic-grid">
        <nav className="menu-chapters" aria-label={chapterLabel}>
          <h2>{chapterLabel}</h2>
          {ids.map((id, i) => <a key={id} href={`${home ? "" : "/"}#${id}`} {...linkProps(id)} onClick={go}>
            <small aria-hidden="true">0{i + 1}</small><span>{names[i]}</span>
          </a>)}
        </nav>
        <nav className="menu-sites" aria-label={projectLabel}>
          <h2><a href="/projekter" {...linkProps(projects[0].id)} onClick={go}>{projectLabel}
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true"><path d="M3 17 17 3M5 3h12v12" /></svg>
          </a></h2>
          {projects.map(project => <a key={project.id} href={`/projekter#${project.slug}`} {...linkProps(project.id)} onClick={go}>
            <span>{project.name}</span>
            <small>{project.status}</small>
          </a>)}
        </nav>
        <nav className="menu-sites" aria-label={siteLabel}>
          <h2><a href="/hjemmesider" {...linkProps(sites[0].id)} onClick={go}>{siteLabel}
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true"><path d="M3 17 17 3M5 3h12v12" /></svg>
          </a></h2>
          {sites.map(site => <a key={site.id} href={`/hjemmesider#${site.id}`} {...linkProps(site.id)} onClick={go}>
            <span>{site.name}</span>
            <small>{site.state === "live" ? "Live" : da ? "Under opbygning" : "In progress"}</small>
          </a>)}
        </nav>
        <div className="kinetic-preview" aria-hidden="true">
          <div className="clip-screen">
            {open && previews.map(({ id }) => <div key={id} data-on={preview === id}>
              <Preview id={id} locale={locale} active={preview === id} />
            </div>)}
          </div>
          <span>{previews.find(item => item.id === preview)?.name}</span>
        </div>
      </div>
      <div className="kinetic-dialog-bottom">
        <span>Patrick Bennett · 2026</span>
        <ContactLinks locale={locale} />
      </div>
    </dialog>
  </>;
}
