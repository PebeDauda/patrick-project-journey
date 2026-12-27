# Project Journey: template-workflow, fejlretning og filmisk historie

> **Status 27. december 2026:** Pakke 0 og 1 er udført lokalt. August-arbejdet er gemt i `ca67046`. Se `NOW.md` for næste handling.

## Context
Patrick vil have website-templatens arbejdsform ind i Project Journey, unødvendige skills skiftet ud og siden gjort bedre. Siden skal blive en filmisk historie med motion, og den skal have faner øverst, der viser hans hjemmesider (færdige og under opbygning). Personlige rettelser kommer efter første pakke.

**Besluttet:** kun Project Journey. Synlige fejl før Brain Boot. Tekstreglerne gælder, undtagen logoet P—OS. Rettelserne vises på en HTML-side med før og efter.
**Ikke besluttet:** lokalt commit af august-ændringerne. Uden et ja committes intet (se pakke 0).

## Hvad gennemgangen viste
Målt på review-versionen (august-koden) i Chromium og WebKit, plus Lighthouse på den og produktion. Hastigheden er allerede god (96 til 100), så den er ikke hovedopgaven.

| # | Fund | Årsag |
|---|---|---|
| 1 | Mørk tilstand: footer næsten usynlig, og den store tekst i Destination er mørk på mørk | Teksten bruger `--paper`, som bliver mørk i mørkt tema |
| 2 | Mørk tilstand: konstellationens etiketter er grå og svære at læse | `--ink`/`--paper` er byttet om i `.constellation-node` |
| 3 | Sidelæns scroll: 259 px ved 768 og 58 px ved 320. Etiketter og noder skæres af | `aspect-ratio` + `min-height` på `.constellation` tvinger bredden op. Ved 320 stikker nøgletallene også ud |
| 4 | Pilen i heroen er oval på mobil (28 × 64) | `.circle-link` bliver klemt i flex-rækken |
| 5 | Procesfigurerne ses kun ved hover eller fokus, så stedet står tomt på mobil. Fem WebGL-scener kører alligevel | `opacity: 0` på `.process-visual` |
| 6 | Tab-tasten rammer 6 usynlige faneknapper i lukkede projektkort | Kortene skjules kun med `max-height`/`opacity` |
| 7 | Uden WebGL ligger alle fire etiketter oven i hinanden i hjørnet | Positionen sættes kun i render-loopet |
| 8 | 39 til 43 tekster er under 11 px. EN-knappen og estimatteksten har for lav kontrast | Faste størrelser på 7 til 10 px |
| 9 | Mærket `codex-preview: development` står i produktion. Delingsbillede, canonical og sitemap mangler. Ingen sikkerhedsheadere | `app/layout.tsx`, worker |
| 10 | "Opdateret 18.08.26" er gammelt. Faste danske og engelske aria-tekster følger ikke sprogvalget | Sanity-indhold og `project-journey.tsx` |
| 11 | Fem `idebank-pf-*.webp` (1,3 MB) udgives, men bruges ikke i `app/` | Ligger i `public/assets/` |

## Pakke 0: Workflow ind (Tilstand B, intet overskrives)
**Sikring først:** `qa/00-workflow/baseline.json` (gren, HEAD, status, sha256) og en kopi af alle ændrede og utrackede filer i `.private-ops/baseline-2026-12-27/`, som ignoreres af Git.

| Del | Handling |
|---|---|
| `AGENTS.md` | Flettes: projektets regler (Sanity, DK/EN, NOW.md, intet automatisk deploy) + templatens værktøjstabel, browserpolitik, motion- og tekstregler |
| `CLAUDE.md` | Bliver `@AGENTS.md`, da de to filer i dag er ens |
| `NOW.md` | Ny rækkefølge og næste handling. Brain Boot-opgaven bevares i sporlisten |
| `PRODUCT.md`, `DESIGN.md`, `TODO.md`, `qa/` | Nye. DESIGN.md beskriver det nuværende udtryk og det, Patrick har afvist (low-poly, wireframes, reststøv) |
| `.mcp.json`, `.codex/config.toml`, `.claude/settings.json` | Nye fra templaten. `claudeMdExcludes` udelades, da projektet ikke ligger under `~/Claude` |
| `.gitignore`, `.vscode/settings.json` | Kun manglende linjer tilføjes |
| Scripts | `browser-check`, `motion-check`, `copy-check`, `site-audit.sh`, `site.json` |
| Udelades | `build`, `sprog`, `preview`, `hoveder`, `udgiv-demo`: de er til statiske sider, og projektet har egen build og deploy |

**Script-tilpasninger:** motorer og bredder køres parallelt. Ventetiden må ikke afhænge af `networkidle`, da Sanity Live kan holde en forbindelse åben. `copy-check` får gemt, renderet HTML. "AI" tillades i projektbeskrivelser (PatrickOS er et AI-system), men ikke om billeder.

**Skills**

| Ind | Ud | Beholdes |
|---|---|---|
| `impeccable`, `scroll-craft`, `gpt-taste`, `modern-web-guidance`, `website-workflow`, `session-note` | `meta-skills` (generelle trends, allerede fravalgt i projektets noter), `web3d-integration-patterns` (React Three Fiber/GSAP, som siden ikke bruger) | `threejs-webgl`, da siden bygger på Three.js |

