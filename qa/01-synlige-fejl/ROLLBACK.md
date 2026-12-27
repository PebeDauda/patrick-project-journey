# Rul pakke 0 og 1 tilbage

Udgangspunkt: commit `ca67046` på `filmisk-historie`. Checksums står i `qa/00-workflow/baseline.json`.

1. Se ændringerne: `git diff ca67046 -- app worker tests public eslint.config.mjs`.
2. Er der kommet senere arbejde til i samme filer, fjernes kun pakkens linjer. Ellers kan én fil gendannes med `git restore --source=ca67046 -- <fil>`.
3. Billederne `idebank/idebank-pf-*.webp` flyttes tilbage til `public/assets/` med `git mv`.
4. Nye filer i pakke 1: `public/sitemap.xml` og `public/assets/deling.jpg`.
