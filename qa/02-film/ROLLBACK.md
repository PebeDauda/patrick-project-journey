# Rul pakke 2 og 3 tilbage

Pakken er ikke committet og ligger oven på pakke 1 i de samme filer. Brug derfor ikke `git restore` på hele filer.

1. Nye filer i pakke 3: `app/hjemmesider/`, `app/site-chrome.tsx`, `content/websites.json`, `public/assets/sider/`, `public/favicon.ico`, `scripts/sidebilleder.mjs`, `studio/schemaTypes/website.ts`. Ændret: `app/sanity/queries.ts`, `studio/structure.ts`, `studio/schemaTypes/index.ts`, `public/sitemap.xml`, `tests/`.
1. Nye filer i pakke 2: `app/brain-stage.tsx`, `app/icons.tsx`, `app/webgl/ink.ts`, `public/favicon.png`, `public/apple-touch-icon.png`, `public/assets/patrickos-maerke.webp`, `qa/02-film/`.
2. Fjern pakkens linjer i `app/project-journey.tsx`, `app/process-visual.tsx`, `app/project-constellation.tsx`, `app/brain-boot.tsx`, `app/webgl/engine.ts`, `app/layout.tsx` og `app/globals.css`.
3. Tekstændringerne i Sanity rulles tilbage fra kopien i `.private-ops/`, kun efter Patricks ja.