Plugins slås fra i `.claude/settings.local.json`, som ellers vinder over `settings.json`. SEO- og launch-skills udelades, da det er Patricks egen side med få sider. *Undtagelser* i AGENTS.md: vinext/React/Sanity i stedet for statisk HTML, `threejs-webgl` tændt, logoet P—OS.

## Pakke 1: Synlige fejl
- **`app/globals.css`:** faste lyse tekstfarver i footer og Destination (1), byttede farver i etiketter (2), højde via `clamp()` i stedet for `aspect-ratio` + `min-height` (3), `flex: none` på pilen (4), læsbare minimumsstørrelser og kontrast (8). Begge paletter rettes.
- **`app/project-journey.tsx`:** `inert` på lukkede kort (6), piletaster i fanerne, aria-tekster på begge sprog (10).
- **`app/process-visual.tsx`:** figurerne er synlige på touch. På desktop kører en scene kun, når den vises (5).
- **`app/project-constellation.tsx` og `app/webgl/engine.ts`:** faste reservepositioner uden WebGL, og kamerafit efter både bredde og højde, så alle noder er inde i rammen (3, 7).
- **`app/layout.tsx` og `tests/rendered-html.test.mjs`:** rigtige metadata og delingsbillede. Testen kræver i dag `codex-preview` og ændres til at kontrollere titel og indhold (9). Sitemap og sikkerhedsheadere tilføjes. En CSP afprøves først mod Sanity og Studio.
- **Ubrugte billeder (11):** flyttes fra `public/assets/` til `idebank/`. Intet slettes.
- **Tekster:** liste med nuværende og foreslået tekst til godkendelse. Sanity ændres først efter Patricks ja.

**Leverance:** `qa/01-synlige-fejl/foer-efter.html`, én selvstændig fil med skyder mellem før og efter for hver rettelse, i mobil/tablet/desktop og lys/mørk, med en kort forklaring. **Stop her** til Patricks vurdering og personlige rettelser.

## Pakke 2: Filmisk retning, prøver først
Historien får fem kapitler af det, siden allerede har: **Idéen** (hero og Brain Boot) → **Systemet** (konstellationen) → **Projekterne** → **Processen** → **Destinationen**.

Tre små prøver med rigtigt indhold, alle i bevægelse, bygges isoleret i `qa/02-film/`:
1. **Blækket:** ét partikelstof løber gennem alle kapitler (bygger på `idebank/005`, Ink Drift).
2. **Kameraturen:** scroll flyver gennem hjernen fra kapitel til kapitel.
3. **Klippet:** filmiske sceneskift med store billeder, titelkort og rolig typografi.

Patrick vælger, og valget skrives i DESIGN.md. Brain Boots reststøv løses i den valgte retning, så introen ikke rettes to gange. Derefter bygges ét kapitel færdigt og godkendes før resten.

**Rammer:** genbrug `mountEngine` i `app/webgl/engine.ts`. Normal scroll uden scroll-lås. Ingen nye pakker. Rolig version ved reduced motion. Teksten er altid læsbar uden animation.

## Pakke 3: Faner øverst med hjemmesider
- Faner i topmenuen: **Rejsen** og **Hjemmesider**, også på mobil, hvor menuen i dag er skjult. `/hjemmesider` bliver en rigtig adresse, så den kan deles, og tilbageknappen virker.
- Hver hjemmeside får navn, status (*Live* eller *Under opbygning*), skærmbillede eller kort loop, kort tekst, næste skridt og link.
- Indhold redigeres i Sanity som ny type `website` (`studio/schemaTypes/`, `app/sanity/queries.ts`) med JSON som reserve, efter samme mønster som projekterne i `app/page.tsx`.
- **Patrick skal give listen.** Mulige: Portfolio, Project Journey og Team Nord. Team Nord vises kun, hvis Patrick bekræfter, at den må være offentlig.

Den endelige form følger den filmretning, der vælges i pakke 2.

## Kontrol
- `npm run lint`, `npx tsc --noEmit` og `npm test` (bygger selv).
- `browser-check` med axe ved 320/390/768/1440/1728 i lys og mørk, Chromium og WebKit. Krav: ingen sidelæns scroll, konsolfejl eller alvorlige axe-fund.
- Tab-rækkefølge, piletaster, reduced motion, uden WebGL, DK/EN og begge paletter.
- `motion-check`: billedstriberne ses igennem før hver aflevering. Impeccable-detector én gang pr. pakke.
- Uafhængige kontroller køres samtidig, så de bliver hurtigt færdige.
- Lighthouse: tilgængelighed mindst 95, og hastigheden må ikke falde under templatens mål (90 mobil, 95 desktop).

## Godkendelser og rækkefølge
Kræver særskilt ja: commit, push, preview-upload, deploy, Sanity-indhold og Studio-udgivelse. Templatemappen ændres aldrig.

Godkendes planen, udføres **pakke 0 og 1**, og så stoppes der. Pakke 2 og 3 starter i hver sin nye chat ud fra NOW.md, så de nye skills og MCP-servere er indlæst.
