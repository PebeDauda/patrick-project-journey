# Project Journey · projektregler

## Projektets egne regler (vinder over resten af filen)
- **Den rigtige version er version 4 og frem**, grenen `neurodevergents-film`, udgivet på https://neurodevergents.pages.dev. Der må kun være én version. August-versionen og chatgpt.site er forældede. Hold altid koden op mod den udgivne side, før en ny pakke startes. Udgivelse: se «Udgivelse» i `NOW.md`. `npm run deploy` stopper selv ved forkert gren, forkert Cloudflare-login eller ændringer uden commit (`scripts/deploy-check.sh`). Omgå aldrig låsen.
- Læs `NOW.md`, og kontrollér derefter Git-status. Arbejd kun på den opgave og til det stop, der står i `NOW.md`.
- Læs ikke hele README, `PROJECT_MEMORY.md`, idébanken eller `docs/ASSISTANT_REFERENCE.md`, medmindre opgaven kræver det.
- Bevar tilgængelighed, responsiv adfærd, DK/EN, mørk tilstand, begge paletter og hostingstrukturen (vinext, Cloudflare Workers, `.openai/hosting.json`).
- Sanity er den primære indholdskilde på det kørende site. JSON og hardkodede data er reserver.
- Før redigering: skriv præcise filer og omfang. Bevar urelaterede lokale ændringer.
- Ingen automatisk fetch, pull, commit, push, preview-upload, deploy eller Sanity-ændring. Hver handling kræver Patricks konkrete ja.
- Påstå aldrig, at preview eller produktion er opdateret, uden at have kontrolleret den rigtige adresse.
- Ved sessionens slutning: opdatér `NOW.md` med kontrolleret status og én næste handling.

## Start og kontekst
- Arbejd kun i denne projektmappe. Bevar eksisterende arbejde og originalassets. Templatemappen `~/Claude/Projects/Website template workflow/` må aldrig ændres herfra.
- Åbn kun de filer og afsnit, opgaven kræver. En afgrænset opgave kan starte uden yderligere projektfiler.
- Åbn NOW.md ved genoptagelse, status eller muligt overlap med igangværende arbejde. TODO.md er åbne opgaver. Bevar tidligere planer og rapporter som historik (`qa/archive/`). Ved checkpoints fjernes afsluttede punkter fra de aktive lister.
- Læs DESIGN.md ved udseende, UI og motion. Læs PRODUCT.md ved produktkrav. Læs README.md ved opstart og demoens grænser.
- Gem godkendte flertrinsplaner under `qa/<pakke>/plan.md`, og link fra NOW.md. Hold NOW.md på 30–40 linjer: næste handling øverst, aktive spor, seneste verifikation.
- Projektets egen stack bevares. Ingen frameworkmigration eller pakker alene for at opfylde en værktøjsliste. Afvigelser noteres i tabellen *Undtagelser* nedenfor. Brug kun assets med dokumenteret kilde og rettigheder. Angiv illustrationers karakter i billedinformationen, ikke som mærkater oven på billeder i produktion. Mærk demoindhold tydeligt.

## Udseende og bevægelse (gælder altid)
- **Stilprøve først.** Før en ny stil, film, 3D eller billedserie bygges færdig, får Patrick to eller tre små prøver på skærmen, mindst én i bevægelse. Han vælger, og valget skrives i DESIGN.md. Bliver noget kasseret, noteres det dér med hans ord, så det ikke prøves igen.
- **Set i bevægelse.** Ingen animation afleveres på stillbilleder alene. Kør `node scripts/motion-check.mjs <url> --pages …` (og `--stop "<element>"` ved en enkelt animation), åbn billedstriberne for computer og mobil, og bedøm dem som Patrick ville: ser det ægte ud, springer noget, dækker noget teksten? Er du ikke tilfreds, så ret det først. Skriv i afleveringen, hvad du har set.
- Billeder skal være skarpe på Patricks skærm (3456 px bred, dobbelt opløsning).

