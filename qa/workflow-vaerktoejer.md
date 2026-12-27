# Project Journey · Værktøjer efter behov

Versioner kontrolleret 27. december 2026 (opdatér ved ændring). Alt ligger i projektet eller som globale CLI'er. Globale instruktionsfiler læses ikke.

## Rollefordeling
`website-workflow` koordinerer. `gpt-taste` sætter art direction og bruges ved nyt layout uden at spørge Patrick. `scroll-craft` supplerer med brugerrejse og enheder. `impeccable` giver kvalitetsgulv, QA og detector. `modern-web-guidance` besvarer konkrete HTML/CSS/JS-spørgsmål. Projektets stack (vinext, Sanity, Cloudflare) bevares, se *Undtagelser* i AGENTS.md.

## Browserpolitik: Chrome primær, Safari backup
- **Primær (interaktiv):** MCP-serveren `chrome-devtools` (chrome-devtools-mcp 1.17.0) startes af agenten som en **separat, isoleret og headless Chrome-instans** (`--isolated`: midlertidig profil). Den rører ikke Patricks egen Chrome og konflikter ikke med den anden agents instans, så Claude og Codex kan arbejde samtidigt, mens Patrick bruger sin egen Chrome. Fjern `--headless` i MCP-konfigurationen for et synligt vindue (stadig egen profil).
- **Login (kun ved behov):** `chrome-devtools-login` (slået fra som standard): synligt vindue og vedvarende egen agentprofil `~/.cache/chrome-devtools-mcp/agent-login`. Spørg Patrick, slå til, Patrick logger selv ind, kun én agent ad gangen, slå fra bagefter. Agenten indtaster aldrig adgangskoder.
- **Backup og WebKit/iOS:** `safari-mcp` (Safari) og `mobile-mcp` (iOS-simulator). Brug dem, hvis Chrome-MCP fejler, og altid til WebKit-specifik kontrol.
- **Scripts:** `browser-check.mjs` (Playwright: chromium, webkit, valgfrit `chrome` = Google Chrome-appen som separat headless instans), Lighthouse (chromium-headless-shell).
- **Forbudt:** Patricks egen Chrome-session (`--autoConnect`, `--browserUrl` mod den), Claude in Chrome-udvidelsen og Codex' `chrome`/`browser`-plugins (de forbindes til den brugerstyrede browser og kolliderer). Plugin `chrome-devtools-mcp` er slået fra, fordi MCP-serveren i `.mcp.json` erstatter det.
- Safari-indstillinger (kun ved Safari-brug): vis funktioner for webudviklere; tillad fjernautomatisering; "Tryk på Tab for at fremhæve hvert element".
- Hver agentinstans bruger sin egen profil; `safari-mcp` bruger ét separat automationsvindue uden login og kun én session ad gangen.

## Værktøjer og kommandoer
| Værktøj | Kommando / brug |
|---|---|
| RTK 1.4.0 | Alle shellkommandoer begynder med `rtk`; `rtk proxy <kommando>` uden filtrering. I Claude sætter et hook præfikset; Codex skriver det selv. |
| Context7 | `npx ctx7@latest library <navn> "<emne>"` → `npx ctx7@latest docs <id> "<ét emne>"`. Højst 3 kald. Ved netværksfejl i Codex: kør uden for sandboxen. |
| Modern Web Guidance 1.0.5 | `rtk proxy modern-web-guidance search "<emne på engelsk>"` og `retrieve <id>` |
| ast-grep 0.51.4 | `rtk proxy ast-grep run --lang html --pattern '<pattern>' <sti>`. `rg` til tekst. |
| Playwright 1.66.1 | `node scripts/browser-check.mjs <url> --pages /,/om --engines chromium,webkit[,chrome] --out qa/<pakke>` |
| motion-check | `node scripts/motion-check.mjs <url> --pages /,/om [--stop "<element>"]`: ruller ned og op, spiller film, måler hop, tester uden WebGL og gemmer billedstriber, som agenten skal se |
| copy-check | `node scripts/copy-check.mjs <url>`: henter siden på dansk og engelsk og fejler ved tankestreger, semikolon og omtale af AI-billeder |
| Lighthouse CI 0.18.0 | `sh scripts/site-audit.sh seo [url…]` |
| Kontrol af demolink | `sh scripts/site-audit.sh live <url>`: Lighthouse på computer og mobil, sikkerhed og links |
| SiteOne Crawler (app) | `sh scripts/site-audit.sh crawl <url>`. Appen selv genbruger gamle svar: slet `http-client-cache` før en ny rapport. «aria labels», «roles» og «X-XSS-Protection» er som regel falske alarmer |
| DNSViz 0.11.1 | `sh scripts/site-audit.sh dns <domæne>` |
| curl / openssl | statuskoder, redirects, headere, TLS |
| axe-core 4.14.1 | `node scripts/browser-check.mjs <url> --a11y` (slået fra som standard) |
| linkinator 8.1.0 | `sh scripts/site-audit.sh links <url>` |
| Crawl4AI (`crwl`) | Kun ved redesign og efter Patricks valg af, hvad der bevares: `crwl <url> -o markdown`. Gammelt design kopieres aldrig som standard. |
| ccusage 20.1.4 | Kun når Patrick beder om det: `rtk proxy ccusage claude daily --offline --timezone Europe/Copenhagen` |
| HyperFrames | `hyperframes` CLI/app til video; ffmpeg 9.1 koder |
| ffmpeg, cwebp | Billed- og videooptimering (AVIF/WebP, H.264/AV1) |
| Blender 5.3.1 (app + CLI) | 3D-renders, turntables og GLB til web, kun ved behov: `blender -b <fil.blend> --python <script.py>`. Scripts i `scripts/blender/` (i Git), tunge filer i `assets-src/`. Moderat opløsning, korte testrenders først, output via cwebp/ffmpeg. Ingen add-on- eller asset-downloads uden godkendelse |
| Draw Things (app) | Lokale AI-billeder via HTTP-API port 7860, efter godkendelse |

## Opsætning pr. agent
| Behov | Claude | Codex |
|---|---|---|
| Projektregler | `AGENTS.md` (via `CLAUDE.md` → `@AGENTS.md`) | `AGENTS.md` |
| Skills | `.claude/skills/<navn>` (symlink → `.agents/skills/<navn>`) | `.agents/skills/<navn>` |
| Browser | `chrome-devtools` (primær) + `safari-mcp` (backup), `.mcp.json` | `chrome-devtools` + `safari-mcp`, `.codex/config.toml` |
| Mobil | `mobile-mcp` (`.mcp.json`) | `mobile-mcp` (Codex' egen konfiguration) |
| Animation/3D | plugin `core-3d-animation` (slået fra som standard) | npm `gsap`/`three` ved behov |
| Video | plugin `hyperframes` (slået fra som standard) | `hyperframes` CLI |
| UI-forfinelse | plugin `frontend-design` + impeccable | impeccable + gpt-taste |
| Docs | `ctx7` CLI | `ctx7` CLI |

Claude-plugins slås til/fra i `.claude/settings.json`. Codex læser `.codex/config.toml` først, når projektet er markeret som betroet.

## Designværktøjer: brug når det gavner
Se reglerne i skillen `website-workflow` (afsnit "Designværktøjer"). Kort: brug værktøjet, når det forbedrer designet eller kvaliteten mærkbart, og nævn valget i batch-beskrivelsen.
