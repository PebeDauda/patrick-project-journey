import { Arrow } from "../journey-experience";
import { mailTo } from "../kontakt";
import { PlayfulWord } from "../playful-type";
import type { Locale } from "../types";

// Skrevet med skillen «copywriting». Alle påstande står i .agents/product-marketing.md med kilde. Tilføj aldrig tal uden bevis.
const inkArt = "https://inkandart.dk/", teamNord = "https://teamnord-demo.pages.dev";
const text = {
  da: {
    title: "Du har idéen.", words: ["Jeg tegner den.", "Jeg bygger den.", "Jeg udgiver den."],
    intro: "Før jeg byggede hjemmesider, fik jeg folk til at møde op. På natklubben Penthouse stod jeg for marketing og PR, styrede over 40 promotere, og i weekenderne kom der mere end 1.200 gæster gennem døren.",
    proof: "Nu bygger jeg hjemmesider og apps. Jeg begynder stadig med at spørge, hvem der skal komme, og hvad de skal gøre, når de er der.",
    why: "Hvorfor vælge mig?",
    reasons: [
      { name: "Siden skal tage imod kunder", line: "Ink & Art i Larsbjørnsstræde har fået onlinebooking, priser, artister og deres egen butikskalender. Siden er i brug, så du kan selv gå ind og prøve den.", href: inkArt, link: "Prøv Ink & Art" },
      { name: "Du prøver den, før den går i luften", line: "Jeg bygger en prototype, du kan klikke rundt i. Først når du har sagt god for den, bliver den udgivet." },
      { name: "Selv en nedrivning kan fortælles", line: "Team Nord udlejer mandskab og river bygninger ned. På deres nye side følger film og tegninger med, når du scroller.", href: teamNord, link: "Se demoen" },
      { name: "Du skriver direkte til mig", line: "Den, du fortæller idéen til, er også den, der tegner og bygger den." },
    ],
    act: "Fortæl mig om din idé",
  },
  en: {
    title: "You have the idea.", words: ["I design it.", "I build it.", "I launch it."],
    intro: "Before I built websites, I got people to show up. At the nightclub Penthouse I ran marketing and PR, managed more than 40 promoters, and over 1,200 guests came through the doors on weekends.",
    proof: "Now I build websites and apps. I still start by asking who should come, and what they should do once they are there.",
    why: "Why choose me?",
    reasons: [
      { name: "The site should bring in customers", line: "Ink & Art in Copenhagen now has online booking, prices, artists and its own studio calendar. The site is in use, so you can go and try it yourself.", href: inkArt, link: "Try Ink & Art" },
      { name: "You try it before it goes live", line: "I build a prototype you can click through. It is published once you have approved it." },
      { name: "Even demolition has a story", line: "Team Nord hires out crews and takes buildings down. On their new site, film and drawings move along as you scroll.", href: teamNord, link: "See the demo" },
      { name: "You write directly to me", line: "The person you tell your idea to is also the one who designs and builds it." },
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
        <dl>{t.reasons.map(({ name, line, href, link }) => <div key={name}><dt>{name}</dt><dd>{line}{href && <> <a href={href} target="_blank" rel="noreferrer">{link}</a></>}</dd></div>)}</dl>
      </div>
    </div>
    <a className="footer-type pitch-act" href={mailTo(locale, "project")}><span>{t.act}</span><Arrow /></a>
  </section>;
}
