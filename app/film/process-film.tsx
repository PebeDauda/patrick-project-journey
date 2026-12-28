"use client";

import { useEffect, useRef, useState } from "react";
import { Arrow } from "../journey-experience";
import { PlayfulWord } from "../playful-type";
import type { Locale } from "../types";
import { arrive, BEATS, beat, clamp, pinned, ramp } from "./tid";

const text = {
  da: {
    steps: [
      ["Opdag", "En god idé starter med et spørgsmål. Jeg undersøger mennesket, behovet og det, der står i vejen."],
      ["Form", "Indsigterne bliver til en retning, man kan se og diskutere. Struktur, skitser og små prototyper gør valgene konkrete."],
      ["Byg", "Jeg bygger i små, afprøvelige skridt med AI som værktøj og menneskelig dømmekraft som styring."],
      ["Bevis", "Det skal holde uden for tegnebrættet. Jeg tester forløb, tilgængelighed og de antagelser, løsningen bygger på."],
      ["Skalér", "Det, der virker, kan forfines og genbruges. Næste skridt følger erfaringerne fra det faktiske arbejde."],
    ],
    needs: [
      ["neuro-ring", "NEURO Ring", "Når målinger skal give mening", "Hver måling får en forklaring.", "Hent tallene direkte fra ringen, og vis dem i et sprog, man forstår."],
      ["wobs", "WOBS", "Når erfaring skal finde retning", "Bekræft fakta før formuleringen.", "Forbind kandidatens egne erfaringer med et konkret jobbehov."],
      ["hjemmesider", "Hjemmesider", "Når en forretning skal ses", "Vis arbejdet, før du forklarer det.", "Lad film og billeder åbne siden, og gør vejen til kontakt kort."],
    ],
    choose: "Vælg et spørgsmål, og følg det hele vejen", insight: "Indsigten", checks: ["Forløb", "Tilgængelighed", "Antagelser"],
    process: "Arbejdsproces", see: "Se projektet", sites: "Se alle hjemmesider", all: "Se alle projekter", actual: "Det faktiske design", scroll: "Scroll, og se idéen tage form",
  },
  en: {
    steps: [
      ["Discover", "A good idea starts with a question. I explore the person, the need and what gets in the way."],
      ["Shape", "Insights become a direction we can see and discuss. Structure, sketches and small prototypes make choices tangible."],
      ["Build", "I build in small, testable steps, using AI as a tool and human judgment to guide the work."],
      ["Prove", "It needs to hold up beyond the drawing board. I test journeys, accessibility and the assumptions behind the solution."],
      ["Scale", "What works can be refined and reused. The next step follows what the actual work has taught us."],
    ],
    needs: [
      ["neuro-ring", "NEURO Ring", "When measurements should make sense", "Every measurement gets an explanation.", "Read the numbers directly from the ring and show them in words people understand."],
      ["wobs", "WOBS", "When experience needs direction", "Confirm the facts before the wording.", "Connect the candidate’s own experience with a concrete job need."],
      ["hjemmesider", "Websites", "When a business needs to be seen", "Show the work before you explain it.", "Let film and images open the site, and keep the path to contact short."],
    ],
    choose: "Choose a question and follow it all the way", insight: "The insight", checks: ["Journeys", "Accessibility", "Assumptions"],
    process: "Work process", see: "See the project", sites: "See all websites", all: "See all projects", actual: "The actual design", scroll: "Scroll and watch the idea take shape",
  },
};

// Væggen til sidst: 3 rækker × 5, med det valgte projekt i midten.
const WALL = ["teamnord-2", "ink-art-2", "portfolio-1", "wobs-2", "neuro-2", "portfolio-3", "teamnord-1", "", "ink-art-1", "wobs-1", "neuro-1", "neuro-4", "ink-art-3", "portfolio-2", "teamnord-3"];
const PHONES: Record<string, string> = { "neuro-ring": "/assets/projects/neuro-ring-idag.webp", wobs: "/assets/sider/wobs-mobil.webp", hjemmesider: "/assets/sider/hjemmesider-mobil.webp" };

