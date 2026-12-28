"use client";

import { useEffect, useRef } from "react";
import { presence } from "./tid";

type Light = { target: string; glow: string };

/** Processoren kan også tegne 3D, men så hakker hele siden. Navnet afslører det, når browseren ikke selv siger fra. */
const SOFTWARE = "swiftshader|llvmpipe|softpipe|software|basic render";

function probe(canvas: HTMLCanvasElement | OffscreenCanvas, software: string) {
  const ask = (strict: boolean) => canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: strict }) as WebGL2RenderingContext | null;
  const gl = ask(true);
  // Kan der slet ikke åbnes 3D her, ved vi ikke nok (ældre Safari kan det kun på selve siden).
  if (!gl) return ask(false) ? "nej" : "ukendt";
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return new RegExp(software, "i").test(name) ? "nej" : "ja";
}

/** Uden grafikkort kan alene spørgsmålet låse siden i flere sekunder. Derfor stilles det i en baggrundstråd. */
async function canPlay() {
  const here = () => { try { return probe(document.createElement("canvas"), SOFTWARE) === "ja"; } catch { return false; } };
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") return here();
  let worker: Worker | undefined, url = "";
  try {
    url = URL.createObjectURL(new Blob([`let a="ukendt";try{a=(${probe})(new OffscreenCanvas(1,1),${JSON.stringify(SOFTWARE)})}catch{}postMessage(a)`], { type: "text/javascript" }));
    const helper = worker = new Worker(url);
    const answer = await new Promise<string>((resolve) => { helper.onmessage = (event) => resolve(event.data); helper.onerror = () => resolve("ukendt"); });
    return answer === "ukendt" ? here() : answer === "ja";
  } catch { return here(); }
  finally { worker?.terminate(); URL.revokeObjectURL(url); }
}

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
    canPlay().then(async (yes) => {
      if (gone) return;
      if (!yes) { main.dataset.udenFilm = ""; return; }
      const { mountFilm } = await import("./scene");
      if (!gone) dispose = mountFilm(host, main);
    }).catch(() => { main.dataset.udenFilm = ""; });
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
