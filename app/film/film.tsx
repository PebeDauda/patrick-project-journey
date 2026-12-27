"use client";

import { useEffect, useRef } from "react";
import { presence } from "./tid";

type Light = { target: string; glow: string };

/** Lyset og støvet bag hele siden. Hvert kapitel har sit eget lys, og de glider over i hinanden. */
export default function Film({ lights }: { lights: Light[] }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layers = [...(root.current?.querySelectorAll<HTMLElement>("[data-light]") ?? [])].map((layer) => ({ layer, target: document.querySelector<HTMLElement>(layer.dataset.light!) }));
    let frame = 0;
    const draw = () => {
      frame = 0;
      for (const { layer, target } of layers) if (target) layer.style.opacity = presence(target.getBoundingClientRect(), innerHeight).toFixed(3);
    };
    const queue = () => { frame ||= requestAnimationFrame(draw); };
    draw();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", queue); removeEventListener("resize", queue); };
  }, []);

  useEffect(() => {
    const host = stage.current, main = host?.closest("main");
    if (!host || !main) return;
    let dispose: (() => void) | undefined, gone = false;
    import("./scene").then(({ mountFilm }) => { if (!gone) dispose = mountFilm(host, main); }).catch(() => {});
    return () => { gone = true; dispose?.(); };
  }, []);

  return (
    <div className="film" ref={root} aria-hidden="true">
      {lights.map(({ target, glow }) => <div className="film-light" key={target} data-light={target} style={{ background: glow }} />)}
      <div className="film-stage" ref={stage} />
      <div className="film-grain" />
    </div>
  );
}
