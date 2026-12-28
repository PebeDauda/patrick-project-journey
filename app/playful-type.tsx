"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Locale } from "./types";

const HOLD = 5200, DECODE = 1150;
const lines = (value: string) => value.split(/([øØ])/).map((part, i) => /[øØ]/.test(part) ? <span className="kern-oe" key={i}>{part}</span> : part);
/** Tegnene er 0 og 1, indtil de er læst. Mellemrum og tegn bliver stående. */
const scramble = (text: string, elapsed: number) => {
  const read = Math.max(0, Math.floor(((elapsed - 240) / 850) * text.length));
  return [...text].map((char, i) => /\s|[.,!?]/.test(char) || i < read ? char : String(((i * 13 + Math.floor(elapsed / 60) * 7) % 3) % 2)).join("");
};

/**
 * Et ord, der skifter. Alle ordene ligger usynligt oven på hinanden og holder pladsen, så intet rykker sig.
 * Hvert ord holder også sin egen bredde, mens tallene ruller, så linjen aldrig knækker undervejs.
 */
export function PlayfulWord({ text: first, className = "", words }: { text: string; className?: string; words?: string[] }) {
  const phrases = words?.length ? words : [first], all = phrases.join("|");
  const [index, setIndex] = useState(0), [display, setDisplay] = useState<string | null>(null);
  const host = useRef<HTMLSpanElement>(null), visible = useRef(false), play = useRef<() => void>(() => {});
  const now = index % phrases.length, text = phrases[now], shown = (display?.length === text.length ? display : text).split(" ");

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    // Et ord, der er på skærmen fra start, bliver stående. Kun ord, man ruller ned til, bliver læst frem.
    let first = true;
    const observer = new IntersectionObserver(([entry]) => {
      const before = visible.current || (first && entry.isIntersecting);
      first = false;
      visible.current = entry.isIntersecting;
      if (entry.isIntersecting && !before) play.current();
    }, { threshold: 0.25 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!all.includes("|")) return;
    const timer = setInterval(() => {
      const box = host.current?.getBoundingClientRect();
      if (box && box.bottom > 0 && box.top < innerHeight && allowed(host.current) && !document.documentElement.classList.contains("launch-open")) setIndex((i) => i + 1);
    }, HOLD);
    return () => clearInterval(timer);
  }, [all]);

  // Før skærmen tegnes, ellers blinker det færdige ord frem, inden det begynder at rulle.
  useLayoutEffect(() => {
    let frame = 0;
    const start = () => {
      cancelAnimationFrame(frame);
      if (!visible.current || !allowed(host.current)) return setDisplay(null);
      const from = performance.now();
      let last = 0;
      setDisplay(scramble(text, 0));
      const tick = (time: number) => {
        const elapsed = time - from;
        if (elapsed >= DECODE || !visible.current || !allowed(host.current)) return setDisplay(null);
        if (elapsed - last >= 60) { last = elapsed; setDisplay(scramble(text, elapsed)); }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    play.current = start;
    start();
    return () => cancelAnimationFrame(frame);
  }, [text]);

  return <span ref={host} className={`playful-word ${className}`} data-word={text} data-index={now} data-decoding={display !== null}>
    <span className="sr-only">{text}</span>
    <span aria-hidden="true" className="decode-phrase">
      {phrases.map((phrase, i) => <span key={i} className="decode-room" data-on={i === now}>
        {phrase.split(" ").map((word, k) => <span key={k}>{k > 0 && " "}<span className="decode-part"><span className="decode-measure">{lines(word)}</span>{i === now && <span className="decode-result">{lines(shown[k] ?? word)}</span>}</span></span>)}
      </span>)}
    </span>
  </span>;
}

function allowed(el: HTMLElement | null) {
  return !document.hidden && !matchMedia("(prefers-reduced-motion: reduce)").matches && el?.closest("[data-motion]")?.getAttribute("data-motion") !== "paused";
}

export function OpeningHeadline({ locale }: { locale: Locale }) {
  const da = locale === "da", words = da ? ["mærkes.", "prøves.", "opleves."] : ["be felt.", "be tried.", "come alive."];
  return <div className="opening-type">
    <div className="type-kicker"><span aria-hidden="true">✳︎</span>{da ? "FRA TANKE TIL NOGET VIRKELIGT" : "FROM A THOUGHT TO SOMETHING REAL"}</div>
    <h1><span className="opening-statement">{da ? "Idéer skal" : "Ideas should"}</span> <span className="opening-word-slot"><PlayfulWord text={words[0]} words={words} className="opening-playful" /></span></h1>
  </div>;
}
