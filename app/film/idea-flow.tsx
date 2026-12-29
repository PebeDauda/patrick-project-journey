import { useEffect, useId, useRef } from "react";
import type { Locale } from "../types";

const text = {
  da: { label: "Fra din idé til en side, der er i luften: først tegnet, så bygget. Til sidst lyser idéen på en bakketop, og folk følger vejen op til den.", steps: ["Du fortæller", "Jeg tegner", "Jeg bygger med AI", "Folk finder den"] },
  en: { label: "From your idea to a live site: first drawn, then built. At last the idea shines on a hilltop, and people follow the road up to it.", steps: ["You tell me", "I design", "I build with AI", "People find it"] },
};
// Skitsen. Hver streg tegnes for sig, i den rækkefølge hånden ville tage dem.
const strokes = [
  "M26 30C170 25 420 33 614 28C617 96 611 170 615 214C430 219 200 211 27 216C23 150 29 90 26 30",
  "M60 84C120 78 190 88 286 81", "M60 112C110 107 170 116 232 110", "M62 150C100 146 140 148 172 147C174 160 171 172 173 182C140 185 98 181 62 184C59 172 63 161 62 150",
  "M352 198L424 108L470 158L506 122L590 196", "M548 78C562 70 580 82 574 96C566 110 544 104 545 88C545 84 546 80 548 78",
  "M28 244C90 240 150 247 204 243C207 290 201 332 205 368C140 372 86 366 29 369C25 330 31 286 28 244",
  "M232 243C300 247 360 240 408 244C411 290 406 330 409 368C350 372 290 365 233 369C229 330 235 290 232 243",
  "M437 244C500 240 560 247 614 243C617 290 611 332 615 368C550 371 500 366 438 369C434 330 440 288 437 244",
];
const blocks = ["hero", "title", "line", "button", "photo", "one", "two", "three"];

// Folk på vejen. n er pladsen i rækken, farven skifter, så de ikke ligner kopier.
const walkers = ["#fbf4ea", "#f3b1bd", "#ffd9a0", "#fbf4ea", "#e98aa8", "#f3b1bd", "#ffd9a0"];