## Tekstregler (gælder altid)
- Ingen tankestreger (—, –, --) og intet semikolon (;) i synlig tekst, titler, beskrivelser eller alt-tekster, medmindre det er korrekt dansk. Brug komma, punktum eller kolon, og skriv intervaller ud («13 til 22»). Ord med bindestreg (fx walk-in) er tilladt.
- Sitet nævner aldrig, at billeder er AI-genererede eller illustrerede: ingen mærkater, billedtekster, alt-tekster eller metadata. Oprindelsen dokumenteres kun internt (DESIGN.md, Billedhistorik).
- Kør `node scripts/copy-check.mjs <url>` før hver aflevering. Den henter den færdige side og fejler ved brud.

## Afslutning af session
- **Sessionsrapporten i Obsidian skrives altid ved afslutning,** også når Patrick ikke nævner den (27.12.2026). Når agenten det ikke på grund af usage, får Codex opgaven.
- Projektets mappe i Obsidian er `Projekter/Projects Summary-hjemmeside/`.
- Når Patrick beder om at gemme eller afslutte sessionen: læs og følg skillen `session-note` (først da). Den skriver en sessionsnote i Obsidian for projektet.

## Arbejde og usage
- Udfør selv de handlinger, du kan, inden for den godkendte opgave, herunder at starte apps og køre verifikation. Bed kun Patrick om at gøre noget manuelt ved en konkret adgangs- eller godkendelsesblokering.
- Beskriv kort mål, berørte områder, værktøjer og verifikation før en batch. Giv status ved reelle beslutningspunkter.
- Bevar Patricks valgte model og effort. Før en ny designfase: genbrug et angivet valg, ellers få valget først. Skift aldrig selv, og påstå ikke automatisk routing.
- Én hovedagent, medmindre Patrick i interviewet har sagt ja til underagenter eller Codex (står i NOW.md). Ingen agenter alene for usage.
- **Én chat pr. pakke.** Når en pakke er færdig, ajourføres NOW.md, og Patrick får besked om at starte en ny chat. Lange chats bliver komprimeret og koster mere.
- **Ny lære skrives i projektet,** her i AGENTS.md eller i DESIGN.md, samme dag. En note i Obsidian læses ikke af næste chat. Gælder læren alle projekter, så foreslå Patrick at opdatere templaten.
- Genbrug servere og checkpoints, og batch nært beslægtede kontroller. Ét samlet risikobaseret review. Gentag tests kun ved ændring, fejl eller konkret usikkerhed. Ingen besparelsesprocenter uden sammenlignelige målinger.

## Godkendelser og data
- Godkendt lokalt reversibelt arbejde udføres selvstændigt. En større ny pakke skal have mål/scope/accept/værktøjer/model/verifikation/stopbetingelser og godkendes før implementation.
- Kræver udtrykkelig godkendelse: nye installationer, konti/credentials, betaling, eksterne serviceændringer, betalte AI-tjenester, commit/push/merge/deploy/publicering. Respektér en allerede given konkret godkendelse uden at spørge igen.
- Patrick godkender produktionsindhold og forretningsoplysninger. Opdigt ikke priser, åbningstider, anmeldelser, vilkår eller påstande.
- **Demolink:** har Patrick givet fast tilladelse (står i NOW.md), opdateres linket sammen med preview uden nyt spørgsmål. Ellers spørges hver gang. Efter hver opdatering køres `sh scripts/site-audit.sh live <link>`.
- Demoer må ikke indsamle person- eller helbredsoplysninger, modtage betaling eller oprette rigtige reservationer.
- Hold nøgler, credentials, lokale produktionskonfigurationer, private driftsnoter og kundedata ude af Git (`.private-ops/`). Kontrollér de navngivne filer før staging.
- Hold adgang smal. Udvid ikke permissions for at omgå en værktøjsfejl. Rapportér den konkrete blokering.

