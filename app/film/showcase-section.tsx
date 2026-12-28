"use client";

import { useEffect, useRef, useState } from "react";

type Item = { key: string; name: string; title: string; text: string; screen: (active: boolean) => React.ReactNode };
type Props = {
  id: string;
  title: string;
  intro: string;
  legend: string;
  items: Item[];
  links: (selected: number) => React.ReactNode;
};

/** Stor overskrift, levende skærm og en liste, der skifter skærmen. */
export default function ShowcaseSection({ id, title, intro, legend, items, links }: Props) {
  const [selected, select] = useState(0);
  const [auto, setAuto] = useState(false);
  const stage = useRef<HTMLDivElement>(null), chosen = useRef(false);

  // Skærmen bladrer selv videre, indtil man vælger noget.
  useEffect(() => {
    if (!stage.current) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const view = new IntersectionObserver(([entry]) => setAuto(entry.isIntersecting && !reduced.matches && !chosen.current), { threshold: 0.35 });
    view.observe(stage.current);
    return () => view.disconnect();
  }, []);
  useEffect(() => {
    if (!auto) return;
    const timer = setTimeout(() => select((selected + 1) % items.length), 7000);
    return () => clearTimeout(timer);
  }, [auto, selected, items.length]);
  const pick = (i: number) => { chosen.current = true; setAuto(false); select(i); };
  return (
    <section id={id} className="design-section" aria-labelledby={`${id}-title`}>
      <div className="design-intro">
        <h2 id={`${id}-title`}>{title}</h2>
        <p>{intro}</p>
      </div>
      <div className="design-stage" ref={stage}>
        <figure className="design-screen">
          <div className="clip-screen">
            {items.map(({ key, screen }, i) => <div key={key} data-on={selected === i}>{screen(selected === i)}</div>)}
          </div>
          <figcaption>{items[selected].name}</figcaption>
        </figure>
        <fieldset className="design-options" data-auto={auto}>
          <legend className="sr-only">{legend}</legend>
          {items.map((item, i) => (
            <label key={item.key}>
              <input type="radio" name={`${id}-choice`} value={i} checked={selected === i} onChange={() => pick(i)} onClick={() => pick(i)} />
              <span><strong>{item.title}</strong>{item.text}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <div className="design-links">{links(selected)}</div>
    </section>
  );
}
