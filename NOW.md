# Project Journey · status

**Næste handling:** Patrick ser https://neurodevergents.pages.dev igennem. Han skal svare på, om grenen må sendes til GitHub og gøres til hovedgren dér, da GitHub stadig har august-versionen som `main`.

## Pakke 04, 28.12.2026 ([tilbagerulning og udgivelse](qa/04-neuro-ring/ROLLBACK.md))
- **Projekter:** forsiden har et kort afsnit med stor overskrift, levende skærm og fire projekter (Portfolio er en hjemmeside og står kun under Hjemmesider). De fulde kort med status ligger på `/projekter`, og menuen har en Projekter-kolonne. Teksterne er ajourført efter hvert projekts egen status 28.12.
- **Links og tekster:** linktekster passer til målene, `/hjemmesider` handler om hjemmesider, og værkstedet linker til projekterne.
- **Hjernen i «Forbindelser»** viser aldrig støv og foldere samtidig. «Send en impuls» er fjernet.
- **3D-logo** nederst på alle tre sider. Introen er uden logo og projektnavne.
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
- **Hjemmesider:** strimlerne er filmklip af de rigtige sider (`scripts/sidefilm.mjs`, `app/film/klip.tsx`). Rækkefølge: Ink & Art, Team Nord, WOBS, Portfolio, NEURO, Project Journey. Rækkerne på værkstedet står på linje.
- **Menu:** fanerne i toppen er fjernet, siderne findes i menuen. Tæt menulinje, ens logobånd, mørk menu med alle hjemmesider. Pauseknappen er fjernet efter Patricks ønske, systemets «mindre bevægelse» respekteres.
- **Logobåndet** viser kun projekter, ingen hjemmesider. **Værktøjskassen** har 28 værktøjer og skills fra projekterne og templaten, uden tomme felter (`app/tools-cloud.tsx`).
- **Pim & Pim** må ikke nævnes på siden (Patrick 27.12.). Logoet står altid i midten af toppen.
- **Kontakt:** NeuroDevergents.studio@gmail.com i Hjemmesidedesign, menuen og bunden af begge sider (`app/kontakt.ts`).
- **Hjernen følger ordet** i «Forbindelser» (`app/film/former.ts`): følger = en bane, vokser = en spiral, forgrener sig = et træ. Menuens to flade tegninger er erstattet af filmklip. Mindre luft i forsidens overskrift.
- **Logoet i bunden:** støv og skarpt logo vises aldrig samtidig, ét skift med hysterese (`app/film/scene.ts`).
- Kopi fra før dagens sidste runde: `.private-ops/foer-codex-2026-12-27.tar.gz`.
- De fem åbne punkter fra 31.10.: mindre toplogo, kortere intro (5,2 sekunder), Photoshop og stop i logobåndet er rettet. WOBS-logoeffekten er åben, kilden er ikke fundet.

## Kontrolleret
Build og test, 320 til 1728 px i Chromium og WebKit, axe, tekstregler DA/EN, mindre bevægelse, iPhone-simulator. 60 billeder i sekundet ved 3456 px. Den udgivne side er kontrolleret samme aften: 40 kontroller bestået, Lighthouse 97 computer og 90 mobil, tilgængelighed 100. Ikke kontrolleret: fysisk iPhone, Sanity Studio med typen Hjemmesider.

## Kræver Patricks svar
- Teksterne i «Hjemmesidedesign» er udkast.
- Må Ink & Art, NEURO-udkastet, WOBS-demoen og website-templates vises offentligt?

## Udgivelse
- **Den ene rigtige adresse er https://neurodevergents.pages.dev** (Patrick 28.12.2026). Den gamle, patrick-project-journey.ppbb94.workers.dev, viderestiller.
- `npm run deploy` udgiver siden. `npm run deploy:adresse` kun, hvis mappen `adresse/` ændres.
- Udgiv med Patricks eget login, som ligger for sig: `XDG_CONFIG_HOME="$PWD/.private-ops/cloudflare-patrick" npm run deploy`. Macens almindelige wrangler-login hører til Ink & Art og må aldrig bruges her.
- Prøvelinks er lukket (`preview_urls: false`). chatgpt.site viser stadig version 19 og kan kun ændres med Patricks ChatGPT-login.
- GitHub-repoet er offentligt. `.agents/`, `.claude/`, `.codex/`, `.mcp.json` og testbilleder ligger derfor kun lokalt.
