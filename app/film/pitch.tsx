import { Arrow } from "../journey-experience";
import { mailTo } from "../kontakt";
import { PlayfulWord } from "../playful-type";
import type { Locale } from "../types";

// Skrevet med skillen «copywriting». Alle påstande står i .agents/product-marketing.md med kilde. Tilføj aldrig tal uden bevis.
const inkArt = "https://inkandart.dk/", teamNord = "https://teamnord-demo.pages.dev";
const text = {
  da: {
    title: "Du har idéen.", words: ["Jeg tegner den.", "Jeg bygger den.", "Jeg udgiver den."],
    intro: "Jeg bygger med AI. Derfor er der kort vej, fra du fortæller mig en idé, til du kan se den bevæge sig på en skærm.",
    proof: "AI tager det tunge arbejde. Jeg finder historien, former den og bliver ved, til den føles rigtig.",
    why: "Hvorfor vælge mig?",
    reasons: [
      { name: "Fra idé til app på en eftermiddag", line: "Lidt i tre begyndte jeg på en app til min smartring. Et par minutter over fire lå den første udgave på min telefon.", href: "/projekter", link: "Se NEURO Ring" },
      { name: "Din historie som film", line: "Jeg bygger sider, der fortæller. Hos Team Nord følger film og tegninger med, når du scroller, og selv en nedrivning får en begyndelse og en slutning.", href: teamNord, link: "Se demoen" },
      { name: "Flot, og til at bruge", line: "Ink & Art i Larsbjørnsstræde har fået onlinebooking, priser, artister og deres egen butikskalender. Siden er i brug, så du kan selv prøve den.", href: inkArt, link: "Prøv Ink & Art" },
      { name: "Du prøver den, før den går i luften", line: "Du får en prototype, du kan klikke rundt i. Først når du har sagt god for den, bliver den udgivet." },
    ],
    act: "Fortæl mig om din idé",
  },
  en: {
    title: "You have the idea.", words: ["I design it.", "I build it.", "I launch it."],
    intro: "I build with AI. That makes it a short trip from telling me an idea to seeing it move on a screen.",
    proof: "AI does the heavy lifting. I find the story, shape it and keep going until it feels right.",
    why: "Why choose me?",
    reasons: [
      { name: "From idea to app in an afternoon", line: "Just before three I started on an app for my smart ring. A few minutes past four, the first version was on my phone.", href: "/projekter", link: "See NEURO Ring" },
      { name: "Your story as a film", line: "I build sites that tell stories. For Team Nord, film and drawings move along as you scroll, and even a demolition gets a beginning and an end.", href: teamNord, link: "See the demo" },
      { name: "Beautiful, and made to be used", line: "Ink & Art in Copenhagen now has online booking, prices, artists and its own studio calendar. The site is in use, so you can try it yourself.", href: inkArt, link: "Try Ink & Art" },
      { name: "You try it before it goes live", line: "You get a prototype you can click through. It is published once you have approved it." },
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
        <dl>{t.reasons.map(({ name, line, href, link }) => <div key={name}><dt>{name}</dt><dd>{line}{href && <> <a href={href} {...(href.startsWith("/") ? {} : { target: "_blank", rel: "noreferrer" })}>{link}</a></>}</dd></div>)}</dl>
      </div>
    </div>
    <a className="footer-type pitch-act" href={mailTo(locale, "project")}><span>{t.act}</span><Arrow /></a>
  </section>;
}
