import { Arrow } from "../journey-experience";
import { mailTo } from "../kontakt";
import { PlayfulWord } from "../playful-type";
import type { Locale } from "../types";
import IdeaFlow from "./idea-flow";

// Skrevet med skillen «copywriting». Alle påstande står i .agents/product-marketing.md med kilde. Tilføj aldrig tal uden bevis.
const text = {
  da: {
    title: "Du har idéen.", words: ["Jeg tegner den.", "Jeg bygger den.", "Jeg udgiver den."],
    intro: "Jeg bygger med AI. Derfor er der kort vej, fra du fortæller mig en idé, til du kan se den bevæge sig på en skærm.",
    proof: "AI tager det tunge arbejde. Jeg finder historien, og du prøver siden, før den går i luften.",
    why: "Hvorfor vælge mig?",
    reasons: [
      { name: "Hurtigt i gang", line: "Med AI er vejen kort fra idé til færdig side. Så kan kunderne møde din idé, mens den stadig er ny." },
      { name: "Flere besøg", line: "Siden åbner hurtigt, også på mobilen, og er bygget, så Google forstår, hvad du laver. Det gør dig lettere at finde." },
      { name: "Flere, der bliver", line: "En historie, der bevæger sig, giver folk lyst til at scrolle videre. Undervejs lærer de dig at kende." },
      { name: "Flere kunder", line: "Der er altid kort vej til at købe, booke eller skrive. Når siden er i luften, ser vi på, hvad der virker, og gør den bedre." },
    ],
    act: "Fortæl mig om din idé",
  },
  en: {
    title: "You have the idea.", words: ["I design it.", "I build it.", "I launch it."],
    intro: "I build with AI. That makes it a short trip from telling me an idea to seeing it move on a screen.",
    proof: "AI does the heavy lifting. I find the story, and you try the site before it goes live.",
    why: "Why choose me?",
    reasons: [
      { name: "Off to a fast start", line: "With AI it is a short trip from idea to finished site. Customers get to meet your idea while it is still new." },
      { name: "More visits", line: "The site opens fast, on phones too, and is built so Google understands what you do. That makes you easier to find." },
      { name: "More who stay", line: "A story that moves makes people want to keep scrolling. Along the way they get to know you." },
      { name: "More customers", line: "Buying, booking or writing is always close at hand. Once the site is live, we look at what works and make it better." },
    ],
    act: "Tell me about your idea",
  },
};

/** Sidens afslutning: hvorfor man skal vælge Patrick, og hvordan man kommer i gang. */
export default function Pitch({ locale }: { locale: Locale }) {
  const t = text[locale];
  return <section className="pitch" aria-labelledby="pitch-title">
    <div className="pitch-top">
      <h2 id="pitch-title">{t.title}<br /><PlayfulWord text={t.words[0]} words={t.words} /></h2>
      <IdeaFlow locale={locale} />
      <div className="pitch-story"><p>{t.intro}</p><p>{t.proof}</p></div>
    </div>
    <div className="pitch-why"><h3>{t.why}</h3>
      <ul>{t.reasons.map(({ name, line }) => <li key={name}><h4>{name}</h4><p>{line}</p></li>)}</ul>
    </div>
    <a className="footer-type pitch-act" href={mailTo(locale, "project")}><span>{t.act}</span><Arrow /></a>
  </section>;
}
