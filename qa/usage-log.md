# Usage-log

Én linje pr. pakke ved checkpoint, og kun hvis det er nyttigt. Formålet er at kunne sammenligne **ens opgavetyper** over tid. Ingen besparelsesprocent uden sammenlignelige målinger (samme scope, krav og kvalitet, flere opgaver, median).

| Dato | Opgave (kort) | Agent / model / effort | Start og slut (klokken) | Forbrug før og efter (`/usage` i %) | Kvalitet (verifikation bestået?) | Rettelsesrunder | Note |
|---|---|---|---|---|---|---|---|
| 27.12.2026 | Filmisk version af NeuroDevergents, hjemmesider og hjernen | Claude Code / Opus 5.6 | slut ca. 22:30 | slut 93 % af sessionen (22:24) | Ja, se NOW.md | mange, efter Patricks billeder | Start ikke målt |

**Kilder til forbrug:** `ccusage` (kun på Patricks anmodning; lokale estimater, ikke faktura eller kvote), `/usage` eller abonnementsmåleren. Hold abonnementsmåler og lokale API-estimater adskilt. `ccusage` kan ikke fordele forbrug præcist på opgave; markér tal som estimater.

**Opstartsmåling (valgfri):** `claude -p "ok" --output-format stream-json --verbose` viser skills, agenter og MCP-servere i `init`-linjen. Gem antallene her ved opsætning og efter ændring af plugins, med forbehold (headless er ikke identisk med VS Code-udvidelsen).

| Dato | Skills | Agenter | MCP-servere | Plugins slået til | Note |
|---|---|---|---|---|---|
| | | | | | |
