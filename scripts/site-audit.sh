#!/bin/sh
# Audit helpers. Tools are installed globally (see qa/workflow-vaerktoejer.md): lhci, dnsviz, SiteOne Crawler app.
set -eu
cd "$(dirname "$0")/.."
export PATH="$HOME/.local/bin:/opt/homebrew/bin:$PATH"

case "${1:-}" in
  seo)
    if [ "$(uname -s)" = Darwin ] && [ "${CODEX_SANDBOX:-}" = seatbelt ]; then
      echo "Lighthouse er stoppet før browserstart. Brug Lighthouse i projektets isolerede Chrome DevTools." >&2
      exit 2
    fi
    shell=$(ls -d "$HOME"/Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell 2>/dev/null | sort -V | tail -1)
    [ -n "$shell" ] || { echo "Mangler chromium-headless-shell: kør 'npx playwright install chromium-headless-shell'." >&2; exit 2; }
    export CHROME_PATH="$shell"
    shift
    [ "$#" -gt 0 ] || set -- http://127.0.0.1:8766/
    mkdir -p .audit-tools/reports
    root=$(pwd)
    cd .audit-tools/reports
    for url in "$@"; do set -- "$@" "--url=$url"; shift; done
    lhci collect "$@" --numberOfRuns=1 --settings.chromeFlags="--disable-dev-shm-usage"
    echo "Rapporter: $root/.audit-tools/reports/.lighthouseci"
    ;;
  live)
    # Hele kontrollen af et offentligt link: hastighed, SEO, sikkerhed, adgang for Google og links.
    url=${2:?Angiv url}
    case "$url" in http://*|https://*) ;; *) exit 2 ;; esac
    CHROME_PATH=$(ls -d "$HOME"/Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell 2>/dev/null | sort -V | tail -1)
    export CHROME_PATH
    lh="$(npm root -g)/@lhci/cli/node_modules/lighthouse/cli/index.js"
    [ -f "$lh" ] && [ -n "$CHROME_PATH" ] || { echo "Mangler Lighthouse eller chromium-headless-shell." >&2; exit 2; }
    ud=.audit-tools/reports; mkdir -p "$ud"; rm -f "$ud/live-computer.json" "$ud/live-mobil.json"
    node "$lh" "$url" --preset=desktop --output=json --output-path="$ud/live-computer.json" --quiet --chrome-flags="--headless" &
    node "$lh" "$url" --output=json --output-path="$ud/live-mobil.json" --quiet --chrome-flags="--headless" &
    wait
    node -e '
      const fs = require("fs"); let bad = 0;
      for (const f of ["computer", "mobil"]) {
        const j = JSON.parse(fs.readFileSync(`${process.argv[1]}/live-${f}.json`)), c = j.categories, cls = j.audits["cumulative-layout-shift"].numericValue;
        console.log(f + ": " + Object.values(c).map(x => `${x.title} ${Math.round(x.score * 100)}`).join(", ") + `, hop ${cls.toFixed(3)}`);
        if (c.performance.score < (f === "mobil" ? 0.9 : 0.95) || c.accessibility.score < 0.95 || c["best-practices"].score < 0.95 || cls > 0.05) bad = 1;
        if (c.seo.score < 1) console.log("  SEO under 100: " + c.seo.auditRefs.filter(r => j.audits[r.id].score === 0).map(r => r.id).join(", ") + " (is-crawlable er forventet på en lukket demo)");
      }
      if (bad) { console.log("UNDER MÅLET"); process.exit(1); }' "$ud" || fejl=1
    svar=$(curl -sI "$url")
    for h in strict-transport-security content-security-policy x-frame-options x-content-type-options referrer-policy permissions-policy; do
      echo "$svar" | grep -qi "^$h:" || { echo "MANGLER: $h"; fejl=1; }
    done
    # Den endelige adresse er ikke live endnu, så dens sider tælles ikke som døde links på demoen.
    adresse=$(node -p 'JSON.parse(require("fs").readFileSync("scripts/site.json","utf8")).adresse.replace(/\/$/, "")' 2>/dev/null || echo https://example.com)
    case "$url" in "$adresse"*) spring='^$' ;; *) spring="^$adresse" ;; esac
    if links=$(linkinator "$url" --recurse --skip "$spring" 2>&1); then echo "$links" | tail -1; else echo "$links" | grep -E '^ *\[(0|[45][0-9][0-9])\]|ERROR' | sort -u | head -20; fejl=1; fi
    if [ -n "${fejl:-}" ]; then echo "FEJL: se ovenfor"; exit 1; fi
    echo "OK"
    ;;
  dns)
    domain=${2:?Angiv det offentlige domæne}
    case "$domain" in -*|*[!a-zA-Z0-9.-]*) exit 2 ;; esac
    mkdir -p .audit-tools/reports
    dnsviz probe "$domain" > ".audit-tools/reports/dns-$domain.json"
    dnsviz grok -r ".audit-tools/reports/dns-$domain.json" > ".audit-tools/reports/dns-$domain-analysis.json"
    ;;
  links)
    url=${2:?Angiv url}
    case "$url" in http://*|https://*) ;; *) exit 2 ;; esac
    linkinator "$url" --recurse
    ;;
  crawl)
    url=${2:?Angiv url}
    case "$url" in http://*|https://*) ;; *) exit 2 ;; esac
    app="/Applications/SiteOne Crawler.app/Contents/Resources"
    mkdir -p .audit-tools/reports
    report="$(pwd)/.audit-tools/reports/siteone-$(date +%Y%m%d-%H%M%S).html"
    (cd "$app/src/siteone-crawler" && "$app/bin/swoole-cli" src/crawler.php --url="$url" --http-cache-dir=off --output-html-report="$report")
    echo "Rapport: $report"
    ;;
  *) echo "Brug: sh scripts/site-audit.sh seo [url…] | live URL | dns DOMÆNE | crawl URL | links URL" >&2; exit 2 ;;
esac
