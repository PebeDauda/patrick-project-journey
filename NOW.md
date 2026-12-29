# Project Journey · status

**Næste handling:** Patrick ser tilbuddet på forsiden igennem (https://neurodevergents.pages.dev/#pris) og finder et par sammenlignelige priser, så 40 til 60 % kan dokumenteres. Tekster og billeder til et opslag på sociale medier ligger klar i NEURODEVERGENTS, `Opslag-hjemmesider/`, men skal ikke slås op endnu.

## Senest, natten til 29.12.2026 (udgivet, kontrolleret og på GitHub til og med 3737119)
- **Salgstalen** er én fortælling uden eksempler på arbejde og fylder præcis én skærm på computer med kontakt i bunden (`--h` i `film.css`). De fire grunde handler om flere besøg og kunder, uden tal og garantier.
- **Hjemmesider:** hel skærm inden for kanten, topbjælke i scenens farve, ny intro, og Patricks rækkefølge fra `content/websites.json`.
- **SiteOne-rapporten 29.12. kl. 00.09:** intet alvorligt. De tre små ting er rettet og udgivet: egen 404-side, `robots.txt` med sitemap, rækkefølgen i beskrivelsen af `/hjemmesider`.
- **Tilbuddet på forsiden** (`app/film/offer.tsx`): 40 til 60 % billigere, DA og EN, lige efter Hjemmesidedesign. En saks klipper et 3D-prisskilt over ved scroll (`scripts/prisskilt-3d.mjs`).
- **Portfolio opdateret (udgivet, Worker 2a4a6cfb):** ny adresse https://patrickbennett.pages.dev/, fire nye klip på dansk, ny tekst og mørkerød scene. «Næste skridt» er valgfrit i `content/websites.json` og er fjernet for Portfolio.
- **PageSpeed 29.12. kl. 00.27, Googles egen måling:** computer 100, mobil 97, øvrige kategorier 100 (mobil før: 56). Resterende forslag er mindre billeder, som er valgt fra, fordi de skal være skarpe på Patricks skærm.
- **PageSpeed-rettelser (udgivet, Worker 31acbc25):** 3D kun med grafikkort, spurgt i en baggrundstråd. Uden grafikkort vises stilbilleder. Logobåndet er AVIF (3,5 til 0,94 MB). Målt lokalt uden grafikkort, før og efter: computer 60 og 62, mobil 52 og 57, vægt 5,7 og 2,1 til 2,3 MB, øvrige kategorier 100. Blokeringstiden er stadig høj lokalt (3 og 9,7 sekunder), men sporet viser intet langt stop i sidens egen kode.

## Tidligere 28.12.2026 (udgivet og kontrolleret)
- **Bunden:** bio, logo og salgstale er én sektion (`app/film/pitch.tsx`). Teksten er skrevet med skillen `copywriting` og handler om AI, hastighed og filmiske sider. Intet fra portfolioen må bruges.
- **Introen:** «Det begyndte med en idé.», uden antal projekter. Den dækker fra første billede.
- **Hjernen:** stilbilledet er taget fra 3D-scenen (`scripts/stillhjerne.mjs`), og formen i «Forbindelser» skifter sammen med ordet.
- **Logobåndet** har 3D-figurer (`scripts/baand-3d.mjs`). Store udgaver ligger i Patricks mappe NEURODEVERGENTS. Dér ligger også WOBS i jakkesæt (`WOBS-Executive-3D/`), som ikke bruges på siden.
- **Forsiden** henter alt på 2,2 til 2,5 sekunder mod 3 til 8 før.
- **Overgange:** ingen tomme skærme, og «Forbindelser» toner frem på stedet. Illustration af processen ved «Du har idéen.» (`app/film/idea-flow.tsx`).
- **LinkedIn** står under mailen i bunden og i menuen (`app/kontaktlinks.tsx`).
- **GitHub:** `neurodevergents-film` er standardgren. `main` er august-versionen og bruges ikke.
- **Åbent:** næste skridt for NEURO Ring i `content/projects.json` er forældet, hentning i baggrunden blev bekræftet på telefonen 28.12.

## Pakke 04, 28.12.2026 ([tilbagerulning og udgivelse](qa/04-neuro-ring/ROLLBACK.md))
- **Projekter:** forsiden har et kort afsnit med stor overskrift, levende skærm og fire projekter (Portfolio er en hjemmeside og står kun under Hjemmesider). De fulde kort med status ligger på `/projekter`, og menuen har en Projekter-kolonne. Teksterne er ajourført efter hvert projekts egen status 28.12.
- **Links og tekster:** linktekster passer til målene, `/hjemmesider` handler om hjemmesider, og værkstedet linker til projekterne.
- **NEURO Ring** er med som projekt, kun med demodata. **«Begyndelsen»** i menuen har film. Jobscan er fjernet.
- **Ny adresse:** Pages-projektet i `adresse/` sender videre til workeren, og den gamle adresse viderestiller. `npm run deploy` er låst til den rigtige gren og det rigtige login.
- Studio peger i koden på den nye adresse, men selve Studio er ikke udgivet igen. Indtil da må den gamle adresse ikke lukkes.

## Hvilken version er den rigtige
- **Kun version 4 og frem.** Udgivet på https://neurodevergents.pages.dev.
- Mappen her står på grenen `neurodevergents-film`, som bygger på ff62168. Codex-mappen fra 30.10. er samme kode og skal ikke redigeres.
- August-versionen (`main`) er forældet og afløst på adressen. Lokale rester er gemt i `.private-ops/gammel-version-2026-12-27.tar.gz`, i git stash og på grenen `filmisk-historie`. Hent aldrig kode derfra uden Patricks ja.
- Før en ny pakke: hold koden op mod den udgivne side.

## Færdigt lokalt 27.12.2026 ([ændringer og tilbagerulning](qa/03-version4/ROLLBACK.md))
- **Forsiden:** hjernen fra den første version er tilbage som ægte relief (`app/film/relief.ts`), og NeuroDevergents-logoet kredser om den. Ingen skyder, ingen bundlinje. Derefter «Hjemmesidedesign» med fire ydelser og levende skærm (`app/film/design-section.tsx`).
- **Hjemmesider:** strimlerne er filmklip af de rigtige sider (`scripts/sidefilm.mjs`, `app/film/klip.tsx`). Rækkefølgen er Patricks egen (29.12.2026, se DESIGN.md).
- **Pim & Pim** må ikke nævnes på siden (Patrick 27.12.). Logoet står altid i midten af toppen.
- **Kontakt:** NeuroDevergents.studio@gmail.com i Hjemmesidedesign, menuen og bunden af begge sider (`app/kontakt.ts`).
- Kopi fra før dagens sidste runde: `.private-ops/foer-codex-2026-12-27.tar.gz`.
## Kontrolleret
Build og test, 320 til 1728 px i Chromium og WebKit, axe, tekstregler DA/EN, mindre bevægelse, iPhone-simulator. 60 billeder i sekundet ved 3456 px. Den udgivne side er kontrolleret samme aften: 40 kontroller bestået, Lighthouse 97 computer og 90 mobil, tilgængelighed 100. Ikke kontrolleret: fysisk iPhone, Sanity Studio med typen Hjemmesider.

## Kræver Patricks svar
- Teksterne i «Hjemmesidedesign» er udkast.
- Må Ink & Art, NEURO-udkastet, WOBS-demoen vises offentligt?

## Udgivelse
- **Den ene rigtige adresse er https://neurodevergents.pages.dev** (Patrick 28.12.2026). Den gamle, patrick-project-journey.ppbb94.workers.dev, viderestiller.
- `npm run deploy` udgiver siden. `npm run deploy:adresse` kun, hvis mappen `adresse/` ændres.
- Udgiv med Patricks eget login, som ligger for sig: `XDG_CONFIG_HOME="$PWD/.private-ops/cloudflare-patrick" npm run deploy`. Macens almindelige wrangler-login hører til Ink & Art og må aldrig bruges her.
- Prøvelinks er lukket (`preview_urls: false`). chatgpt.site viser stadig version 19 og kan kun ændres med Patricks ChatGPT-login.
- GitHub-repoet er offentligt. `.agents/`, `.claude/`, `.codex/`, `.mcp.json` og testbilleder ligger derfor kun lokalt.
