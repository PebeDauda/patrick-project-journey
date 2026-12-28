/* eslint-disable @next/next/no-html-link-for-pages -- fuld indlæsning giver browserens egen bløde overgang mellem siderne */
import { Arrow } from "./journey-experience";

export const metadata = { title: "Siden findes ikke | NeuroDevergents", robots: { index: false } };

/** Vises ved en forkert adresse. Sproget kendes ikke her, så begge står der. */
export default function NotFound() {
  return (
    <main className="v4 lost">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <a href="/"><img src="/assets/neurodevergents-lille.webp" alt="NeuroDevergents" width={960} height={174} /></a>
      <div>
        <h1>Her er historien <em>ikke skrevet endnu.</em></h1>
        <p>Siden findes ikke. Den er flyttet, eller også er adressen stavet forkert.</p>
        <p lang="en">This page does not exist. It has moved, or the address is misspelled.</p>
        <nav aria-label="Videre"><a href="/">Tilbage til rejsen<Arrow /></a><a href="/hjemmesider">Se hjemmesiderne<Arrow /></a></nav>
      </div>
    </main>
  );
}
