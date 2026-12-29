import { Arrow } from "../journey-experience";
import { mailTo } from "../kontakt";
import type { Locale } from "../types";

// Procenten er Patricks egen (29.12.2026). Skriv aldrig priser i kroner, de varierer efter projekt og aftales direkte.
const text = {
  da: {
    title: "Hjemmesider omkring", saving: "40 til 60 % billigere", than: "end hos andre.",
    why: "Jeg bygger med AI. Den tager det tunge arbejde, og det kan mærkes på prisen. Jeg bruger tiden på din historie, designet og de detaljer, folk husker.",
    terms: "Hvor meget du sparer, varierer efter projekt. Prisen aftaler vi direkte, når jeg har hørt om din idé.",
    act: "Få en pris på din idé",
  },
  en: {
    title: "Websites for around", saving: "40 to 60% less", than: "than others charge.",
    why: "I build with AI. It does the heavy lifting, and you can feel it in the price. I spend my time on your story, the design and the details people remember.",
    terms: "How much you save varies by project. We agree on the price directly once I have heard about your idea.",
    act: "Get a price for your idea",
  },
};

/** Tilbuddet: hjernen vokser ud af browservinduet, mens man ruller ned til prisen. */
export default function Offer({ locale }: { locale: Locale }) {
  const t = text[locale];
  return <section className="offer" id="pris" aria-labelledby="pris-title">
    <div className="offer-text">
      <h2 id="pris-title">{t.title} <em>{t.saving}</em> {t.than}</h2>
      <p>{t.why}</p>
      <p>{t.terms}</p>
      <a className="offer-act" href={mailTo(locale, "project")}>{t.act}<Arrow /></a>
    </div>
    <div className="offer-scene" aria-hidden="true">
      <div className="offer-window"><div><i /><i /><i /><b /></div></div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/hjerne/hel-lille.webp" srcSet="/assets/hjerne/hel-lille.webp 1400w, /assets/hjerne/hel.webp 2800w" sizes="(max-width: 900px) 74vw, 36vw" alt="" width="1400" height="1389" loading="lazy" decoding="async" />
    </div>
  </section>;
}
