"use client";

import { useEffect, useRef, useState } from "react";

export const counts: Record<string, number> = { "ink-art": 4, teamnord: 4, wobs: 4, neuro: 3, portfolio: 4, "project-journey": 4, begyndelsen: 1 };

type Props = {
  site: string;
  /** 0 er et stillbillede: så vises kun poster. */
  number?: number;
  active: boolean;
  poster?: string;
  alt?: string;
};

export default function Klip({ site, number = 1, active, poster, alt = "" }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState("");
  const name = `${site}-${number}`;
  const image = poster || `/assets/sider/film/${name}.webp`;
  const movie = number > 0 && number <= (counts[site] ?? 0) && failed !== name;

  useEffect(() => {
    const video = ref.current;
    if (!video || !active || !("IntersectionObserver" in window)) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const dialog = video.closest("dialog");
    let near = false, visible = false, disposed = false;

    function sync() {
      if (!video || disposed) return;
      const covered = dialog ? !dialog.open : document.querySelector("dialog[open]");
      if (reduced.matches || document.hidden || covered) {
        video.pause();
        return;
      }
      if ((near || visible) && !video.hasAttribute("src")) video.src = `/assets/sider/film/${name}.mp4`;
      if (!visible) video.pause();
      else if (video.paused) {
        video.muted = true;
        video.play().catch((error) => {
          if (!disposed && error.name !== "AbortError") setFailed(name);
        });
      }
    }

    const approach = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      sync();
    }, { rootMargin: "360px 0px" });
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio > 0;
      sync();
    }, { threshold: [0, 0.001] });
    approach.observe(video);
    view.observe(video);
    const overlays = new MutationObserver(sync);
    document.querySelectorAll("dialog").forEach((el) => overlays.observe(el, { attributes: true, attributeFilter: ["open"] }));
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      disposed = true;
      video.pause();
      approach.disconnect();
      view.disconnect();
      overlays.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [active, movie, name]);

  if (!movie) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="klip" src={image} alt={alt} width={1440} height={900} loading="lazy" decoding="async" />;
  }
  return <video key={name} ref={ref} className="klip" muted loop playsInline preload="none" poster={image}
    width={1440} height={900} aria-hidden={!alt} aria-label={alt || undefined} onError={() => setFailed(name)} />;
}
