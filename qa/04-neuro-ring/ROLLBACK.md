# Pakke 04 · NEURO Ring, Begyndelsen og ny adresse

Udgangspunkt: `020ed10` på `neurodevergents-film`, se `baseline.json`.

## Udgiv, i denne rækkefølge
1. `export XDG_CONFIG_HOME="$PWD/.private-ops/cloudflare-patrick"`
2. `npx wrangler pages project create neurodevergents --production-branch main`. Kontrollér, at adressen blev præcis neurodevergents.pages.dev.
3. `npm run deploy:adresse`, og se, at den nye adresse svarer 200.
4. Tilføj https://neurodevergents.pages.dev som CORS-origin i Sanity (kræver Patricks ja).
5. `npm run deploy`. Først nu viderestiller den gamle adresse.

## Rul tilbage
- Udgivet: `npx wrangler rollback --name patrick-project-journey` først, så viderestillingen forsvinder. Pages-projektet kan blive stående.
- NEURO Ring: fjern posterne `neuro-ring` i `content/projects.json`, `app/journey.tsx`, `app/journey-experience.tsx`, `app/journey-storyboard.tsx`, `app/launch-sequence.tsx`, `app/hjemmesider/websites.tsx`, blokken «NEURO Ring» i `app/kinetic.css`, `withLocal` i `app/page.tsx` og `public/assets/projects/neuro-ring-*`. Ret «Fem» til «Fire».
- Begyndelsen: `Preview` i `app/kinetic-navigation.tsx` og `begyndelsen` i `app/film/klip.tsx`.
- Adressen: `adresse/`, `movedTo` i `worker/index.ts`, `app/layout.tsx`, `public/sitemap.xml`, `scripts/site.json`, `package.json`.

## Anden del, 28.12.2026 aften
- Projekter: `app/projekter/`, `app/project-list.ts`, `app/projects-data.ts`, `app/film/{projects-section,project-screen,showcase-section}.tsx`, menuens Projekter-kolonne i `app/kinetic-navigation.tsx`. Det gamle galleri på forsiden hentes fra `020ed10:app/journey.tsx`.
- Hjernens overgang og 3D-logoet: `app/film/scene.ts`, `app/film/logo3d.ts`, `app/logo-dust.tsx`, `scripts/logo3d.*`, `public/assets/neurodevergents-3d.webp`.