/** Skitsens bjerge og sol er blevet til et sted: idéen lyser på toppen, og folk finder vej. Samme billede på skærm og telefon. */
export function Place({ phone = false }: { phone?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return <svg className={phone ? "flow-place" : "flow-place flow-live"} viewBox={phone ? "366 0 185 400" : "0 0 640 400"} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id={`${id}s`} x2="0" y2="1"><stop stopColor="#24102f" /><stop offset=".6" stopColor="#6b2f68" /><stop offset="1" stopColor="#c8567f" /></linearGradient>
      <radialGradient id={`${id}g`}><stop stopColor="#fff1cf" /><stop offset=".22" stopColor="#ffc890" stopOpacity=".75" /><stop offset=".55" stopColor="#f0719a" stopOpacity=".28" /><stop offset="1" stopColor="#f0719a" stopOpacity="0" /></radialGradient>
      <linearGradient id={`${id}r`} x2="0" y2="1"><stop stopColor="#ffe3b0" /><stop offset="1" stopColor="#f08fa6" /></linearGradient>
      <linearGradient id={`${id}h`} x2="0" y2="1"><stop stopColor="#8a3d78" /><stop offset="1" stopColor="#4a2156" /></linearGradient>
    </defs>
    <path fill={`url(#${id}s)`} d="M0 0H640V400H0Z" />
    <path className="flow-stars" d="M330 40h.1M392 92h.1M548 38h.1M604 96h.1M300 128h.1M576 150h.1M250 34h.1M516 80h.1M372 24h.1M620 30h.1M42 40h.1M200 190h.1" />
    <path fill="#843c74" d="M0 262C60 222 104 236 156 210C214 182 262 240 330 226C410 210 540 196 640 236V400H0Z" />
    <circle className="flow-glow" cx="458" cy="140" r="180" fill={`url(#${id}g)`} />
    <path fill={`url(#${id}h)`} d="M0 330C120 296 220 300 300 276C370 254 400 196 458 194C516 196 548 250 640 268V400H0Z" />
    <path fill={`url(#${id}r)`} d="M452 197C440 214 500 224 486 244C466 272 372 262 368 296C364 332 476 330 440 400H548C566 326 420 322 424 298C428 278 520 276 524 246C526 224 456 214 464 197Z" />
    <path fill="#2b1236" d="M0 372C70 344 170 352 250 372C310 388 350 392 384 400H0ZM640 350C606 352 584 372 566 400H640Z" />
    <g className="flow-sun" transform="translate(387 86) scale(1)">
      <path fill="#fff3d6" d="M71 26C54 26 43 38 43 53C43 63 49 69 53 75C56 79 57 81 57 85H85C85 81 86 79 89 75C93 69 99 63 99 53C99 38 88 26 71 26Z" />
      <path className="flow-wire" d="M63 84V66L58 57L65 61L71 55L77 61L84 57L79 66V84" />
      <path className="flow-foot" d="M59 91H83M62 99H80M66 107H76" />
    </g>
    {walkers.map((fill, n) => <g key={n} className="flow-walker" style={{ "--n": n } as React.CSSProperties}><g>
      <ellipse cy="1" rx="11" ry="3" fill="#2b123655" /><path fill={fill} d="M0 -27C8 -27 10 -8 11 0H-11C-10 -8 -8 -27 0 -27Z" /><circle cy="-32" r="7" fill="#3a1a45" /><circle cx="13" cy="-12" r="8" fill="#ffd89a" opacity=".45" /><circle cx="13" cy="-12" r="3.4" fill="#fff6df" />
    </g></g>)}
    {phone ? <><rect x="392" y="42" width="132" height="13" rx="4" fill="#f9f3ec" /><rect x="412" y="64" width="92" height="8" rx="4" fill="#e6c6d3" /></>
      : <><rect x="58" y="68" width="230" height="28" rx="5" fill="#f9f3ec" /><rect x="58" y="108" width="173" height="16" rx="5" fill="#e6c6d3" /><rect className="flow-cta" x="58" y="148" width="115" height="36" rx="7" fill="#e2487f" /></>}
  </svg>;
}

/** Arbejdsprocessen som levende billede. Ordet i overskriften («tegner», «bygger», «udgiver») bestemmer trinnet, se .flow i film.css. */
export default function IdeaFlow({ locale }: { locale: Locale }) {
  const t = text[locale], host = useRef<HTMLElement>(null);
  // Uden for skærmen står alting stille, så siden ikke arbejder forgæves.
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => { el.toggleAttribute("data-hviler", !entry.isIntersecting); }, { rootMargin: "120px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return <figure className="flow" ref={host} data-hviler="">
    <div className="flow-scene" role="img" aria-label={t.label}>
      <svg className="flow-path" viewBox="0 0 700 460" aria-hidden="true"><path d="M92 128C104 236 40 300 128 344C168 364 200 330 236 300" /></svg>
      <div className="flow-window">
        <div className="flow-bar"><i /><i /><i /></div>
        <div className="flow-page">
          <svg className="flow-sketch" viewBox="0 0 640 400" aria-hidden="true">{strokes.map((d, i) => <path key={i} d={d} pathLength="1" style={{ "--n": i } as React.CSSProperties} />)}</svg>
          <div className="flow-blocks">{blocks.map((name, i) => <i key={name} className={`flow-${name}`} style={{ "--n": i } as React.CSSProperties} />)}</div>
          <Place />
          <i className="flow-scan" />
        </div>
      </div>
      <svg className="flow-star" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 1C22 13 27 18 39 20C27 22 22 27 20 39C18 27 13 22 1 20C13 18 18 13 20 1Z" /></svg>
      <div className="flow-phone"><Place phone /></div>
      <svg className="flow-idea" viewBox="0 0 150 150" aria-hidden="true">
        {[9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map((k) => <path key={k} transform={`translate(${k * 0.6} ${k})`} fill={k > 7 ? "#7a2350" : k ? "#d1447a" : "#fbf4ea"}
          d="M40 14H102C120 14 132 26 132 44V78C132 96 120 108 102 108H72L46 132C43 135 38 133 38 129V108C21 107 10 96 10 78V44C10 26 22 14 40 14Z" />)}
        <path className="flow-bulb" d="M71 30C57 30 47 40 47 53C47 62 52 67 56 72C58 75 59 77 59 80H83C83 77 84 75 86 72C90 67 95 62 95 53C95 40 85 30 71 30Z" />
        <path className="flow-base" d="M61 86H81M64 93H78" />
        <path className="flow-rays" d="M71 16V22M36 36L41 40M106 36L101 40M30 58H37M112 58H105" />
      </svg>
    </div>
    <ol className="flow-steps">{t.steps.map((step, i) => <li key={step} style={{ "--n": i } as React.CSSProperties}>{step}</li>)}</ol>
  </figure>;
}
