#!/bin/sh
# Låsen før udgivelse: kun den rigtige version, gemt i Git, og kun med Patricks eget Cloudflare-login.
branch=$(git branch --show-current)
[ "$branch" = "neurodevergents-film" ] || { echo "STOP: grenen er «$branch». Siden udgives kun fra neurodevergents-film."; exit 1; }
case "$XDG_CONFIG_HOME" in */.private-ops/cloudflare-patrick) ;; *) echo 'STOP: brug XDG_CONFIG_HOME="$PWD/.private-ops/cloudflare-patrick" npm run deploy. Det almindelige login hører til Ink & Art.'; exit 1;; esac
[ -z "$(git status --porcelain)" ] || { echo "STOP: der er ændringer, som ikke er gemt i Git."; git status --short; exit 1; }
grep -q '"https://neurodevergents.pages.dev"' scripts/site.json || { echo "STOP: scripts/site.json peger ikke på den rigtige adresse."; exit 1; }
