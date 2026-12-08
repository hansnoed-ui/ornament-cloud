---
name: neue-seite
description: Checkliste für jede neue Seite, App oder Unterseite von ornament.cloud – Register, Sichtbarkeit (noindex oder Sitemap), Besuchszählung, Vorschaukarte, Ausnahmen in den Tests, Versionsmarken, Deploy-Ausschluss. Verwenden, sobald ein neuer Ordner mit index.html entsteht, eine Seite geöffnet, gesperrt, verlinkt oder umgezogen wird, oder wenn Tests wegen einer neuen Seite rot sind.
---

# Neue Seite

Am 7. Dezember 2026 waren 18 Tests rot, fast alle, weil neue Seiten angelegt wurden, ohne diese Punkte nachzuziehen. Die Liste von oben nach unten abarbeiten; was nicht zutrifft, bewusst überspringen und im PR sagen.

## 0. Zuerst klären (eine Frage an Christian, falls offen)

Wie sichtbar soll die Seite sein? Das entscheidet fast alles Weitere.

| Status | Bedeutung | robots | Sitemap | Verlinkt |
|---|---|---|---|---|
| `direktlink` | online, nur wer die Adresse kennt | `noindex` | nein | nein |
| `verlinkt` | im Menü oder auf einer Seite | `noindex` | nein | ja |
| `oeffentlich` | für Suchmaschinen offen | canonical | ja | ja |

Im Zweifel `direktlink`. Lab-Seiten und Prüfraster bleiben immer `noindex` (CLAUDE.md, «Was nicht angefasst wird»).

## 1. Wo die Seite entsteht

- Seite im Neubau (Kopf, Fuss, Sprachen): nicht von Hand unter `b/` schreiben, sondern in `tools/build-b.mjs` und `src/b/inhalt.mjs` anlegen, dann `node tools/build-b.mjs`. Neuer Bereich unter `b/` → in die Liste in `.htaccess` eintragen (`tests/wurzel.test.mjs`). Seitenlinks ohne `/b/`, Bilder und Skripte mit `/b/`.
- Eigenständige Seite (eigene Oberfläche wie Lab, Composer, Gamma): eigener Ordner unter `alpha/`, `beta/` oder an der Wurzel. Kein CDN, alles lokal (`vendor/`).
- Erzeugte Seite: Quelle und Erzeuger nennen (Kommentar im Kopf der Seite), nie nur die Ausgabe ändern.

## 2. Kopf der Seite

- `<html lang="de-CH">`, `<title>`, `<meta name="description">` (ein bis zwei Sätze, höchstens 200 Zeichen), Schweizer Schreibweise (kein ß).
- `direktlink` und `verlinkt`: `<meta name="robots" content="noindex">`, kein canonical.
- `oeffentlich`: `<link rel="canonical" href="https://ornament.cloud/…">`. Gibt es eine ältere Fassung derselben Seite, zeigt deren canonical auf die neue und sie fällt aus der Sitemap.
- Open Graph und X-Karte (`og:title`, `og:description`, `og:image` 1200 × 630, `twitter:card`).
- Besuchszählung, vor `</head>`:
  ```html
  <!-- Besuchsstatistik ohne Cookies: https://ornament-cloud.goatcounter.com (zählt nur Seitenaufrufe, kein Material) -->
  <script data-goatcounter="https://ornament-cloud.goatcounter.com/count" async src="/vendor/goatcounter/count.js"></script>
  ```
  Nicht gezählt werden die 404-Seite und interne Werkzeuge (Redaktion, Werke erfassen).

## 3. Register

`src/register.json`, Liste `arbeiten`: eine Zeile mit `id`, `name`, `tuer` (`hoeren-sehen`, `spielen-denken`, `beauftragen`, `atelier`), `art`, `status`, `adresse` (Ordner mit Schrägstrich am Ende, Neubau-Seiten mit `b/…`), `kurz`. Fehlt noch etwas von Christian, kommt es in `wartet` (erscheint nur im Cockpit). Das Register beschreibt die Sichtbarkeit, es schaltet sie nicht. Danach `node tools/cockpit.mjs`, sonst ist `tests/register.test.mjs` rot.

## 4. Sitemap und Menü

- `oeffentlich`: Eintrag in `sitemap.xml` (Neubau-Seiten schreibt `build-b.mjs` selbst in den Block `B:START … B:END`).
- Menü nur über `kopfleiste.js` / `tools/kopfleiste.mjs` oder die `hauptnav` in `tools/build-b.mjs`, nie von Hand in Seiten.

## 5. Vorschaukarte

Neubau-Seiten: Text in `karte()` von `tools/b-kacheln.mjs` eintragen, dann **gezielt** rechnen: `NODE_PATH=$(npm root -g) node tools/b-kacheln.mjs de <praefix>`. Nie ohne Namen (ändert rund 250 PNG). Eine Seite, die nicht in `kachelSeiten` steht (Werkstatt, intern), zusätzlich in die Liste in `tools/build-b.mjs` aufnehmen, die `b/kacheln/liste.json` schreibt. Eigenständige Seiten bringen ein eigenes `og-….jpg` mit.

## 6. Tests nachziehen (hier gingen die 18 kaputt)

Eine Seite mit eigener Oberfläche hat die Standard-Navigation nicht. Dann braucht sie je eine begründete Ausnahme mit Datum:

- `tests/navigation.test.mjs` → `AUSNAHMEN` (ein Satz: was die Seite ist, warum sie für sich steht)
- `tests/orma.test.mjs` → `skip` im Test «Alpha: nur News, Apps … verlinken den Alpha-Bereich», falls die Seite ausserhalb von `alpha/` auf Alpha-Seiten verlinkt
- `tests/doppelspalt.test.mjs` → Sitemap-Test, falls die Seite indexierbar ist, aber bewusst nicht in der Sitemap steht
- `tests/hostpoint.test.mjs` und `tools/hostpoint/ausschluss.txt`, falls neue Werkzeug- oder Doku-Dateien ausserhalb von `src/`, `tools/`, `tests/`, `docs/` entstehen

Ausnahmen nie pauschal: nur den eigenen Ordner, mit Grund. Keinen Test abschalten.

## 7. Versionsmarken

Jedes eingebundene Skript und Stylesheet mit `?v=`. Wer ein Modul einer anderen App einbindet (`../the-fictory/dauer.js`, `../sketchory/…`), nimmt deren aktuelle Marke; wer ein solches Modul ändert, zieht die Marke in **allen** Einbindern nach (`grep -rn "dauer.js?v=" alpha/`).

## 8. Sprachen

Neubau-Seiten erscheinen auch unter `/en/`, einige unter `/zh/` → Skill `sprachen-nachziehen`.

## 9. Prüfen

1. `npm test` (alle Unit-Tests, rund drei Minuten). Rot heisst: nicht fertig.
2. Playwright-Bild in 1440 px und 390 px, hell und dunkel; bei WebGL auch `webglcontextlost` bedenken.
3. PR öffnen. Der Check «Tests» muss grün sein, `mergeable_state` prüfen. Mergen erst nach Christians «live».

## Abschlussmeldung

Kurz, mit «So nutzt du es»: die Adresse der Seite und wo man tippt. Bei `direktlink` dazusagen, dass die Seite nirgends verlinkt ist.
