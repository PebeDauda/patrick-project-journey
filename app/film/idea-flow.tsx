import type { Locale } from "../types";

const text = {
  da: { label: "Fra din idé til en side, der er i luften: først tegnet, så bygget, så udgivet på skærm og telefon.", steps: ["Du fortæller", "Jeg tegner", "Jeg bygger med AI", "Den er live"] },
  en: { label: "From your idea to a live site: first drawn, then built, then published on screen and phone.", steps: ["You tell me", "I design", "I build with AI", "It is live"] },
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

/** Arbejdsprocessen som levende billede. Ordet i overskriften («tegner», «bygger», «udgiver») bestemmer trinnet, se .flow i film.css. */
export default function IdeaFlow({ locale }: { locale: Locale }) {
  const t = text[locale];
  return <figure className="flow">
    <div className="flow-scene" role="img" aria-label={t.label}>
      <svg className="flow-path" viewBox="0 0 700 460" aria-hidden="true"><path d="M92 128C104 236 40 300 128 344C168 364 200 330 236 300" /></svg>
      <div className="flow-window">
        <div className="flow-bar"><i /><i /><i /></div>
        <div className="flow-page">
          <svg className="flow-sketch" viewBox="0 0 640 400" aria-hidden="true">{strokes.map((d, i) => <path key={i} d={d} pathLength="1" style={{ "--n": i } as React.CSSProperties} />)}</svg>
          <div className="flow-blocks">{blocks.map((name, i) => <i key={name} className={`flow-${name}`} style={{ "--n": i } as React.CSSProperties} />)}</div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="flow-live" src="/assets/sider/teamnord-1.webp" alt="" width="2000" height="1250" loading="lazy" decoding="async" />
          <i className="flow-scan" />
        </div>
      </div>
      <svg className="flow-star" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 1C22 13 27 18 39 20C27 22 22 27 20 39C18 27 13 22 1 20C13 18 18 13 20 1Z" /></svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className="flow-phone"><img src="/assets/projects/neuro-ring-idag.webp" alt="" loading="lazy" decoding="async" /></div>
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
