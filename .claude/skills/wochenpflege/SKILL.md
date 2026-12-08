---
name: wochenpflege
description: Wöchentlicher Rundgang durch ornament.cloud – Tests, erzeugte Seiten, offene PRs und Branches, Actions-Minuten der Stimme, Register «wartet», Wissensbasis – mit einem kurzen Bericht von höchstens fünf Punkten für Christian. Verwenden bei «Wochenpflege», «Rundgang», «was liegt herum?», «ist alles in Ordnung?», und als Auftrag der geplanten Aufgabe am Montag.
---

# Wochenpflege

Ein fester Rundgang, damit nichts wochenlang unbemerkt liegen bleibt (am 7. Dezember 2026: 18 rote Tests, 396 alte Branches, sechs vergessene PRs). Der Rundgang **findet und berichtet**. Er repariert nur, was unten ausdrücklich erlaubt ist, und merged nie.

## Regeln

- Nichts geht live: kein Merge, kein Push auf `main`. Reparaturen kommen als **ein** PR «Wochenpflege <Datum>».
- Keine Schlüssel, kein jev-Aufruf, keine Läufe, die Geld kosten (Runpod, Stimme).
- Lange Läufe (Composer-Prüfstand, Browser-Tests) nicht in der Sitzung starten; sie gehören auf GitHub (Projektgedächtnis `lange-laeufe`).
- GitHub nur mit `gh api` (REST). Seiten mit `per_page=100&page=N` durchgehen.
- Läuft der Rundgang unbeobachtet (geplante Aufgabe), gilt: im Zweifel nur berichten.

## Rundgang

### 1. Tests

Stand von `main` holen, dann den letzten Lauf des Workflows «Tests» lesen:

```bash
gh api "repos/hansnoed-ui/ornament-cloud/actions/workflows/tests.yml/runs?branch=main&per_page=1" --jq '.workflow_runs[0] | [.conclusion, .head_sha[0:7], .created_at] | @tsv'
```

Grün und vom neusten Commit: weiter. Sonst `npm test` lokal und die roten Tests mit Ursache auflisten. Rote Tests sind immer Punkt 1 des Berichts.

### 2. Erzeugte Seiten

Erzeuger laufen lassen und sehen, ob sich etwas ändert (dann hinkt die Ausgabe der Quelle nach):

```bash
npm run build:app && node tools/build-social-media.mjs && npm run build:feed && node tools/build-omna-app.mjs && node tools/build-b.mjs && node tools/build-lab-works.mjs && node tools/cockpit.mjs
git checkout sitemap.xml   # build-b setzt nur das Datum neu; nur behalten, wenn sonst etwas in der Sitemap neu ist
git status --short
```

Änderungen sind erlaubte Reparaturen: nach `npm test` in den PR. Keine Vorschaukarten ohne Namen rechnen. Bricht ein Erzeuger ab (bekannt: `tools/delta/build.py` seit dem Umzug an die Wurzel), nur berichten.

### 3. Offene PRs und Branches

```bash
gh api "repos/hansnoed-ui/ornament-cloud/pulls?state=open&per_page=100" --jq '.[] | [.number, .title, .created_at[0:10], .head.ref] | @tsv'
```

Je PR `mergeable_state` einzeln holen (`pulls/<n>`, beim ersten Aufruf oft `unknown`, dann nochmals). Älter als sieben Tage oder im Konflikt → in den Bericht, mit einer Empfehlung: mergen, auffrischen, schliessen. Prüfen, ob `main` die Sache inzwischen anders gelöst hat (am 8. Dezember traf das auf zwei von sechs zu). Schliessen und Branches löschen kann nur Christian; für alte Branches gibt es den Workflow «Branches aufräumen» (Actions, von Hand, zuerst Probelauf). Mehr als 60 Branches → erwähnen.

Dasselbe kurz für `hansnoed-ui/ornament-studio` und `hansnoed-ui/wissen`.

### 4. Actions-Minuten der Stimme

`ornament-studio` ist privat, 2000 Minuten im Monat sind gratis. Läufe des laufenden Monats zählen:

```bash
gh api "repos/hansnoed-ui/ornament-studio/actions/runs?per_page=100&created=>=$(date +%Y-%m-01)" --jq '[.workflow_runs[] | (((.updated_at | fromdate) - (.run_started_at | fromdate)) / 60 | ceil)] | {laeufe: length, minuten: add}'
```

(Bei mehr als 100 Läufen weitere Seiten.) Hochrechnen auf das Monatsende. Über 1500 Minuten oder absehbar über 2000 → in den Bericht. Kam ein Lauf ohne Runpod aus (Schritt «Sprechen» nicht übersprungen), ist Runpod ausgefallen: melden.

### 5. Register «wartet»

`src/register.json`: alle Einträge mit `wartet`. Nicht alle aufzählen. In den Bericht kommen höchstens die zwei, die am längsten liegen oder etwas anderes blockieren (Preise, Titel, «soll das öffentlich werden?»).

### 6. Wissensbasis

Im Repo `wissen`: Gibt es unter `raw/` Dateien, die neuer sind als die oberste Zeile in `wiki/log.md`?

```bash
cd ../wissen && git fetch -q origin main && git log -1 --format=%cs origin/main -- wiki/log.md && git log --since="$(git log -1 --format=%cI origin/main -- wiki/log.md)" --name-only --format= origin/main -- raw/ | sort -u | head
```

Ja → in den Bericht («n neue Quellen warten aufs Kompilieren»). Kompilieren selbst ist der Skill `compile` im Repo `wissen`, ein eigener Auftrag.

### 7. Kleinigkeiten (nur ansehen)

- `git ls-files | grep -E "__pycache__|\.pyc$|_test\.html$"` muss leer sein.
- `google5f34a117d8e3442e.html` liegt an der Wurzel.
- `LAB_VERSION` und die Marken des Composers: nichts doppelt vergeben in offenen PRs.

## Bericht

Kurz, für das Handy, **höchstens fünf Punkte**, das Wichtigste zuerst. Jeder Punkt: was ist, was es bedeutet, was Christian tun kann (ein Wort genügt als Antwort). Ist alles in Ordnung, ein Satz: «Alles grün, nichts liegt herum.» Keine Tabellen mit mehr als drei Spalten, keine Listen aller Branches.

Beispiel:

> **Wochenpflege 14.12.**
> 1. Tests grün. Zwei erzeugte Seiten waren veraltet, PR #1002 zieht sie nach. Schreib «live».
> 2. PR #977 Epsilon wartet seit zwölf Tagen auf dein Urteil.
> 3. Stimme: 1340 von 2000 Minuten, reicht bei diesem Tempo bis zum 24.
>
> **So nutzt du es:** Antworte mit der Nummer und einem Wort, zum Beispiel «2 schliessen».

Neue Lehren aus dem Rundgang kommen in `CLAUDE.md`, nicht nur in den Bericht.
