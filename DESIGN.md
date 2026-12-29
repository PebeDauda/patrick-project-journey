# Design · NeuroDevergents / Project Journey

## Retning (27.12.2026)
Én sammenhængende optagelse. Introens logo bliver til støv, og det støv løber gennem siden: spørgsmål, skitse, rigtigt skærmbillede, projektvæg, hjerne og til sidst logoet igen. Farver: mørk blomme, rosa, varm creme. Skrifter: Barlow Condensed og Manrope. Siden er altid mørk.

## Regler
- Sektioner har ingen egen baggrund. Kapitlets lys ligger i `lights` og glider over i det næste.
- Hvert filmtrin skal betyde noget. Støvet former altid noget, der hører til teksten.
- Teksten må aldrig dækkes af støv, væg eller hjerne.
- Hjernen laves af `scripts/skarp-hjerne.py`. Brug aldrig den gamle 1400 px fil i stor størrelse.

## Patricks valg
- Beholdt: introen fra version 4 med den skrå projektvæg og logoet, der bliver til støv.
- Fravalgt: sløret hjerne ved zoom, hårde snit mellem sektioner («cuttet af»), processen som tomme kolonner («kedeligt»), august-versionens intro, low-poly, wireframes, reststøv, trekantede skår.

## Billedhistorik
Hjernen er Patricks eksisterende illustration, gjort skarp uden at ændre motivet. Skærmbilleder af siderne laves med `scripts/sidebilleder.mjs`. NeuroDevergents-logoet er den originale fil.

## Afvist 27.12.2026, prøves ikke igen
- Gennemsigtig menulinje: «Det her overlapper.»
- Lilla logobånd med logoer i hver sin farve: «ikke pæne».
- Flad lyserød menu uden hjemmesider.
- Skyder og bundlinje på forsiden: «hjernen skal bare automatisk være filmisk og motion».
- Pauseknap i menulinjen.
- Samme sted på en side vist to gange i en strimmel, og strimler, der ender på et stillbillede.
- Rækker, hvor kolonnerne ikke flugter: brug faste kolonnebredder i lister, aldrig `auto`.

## Valgt 27.12.2026
- Hjernen med relief, hvor folderne fanger lys og en tanke løber gennem furerne: «mega flot». Logoet kredser om den «på en rolig og fed måde»: 17 sekunder pr. omgang, langsomst foran.
- Hver side vises med filmklip fra tre til fire forskellige steder.
- Logoet om hjernen har samme relief og lys som hjernen og ligger tæt på den. Høj forskydning gør bogstaverne ulæselige.
- Hjernen skifter form og mønster efter ordet i overskriften: bane, spiral, træ. Den samler sig altid til en hel hjerne mellem to ord.
- Kort afstand mellem de to linjer i forsidens overskrift.

