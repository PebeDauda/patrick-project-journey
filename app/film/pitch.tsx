import { Arrow } from "../journey-experience";
import { mailTo } from "../kontakt";
import { PlayfulWord } from "../playful-type";
import type { Locale } from "../types";

const text = {
  da: {
    title: "Du har idéen.", words: ["Jeg tegner den.", "Jeg bygger den.", "Jeg udgiver den."],
    intro: "Måske ligger den i en note på telefonen. Måske har du en hjemmeside, der ikke ligner dig længere. Fortæl mig om den, så finder vi det første skridt sammen.",
    proof: "Siden, du lige har scrollet igennem, er bygget på samme måde: fra en løs tanke til noget, man kan mærke.",
    why: "Hvorfor vælge mig?",
    reasons: [
      ["Du taler med den, der bygger", "Der er ingen mellemled. Jeg lytter, tegner og bygger, og du skriver direkte til mig."],
      ["Jeg begynder med dine kunder", "Jeg kommer fra salg, rekruttering, retail, natteliv, events og marketing. Derfor spørger jeg først, hvem du vil nå, og hvad de skal gøre."],
      ["Du ser det, før det er færdigt", "Jeg arbejder i små skridt. Du får noget at klikke på tidligt, mens det stadig er let at ændre."],
      ["Folk skal huske dig", "Jeg bruger film, bevægelse og 3D, når det hjælper din historie. Og siden skal fungere lige så godt på mobilen."],
    ],
    act: "Fortæl mig om din idé",
  },
  en: {
    title: "You have the idea.", words: ["I design it.", "I build it.", "I launch it."],
    intro: "Maybe it lives in a note on your phone. Maybe you have a website that no longer feels like you. Tell me about it, and we will find the first step together.",
    proof: "The site you just scrolled through was built the same way: from a loose thought to something you can feel.",
    why: "Why choose me?",
    reasons: [
      ["You talk to the person who builds it", "There is no one in between. I listen, design and build, and you write directly to me."],
      ["I start with your customers", "I come from sales, recruitment, retail, nightlife, events and marketing. So I first ask who you want to reach and what they should do."],
      ["You see it before it is finished", "I work in small steps. You get something to click on early, while it is still easy to change."],
      ["People should remember you", "I use film, motion and 3D when it helps your story. And the site has to work just as well on a phone."],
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
      <div className="closing-logo" data-film="logo"><img src="/assets/neurodevergents-3d.webp" alt="NeuroDevergents" width="3600" height="800" loading="lazy" /></div>
    </div>
    <div className="pitch-body">
      <div className="pitch-story"><p>{t.intro}</p><p>{t.proof}</p></div>
      <div className="pitch-why"><h3>{t.why}</h3>
        <dl>{t.reasons.map(([name, line]) => <div key={name}><dt>{name}</dt><dd>{line}</dd></div>)}</dl>
      </div>
    </div>
    <a className="footer-type pitch-act" href={mailTo(locale, "project")}><span>{t.act}</span><Arrow /></a>
  </section>;
}
