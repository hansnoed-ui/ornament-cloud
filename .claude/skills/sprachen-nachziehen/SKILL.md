---
name: sprachen-nachziehen
description: Nach jeder Textänderung im Neubau von ornament.cloud die anderen Sprachen nachziehen – Englisch (/en/) und Chinesisch (/zh/), dazu Zettel, Fotos, Vorschaukarten und die viersprachigen Apps (Composer, Brillant, Animations). Verwenden, wenn ein deutscher Text, eine Leistung, ein Zettel, eine Bildlegende oder ein Menüpunkt geändert oder neu angelegt wird, oder bei «übersetzen», «auf Englisch», «chinesisch nachziehen», «hinkt eine Sprache hinterher?».
---

# Sprachen nachziehen

Deutsch ist die Quelle. Eine Änderung ist erst fertig, wenn jede Sprache, die es für diese Seite gibt, denselben Stand hat.

## Welche Sprache gibt es wo

| Bereich | DE | EN | ZH | weitere |
|---|---|---|---|---|
| Neubau, alle Seiten | `/` | `/en/` | nur `ZH_SEITEN` | – |
| Zettelkasten «Zu seiner Zeit» | ja | ja | ja | ES (nur Daten) |
| Composer | ja | ja | – | ES, FR |
| Brillant | ja | ja | – | zwei weitere, in `brillant.js` |
| Animations | ja | ja | – | ES |
| Das Dritte Rad (Beta) | ja | ja | – | – |
| Werke erfassen, Redaktion, Werkstatt | nur DE | – | – | – |

`ZH_SEITEN` steht in `tools/build-b.mjs`: Start, Über, Angebot (mit Unterseiten), Sehen, Werke, Zettel (mit Unterseiten). Alle anderen Links führen auf `/zh/` nach `/en/`. Eine neue chinesische Seite ist Christians Entscheid, nicht nebenbei anlegen.

- **Chinesisch (seit 7.12.2026):** `/zh/` (Dateien `b/zh/`) nur für Start, Über, Angebot, Sehen, Werke, Zettelkasten (`ZH_SEITEN` in
  `tools/build-b.mjs`); andere Links führen dort auf `/en/`. Texte in `src/b/inhalt.zh.mjs`, `UI.zh` in `src/b/ui.mjs`, Zettel in
  `src/data/zu-seiner-zeit.zh.json`, Fotos in `src/b/fotos.mjs` (ZH). Wer Zettel oder Leistungen ändert, zieht zh nach. Karten: `CJK_SCHRIFT=<Ordner> … b-kacheln.mjs zh`.

## Welche Dateien zusammengehören

| Was | Deutsch | Englisch | Chinesisch |
|---|---|---|---|
| Seitentexte, Leistungen, Apps | `src/b/inhalt.mjs` | `src/b/inhalt.en.mjs` | `src/b/inhalt.zh.mjs` (erbt von EN, überschreibt) |
| Oberfläche (Menü, Knöpfe, Fuss) | `UI.de` in `src/b/ui.mjs` | `UI.en` | `UI.zh` |
| Zettel | `src/data/zu-seiner-zeit.json` | `src/data/zu-seiner-zeit.en.json` | `src/data/zu-seiner-zeit.zh.json` |
| Fotos: Titel, alt-Text, Bildzeile | `src/b/fotos.mjs`, je `{ de, en }` | dort, `en` | dort, Tabelle «Chinesisch» am Ende der Datei |
| Vorschaukarten | `tools/b-kacheln.mjs de <praefix>` | `… en <praefix>` | `CJK_SCHRIFT=<Ordner> … zh <praefix>` |
| Werke | `src/art/werke.json` | dort, Block `en` je Werk | – |
| Register, Atelier | `kurz` in `src/register.json` | `kurzEn` | – |

Composer: der Code schreibt deutsch, `alpha/composer/sprache-texte.js` übersetzt EN/ES/FR. Jeder neue sichtbare Text braucht dort einen Eintrag (`tests/composer-sprache.test.mjs`). Animations: `tools/animations-sprachen.mjs` erzeugt EN und ES aus der deutschen Seite.

## Ablauf

1. **Finden.** Den geänderten deutschen Text im Diff ansehen (`git diff main -- src/b/inhalt.mjs src/data/zu-seiner-zeit.json src/b/ui.mjs src/b/fotos.mjs`) und in den Sprachdateien denselben Schlüssel suchen.
2. **Übersetzen.** Nach Sinn, nicht Wort für Wort. Ton wie im Deutschen: ruhig, genau, ohne Werbesprache. Eigennamen und Werktitel bleiben (ORNA, PHORMA, The Fictory, «Zu seiner Zeit», Supervisionen). Begriffe der Theorie (Beobachter, Form, Ereignis, Anschluss) so, wie sie in den bestehenden englischen und chinesischen Zetteln schon stehen: zuerst dort nachsehen, nicht neu erfinden. Chinesisch in vereinfachten Zeichen (`zh-Hans`), chinesische Satzzeichen.
3. **Bauen.** `node tools/build-b.mjs` (und `npm run build:zettel`, wenn Zettel betroffen sind). `sitemap.xml` ändert dabei nur das Datum: wenn sonst nichts darin neu ist, mit `git checkout sitemap.xml` zurücknehmen.
4. **Karten.** Hat sich Titel oder Satz einer Seite geändert, die Karte je Sprache gezielt neu rechnen (nie ohne Namen).
5. **Prüfen.** `node --experimental-strip-types --no-warnings --test tests/b.test.mjs tests/composer-sprache.test.mjs`. Die Tests prüfen `lang`, hreflang in beide Richtungen und dass auf `/en/` nichts Deutsches in der Oberfläche steht, aber **nicht**, ob ein Text veraltet ist. Darum Schritt 6.
6. **Hinkt etwas hinterher?** Für jede geänderte deutsche Stelle die anderen Sprachen nebeneinander lesen. Zusätzlich grob zählen:
   ```bash
   node -e 'for (const s of ["", ".en", ".zh", ".es"]) { const z = JSON.parse(require("fs").readFileSync(`src/data/zu-seiner-zeit${s}.json`, "utf8")); console.log(s || ".de", z.stanzas.length); }'
   ```
   Ungleiche Zahlen heissen: ein Zettel fehlt in einer Sprache.

## Grenzen

- Christians eigene Texte (Zettel, Strophen, Theorie) nie «verbessern»; nur übersetzen. Ist eine Stelle unklar, die deutsche Fassung zitieren und nachfragen.
- Eine Übersetzung, bei der du unsicher bist (Wortspiel, Begriff der Theorie), im PR ausdrücklich nennen, damit Christian sie gegenliest.
- Keine neue Sprache und keine neue `/zh/`-Seite ohne sein OK.

## Abschlussmeldung

Sagen, welche Sprachen nachgezogen sind und welche Stellen er gegenlesen soll, mit den Adressen (`/en/…`, `/zh/…`).