## Pakke 04, 28.12.2026
- Patrick om «Begyndelsen» i menuen med stillbilledet af hjernen: «ret kedelig». Han vil have «en fed filmisk motion animation», der viser en idé i forbindelse med hjernen.
- Tre prøver: Indefra, Gnisten, Løse tanker (`qa/04-neuro-ring/proever/`). Patrick valgte Indefra.
- NEURO Ring vises som tre telefoner, hvor den valgte står forrest. Skærmbillederne er fra simulatoren med appens demodata, aldrig Patricks egne målinger.
- **Projekter** har samme opbygning som Hjemmesidedesign (Patrick: «en stor fed overskrift PROJEKTER»): stor overskrift, levende skærm og liste (`app/film/showcase-section.tsx`). De fulde kort og deres status ligger på `/projekter`, så forsiden er kort. Et fælles statuspanel under kortene er kasseret.
- Linktekster skal passe til målet: «Se alle projekter» går til `/projekter`, «Se alle hjemmesider» til `/hjemmesider`.
- «Send en impuls» er fjernet: «ligegyldig funktion».
- I «Forbindelser» må støvhjernen og folderne aldrig ses samtidig. Folderne er hjemme, før hjernen glider over i støv.
- **3D-logoet** (`app/film/logo3d.ts`) har tykke bogstaver og lys som logoet om hjernen. Det bruges nederst på siderne. Stillbilledet laves med `node scripts/logo3d.mjs`. Det lille logo i toppen er fladt, så det kan læses.
- Portfolio er en hjemmeside og må ikke stå under Projekter (Patrick).
- «Sådan bliver en idé» bruger NEURO Ring, WOBS og hjemmesiderne (Team Nord og Ink & Art på én delt skærm, Ink & Art på telefonen). Billederne laves med `node scripts/processbilleder.mjs`.
- Introen viser hverken projektnavne øverst eller logo: «den fremgår nok på hjemmesiden». Den varer 3,8 sekunder.
- Logobåndet viser 3D-figurer i samme metal med pink kant (Patrick: «skide godt arbejde med ringen»): WOBS er en dokumentmappe, NEURO er hjernen med logoet foran, NEURO Ring er ringen, PatrickOS er en computer. Laves med `node scripts/baand-3d.mjs`. Website-templates er Patricks egen template, ikke et projekt, og nævnes ikke på siden.
- WOBS i jakkesæt (`scripts/jakkesaet.ts` og `wobs-executive` i `scripts/baand-3d.ts`) ligger kun i grafikmappen. Første udgave blev kasseret 28.12.2026: «Grafisk halter den lidt» og «Selve jakkesættet er også dårlig opløsning». Lære: et fladt billede bøjet i dybden bliver udtværet i siden, når det drejer. Byg en lukket form, giv siderne deres egen tegning, og tegn små kilder om som vektor.
- Salgstalen er ét opslag på fire fælles spalter: overskrift og tekst til venstre, processen til højre, de fire grunde og kontaktlinjen på samme linjer nedenunder (Patrick 28.12.2026: «få det til at stå pænt og hænge sammen»).
- På computer (fra 1151 × 680) står hele salgstalen med kontakt på én skærm uden scroll. Alt skalerer med `--h` i `film.css`. Kontaktlinjen: logo til venstre, mail og LinkedIn i midten, portfolio til højre, på samme højde (Patrick 28.12.2026).
- Undersiden Hjemmesider viser én hel skærm inden for sidens højre kant, og siderne glider inde i skærmen. Den skrå billedstrimmel, der gik ud over kanten og tonede mørkt, er kasseret (Patrick 29.12.2026: «går igen udover kanten» og «en underlig sort skygge»). Topbjælken tager scenens farve, så den aldrig ses som en sort kant.
- 3D-scenen starter kun med et rigtigt grafikkort (`canPlay` i `film.tsx`) og stopper selv, hvis maskinen ikke kan følge med. Uden 3D står stilbilledet, og designet træder frem trin for trin i processen (`data-uden-film`). Tjek altid begge udgaver. Google måler uden grafikkort. Spørg altid om grafikkortet i en baggrundstråd: på selve siden låste spørgsmålet browseren i 4 sekunder.
- Animationer uden for skærmen holder pause. Logobåndets figurer ligger som AVIF med WebP som reserve (`scripts/baand-3d.mjs`).
- Portfolio er mørk og filmisk siden 29.12.2026 og ligger på https://patrickbennett.pages.dev/. Klippene er lampen, pærerne, UV-lyset og Lilys rejse, altid optaget på dansk (`sidefilm.mjs portfolio=…@0>0.5,.122>0.9,.388>0.7,.513>0.8`).
- **Tilbuddet** (`app/film/offer.tsx`, `#pris`) står lige efter Hjemmesidedesign: «Hjemmesider omkring 40 til 60 % billigere end hos andre.» (Patrick 29.12.2026). Procenten er hans egen og skal kunne dokumenteres. Aldrig priser i kroner, de varierer efter projekt og aftales direkte. Billedet er et prisskilt i logobåndets metal, som en saks klipper over ved scroll (`node scripts/prisskilt-3d.mjs`). Uden scroll-animation står skiltet klippet. Kasseret samme dag: hjernen i browservinduet («brug for andet end hjernen»).
- Salgstalen viser ingen eksempler på arbejde (Patrick 28.12.2026: «bare en visuel filmisk fortælling som på de andre slides»). Illustrationen er én historie: skitsens bjerge og sol bliver til en bakke, hvor idéen lyser, og folk følger vejen op. De fire grunde fortæller, hvordan opsætningen giver flere besøg og kunder, uden tal og garantier.
- Salgstalen handler om AI, hastighed og filmiske fortællinger. Oplysninger fra portfolioen (natklub, gæstetal) er fravalgt af Patrick 28.12.2026.
- Ingen tomme skærme mellem kapitlerne (Patrick 28.12.2026: «Siden skal være helt filmisk og ikke indeholde store mellemrum»). «Forbindelser» toner frem oven på processens sidste billede (`arrive` i `tid.ts`).
- Ved «Du har idéen.» står en levende illustration af arbejdsprocessen (`app/film/idea-flow.tsx`), styret af ordet i overskriften. Det store logo er væk derfra og står lille ved kontaktoplysningerne.
- Hjernen ved «Forbindelser» styres kun af ordet i overskriften, aldrig af scroll (Patrick 28.12.2026). Sektionen er én skærm høj. De løse folder bruger samme relief og lys (`reliefLight`) som den hele hjerne, ellers ses et hop fra fladt til 3D.
- Projekternes udkast står stille øverst i kortet og følger aldrig med ned over status. «Se status» får ingen boks, tastaturfokus vises som en tykkere streg (Patrick 28.12.2026).
- Hjernens former går direkte over i hinanden på 1,2 sekund, samtidig med at ordet skifter, og bliver stående, så længe ordet står. Den må ikke samle sig før ordet (Patrick: «for hurtig», 28.12.2026).
- Projekter står altid sådan: NEURO Ring, WOBS, NEURO, PatrickOS (`app/project-list.ts`). Hjemmesider står sådan: Team Nord, Ink & Art, WOBS, Portfolio, Project Journey, NEURO (`content/websites.json`, Patrick 29.12.2026). Det gælder både menuen og siderne.
- Bunden af forsiden er en salgstale (`app/film/pitch.tsx`): hvorfor man skal vælge Patrick, og ét stort link til mailen. Kun påstande, der står i hans egen historie på siden.
- Bio, logo og salgstale er én samlet afslutning. Logoet står ved siden af «Du har idéen.», og bioen toner ikke ud, mens man ruller videre. Patrick kasserede den tomme skærm imellem: «Der for langt i mellem».
- Forsidens stilbillede er 3D-scenens første øjeblik (`node scripts/stillhjerne.mjs`). Kør scriptet igen, når hjernen, logoet om den eller lyset ændres, ellers ser man «to forskellige hjerner» ved genindlæsning. Alle skærme begynder i samme kameravinkel, og hjernens tid starter først, når introen er væk.
- Introen vises fra første billede med et lille script, før koden er hentet. Forsiden må aldrig blinke frem før introen.
- Skærmen i Hjemmesidedesign og Projekter står på linje med overskriften og går aldrig ud over sidens kant (Patrick 28.12.2026).
- Skriv aldrig antal projekter i teksterne. Introen er en lille historie: «Det begyndte med en idé.»
- Ord, der skifter, holder altid pladsen for det længste ord, og hvert ord holder sin egen bredde, mens tallene ruller. Intet må hoppe, heller ikke på engelsk.
- Fokusboksen vises kun ved Tab, aldrig efter klik (`data-pointer` i `use-locale.ts`).