## Git og rollback
- Registrér branch/HEAD/status og førbilleder før en ny pakke (`qa/<pakke>/baseline.json`). Hver pakke har sin egen `ROLLBACK.md`, som kun fjerner pakkens ændringer og bevarer senere arbejde.
- Ingen hard reset, git clean, force-push eller blind helfilsgendannelse ved overlap. Stage navngivne filer, aldrig `git add .` eller `git add -A`.
- `assets-src/` er ikke i Git. Scripts, der laver billeder og film, ligger derfor i `scripts/`. Dette projekt har ingen `assets-src/`: alle billeder og film ligger i `public/assets/` og er på GitHub, og de grafiske originaler ligger i Patricks mappe NEURODEVERGENTS.
- Når Patrick beder om at gemme projektarbejdet, omfatter det commit og push, hvis der findes et repo.
- Kør relevante JS- og flowkontroller og `git diff --check`.
- Afslut kort med ændringer, verifikation, begrænsninger, preview og næste beslutning.
- Ved start af en pakke noteres klokkeslæt og `claude -p "/usage"` i `qa/usage-log.md`, og igen ved slut, så Patrick kan sætte en pris. Forbrugstal markeres som estimater, medmindre kilde og datadækning er angivet.

## Undtagelser fra standardreglerne

| Regel | Projektets valg | Begrundelse | Dato | Godkendt af |
|---|---|---|---|---|
| Statisk HTML/CSS/JS | vinext (Next.js/React), Sanity, Cloudflare Workers | Siden er bygget sådan og styres fra Sanity | 27.12.2026 | Patrick |
| 3D-plugins slået fra | `threejs-webgl` er slået til | Siden bygger på Three.js og ét fælles lærred, `app/film/scene.ts` | 27.12.2026 | Patrick |
| Ingen tankestreger | Logoet P—OS bevares | Brand | 27.12.2026 | Patrick |
| Ingen "AI" i synlig tekst | Tilladt i projektbeskrivelser, og i salgstalen (Patricks AI-kompetencer), aldrig om billeder | PatrickOS er et AI-system, og hastigheden er et salgsargument | 28.12.2026 | Patrick |
| `scripts/build.mjs`, `sprog`, `preview`, `hoveder`, `udgiv-demo` | Ikke indført | De er til statiske sider. Brug `npm run dev`, `npm run build` og `npm run deploy` | 27.12.2026 | Patrick |

## Værktøjsvalg (agentens ansvar, ikke Patricks)
Patrick skal ikke huske, hvilke værktøjer der findes, og agenten må ikke være i tvivl om, hvad den skal bruge. Rutinen er den samme ved hver ny opgave eller batch og kræver ikke, at alle skills læses:
1. **Klassificér opgaven** (layout, UI-ændring, scroll/motion, kodespørgsmål, kontrol, SEO, aflevering, afslutning).
2. **Find rækken i tabellen nedenfor** og brug de værktøjer, den peger på. Åbn kun `SKILL.md` for de valgte skills, når opgaven rammer dem (ikke de øvrige), og lad skillens egen beskrivelse udløse den, når den passer.
3. **Passer opgaven ikke på en række:** søg i [værktøjsvejledningen](qa/workflow-vaerktoejer.md) (`rg "<emne>"`) og i skillernes beskrivelser, og vælg det bedst egnede.
4. **Er du stadig i tvivl:** spørg Patrick med ét kort spørgsmål og to tre konkrete forslag. Gæt ikke, og spring ikke et værktøj over, fordi du er usikker.
5. **Skriv valget** i batch-beskrivelsen (én linje: "Værktøjer: ..."), brug værktøjerne automatisk, og bekræft bagefter, hvad der faktisk blev brugt.