export default function ProcessFilm({ locale }: { locale: Locale }) {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [need, setNeed] = useState(0);
  const [missing, setMissing] = useState("");
  const t = text[locale];
  const [id, name, , insight, action] = t.needs[need];
  const websites = id === "hjemmesider";

  useEffect(() => {
    const element = section.current!, next = element.parentElement!.querySelector<HTMLElement>("[data-film=vision]");
    let frame = 0;
    const draw = () => {
      frame = 0;
      const { t: now, active: step } = beat(pinned(element.getBoundingClientRect(), innerHeight));
      const set = (key: string, value: number) => element.style.setProperty(key, value.toFixed(4));
      set("--film", clamp(now / BEATS));
      set("--shot", ramp(now, 2.02, 2.3));
      set("--phone", ramp(now, 2.7, 3.12));
      set("--scan", clamp((now - 3.05) / 0.6));
      set("--wall", ramp(now, 3.72, 4.35));
      set("--gone", ramp(now, 4.72, 5));
      // Næste kapitel toner frem på samme sted, mens væggen forsvinder. Ingen tom skærm imellem.
      if (next) { const come = arrive(next.getBoundingClientRect(), innerHeight); next.style.setProperty("--in", come.toFixed(4)); next.dataset.hidden = String(come === 0); }
      setActive(step);
    };
    const queue = () => { frame ||= requestAnimationFrame(draw); };
    draw();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", queue); removeEventListener("resize", queue); };
  }, []);

  function go(step: number) {
    const element = section.current!, top = element.getBoundingClientRect().top + scrollY;
    const target = step === 0 ? 0.02 : step + 0.3;
    scrollTo({ top: top + ((element.offsetHeight - innerHeight) * target) / BEATS, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  return (
    <section className="process-film" id="process" ref={section} data-film="process" data-shot={id} data-step={active}>
      <div className="film-pin">
        <h2>{locale === "da" ? <>Sådan bliver en idé <PlayfulWord text="til noget virkeligt." words={["til noget virkeligt.", "til et første forsøg.", "til nye muligheder."]} /></> : <>How an idea <PlayfulWord text="becomes real." words={["becomes real.", "becomes a first attempt.", "opens new possibilities."]} /></>}</h2>

        <ol className="film-steps">
          {t.steps.map(([title, body], i) => (
            <li key={i} data-on={active === i} inert={active !== i}>
              <span className="film-count">0{i + 1} / 05</span>
              <h3>{title}</h3>
              <p>{body}</p>
              {i === 0 && (
                <div className="film-needs" role="group" aria-label={t.choose}>
                  <small>{t.choose}</small>
                  {t.needs.map(([key, project, question], n) => <button key={key} aria-pressed={need === n} onClick={() => setNeed(n)}><b>{project}</b>{question}</button>)}
                </div>
              )}
              {i === 1 && <div className="film-note" key={id}><small>{t.insight} · {name}</small><strong>{insight}</strong><span>{action}</span></div>}
              {i === 2 && <div className="film-note"><small>{t.actual}</small><strong>{websites ? "Team Nord + Ink & Art" : name}</strong><a href={websites ? "/hjemmesider" : `/projekter#${id}`}>{websites ? t.sites : t.see}<Arrow /></a></div>}
              {i === 3 && <ul className="film-checks">{t.checks.map((check, n) => <li key={check} style={{ "--n": n } as React.CSSProperties}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" pathLength="1" /></svg>{check}</li>)}</ul>}
              {i === 4 && <a className="film-all" href="/projekter">{t.all}<Arrow /></a>}
            </li>
          ))}
        </ol>

        <div className="film-view" aria-hidden="true">
          <div className="film-anchor" data-film="frame" />
          <div className="film-world">
            {WALL.map((src, i) => {
              const center = !src;
              return (
                <figure key={i} className={center ? "film-shot" : "film-tile"} style={{ "--x": (i % 5) - 2, "--y": Math.floor(i / 5) - 1 } as React.CSSProperties}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={center ? `/assets/sider/${id}-1.webp` : `/assets/sider/smaa/${src}.webp`} alt="" width={center ? 2000 : 960} height={center ? 1250 : 600} loading="lazy" decoding="async" />
                  {center && <i className="film-scan" />}
                </figure>
              );
            })}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {PHONES[id] && missing !== id && <div className="film-phone"><img src={PHONES[id]} alt="" width={390} height={844} onError={() => setMissing(id)} /></div>}
        </div>

        <nav className="film-nav" aria-label={t.process}>
          {t.steps.map(([title], i) => <button key={title} aria-current={active === i ? "step" : undefined} onClick={() => go(i)}><span>0{i + 1}</span>{title}</button>)}
          <i />
        </nav>
      </div>
    </section>
  );
}