| Opgave | Brug altid |
|---|---|
| Nyt layout, ny side, redesign, art direction | `gpt-taste` (må kaldes uden at spørge) og derefter `impeccable` |
| Enhver UI-ændring (HTML/CSS/JS der ændrer udseendet) | `impeccable` (kvalitetsgulv før ændringen, detector bagefter) |
| Scroll, hero, motion, brugerrejse, mobil | `scroll-craft` (+ `gpt-taste` ved nyt layout) |
| Konkrete HTML/CSS/JS-spørgsmål, formularer, tilgængelighed | `modern-web-guidance` |
| Aktuelle biblioteks-, platform- eller CLI-spørgsmål | Context7 |
| Kontrol i browser | `chrome-devtools` (interaktivt) og `scripts/browser-check.mjs`; `safari-mcp`/`mobile-mcp` til WebKit og mobil |
| Før aflevering | `npm run lint`, `npx tsc --noEmit`, `npm test`, `node scripts/copy-check.mjs <url>`, `browser-check.mjs --a11y` (axe), `motion-check.mjs` på alle sider (se striberne). Er der et demolink: `site-audit.sh live <link>`. Ellers `site-audit.sh seo` og `links` |
| Salgstekst, overskrifter, opfordringer | `copywriting` (`.agents/skills/copywriting`), altid sammen med faktaarket `.agents/product-marketing.md`. Projektets tekstregler vinder |
| SEO, titler, H1, tabeller | `seo-on-page`, `seo-title-optimization` og `seo-internal-linking`. Ikke indført, da det er Patricks egen side. Ved behov kopieres de fra templatens `optional/skills/` |
| 3D-objekter, produkt- eller scenerenders, turntables, GLB | Blender (headless `blender -b`, se værktøjsvejledningen); ved 3D i browseren også `core-3d-animation` |
| 3D, GSAP-tung motion eller video | Slå `core-3d-animation`/`hyperframes` til i `.claude/settings.json`, brug dem, og noter det i NOW.md |
| Afslutning og gem | `session-note` |

Må agenten selv: aktivere allerede installerede skills, plugins og slå MCP-servere til. Må agenten ikke uden Patricks ja: installere noget nyt, bruge betalte tjenester, slå `chrome-devtools-login` til (Patrick logger selv ind) eller ændre globale indstillinger. Står et værktøj i tabellen, men er ikke installeret, så sig det i stedet for at springe det over.

## Værktøjer og browser
- Projektets regler og opsætning er selvstændige. Læs ikke globale instruktionsfiler eller hukommelse i `~/.claude`, `~/.codex` eller `~/Claude/CLAUDE.md`. Skills, plugins og MCP hører til projektet.
- Se [værktøjsvejledningen](qa/workflow-vaerktoejer.md) for alle værktøjer, kommandoer og opsætning pr. agent.
- Shellkommandoer begynder med `rtk`. Brug `rtk proxy`, når RTK mangler en nødvendig funktion.
- Aktuelle spørgsmål om et bibliotek, en platform eller en CLI: Context7 (`npx ctx7@latest`), højst 3 kald, ingen nøgler eller persondata. Ved kvotefejl: sig det.
- **Browserpolitik: Chrome er primær, Safari er backup og WebKit-kontrol.** Interaktiv kontrol med MCP-serveren `chrome-devtools` (separat, isoleret og headless instans; rører ikke Patricks egen Chrome og kan køre samtidig for Claude og Codex). Backup og WebKit/iOS: `safari-mcp`; mobil: `mobile-mcp` (iOS-simulator). Scriptede tests: `node scripts/browser-check.mjs` (chromium, webkit, evt. chrome). Kræver en side login: spørg Patrick og slå `chrome-devtools-login` til (synligt vindue, egen vedvarende profil); Patrick logger selv ind, agenten skriver aldrig adgangskoder, kun én agent ad gangen, slå fra bagefter. Brug aldrig Patricks egen Chrome-session, `--autoConnect`/`--browserUrl` mod den, Claude in Chrome eller Codex' chrome-/browserplugins.
- **Redesign af en gammel side:** gammelt design (farver, fonte, layout, struktur) overtages aldrig som standard. Spørg Patrick, hvad der skal bevares, før scrapings- eller udtræksværktøjer køres. Se afsnit 14 i `~/Claude/Projects/Website template workflow/WORKFLOW.md` (kun læsning).
- Plugins `core-3d-animation` og `hyperframes` er slået fra som standard. Slå dem til i `.claude/settings.json`, når en opgave kræver 3D, GSAP eller video, og noter det i NOW.md.
- Design: `website-workflow` koordinerer og skal bruges ved enhver design-, bygge-, motion-, audit- eller releaseopgave.
