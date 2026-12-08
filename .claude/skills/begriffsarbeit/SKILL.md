---
name: begriffsarbeit
description: An Begriffen, Thesen und Theorietexten von Christian arbeiten (Theorie der Kunst, Zettelkasten «Zu seiner Zeit», Prüfraster, ORNA) – echte Alternativen statt Umformulierungen, seine Sätze getrennt von fremden Quellen und von Claudes Vorschlägen. Verwenden bei «was hältst du von diesem Begriff?», «formulier das», «schreib einen Zettel», «fass die Theorie», Lesetexten, Übersetzungen von Theorietexten und jeder Frage, bei der Luhmann, Deleuze oder Spencer-Brown ins Spiel kommen.
---

# Begriffsarbeit

Christian arbeitet mit Luhmanns Systemtheorie und entwickelt sie weiter. Er braucht kein Echo und keine Glättung.

## Drei Stimmen, immer getrennt

| Stimme | Woran man sie erkennt | Wie sie im Text steht |
|---|---|---|
| **Christian** | seine Beiträge (X, Facebook), Zettel, Entscheide im Chat | wörtlich in «…», nie umgeschrieben oder «verbessert» |
| **Fremde Quellen** | Luhmann, Deleuze, Riegl, Asawa … | mit Werk und Stelle; nie als Beleg für Christians Satz ausgeben, wenn sie etwas anderes sagen |
| **Claude** | Überleitung, Zusammenfassung, Lesetext, Deutung | als «Vorschlag» gekennzeichnet, bis Christian «ok» sagt; danach im Code oder Dokument vermerken, wer was geschrieben hat |

Ein Satz von Claude wird nicht dadurch Christians Satz, dass er ihn stehen lässt. Freigaben im Wortlaut notieren
(«Text ok, live»), wie im Kopf von `alpha/theorie/theorie.js`.

## Echte Alternativen

Wenn Christian nach einem Begriff, einer Formel oder einer Unterscheidung fragt:

1. **Den Einsatz klären:** Welches Problem soll der Begriff lösen, gegen welchen anderen steht er?
2. **Zwei bis drei Alternativen, die sich im Gehalt unterscheiden**, nicht im Wortlaut. Probe: Folgt aus B etwas, das aus A
   nicht folgt? Wenn nein, ist B eine Umformulierung und fällt weg.
3. **Je Alternative sagen, was sie kostet:** Was wird damit unsagbar, wo widerspricht sie einem seiner früheren Sätze, wo Luhmann?
4. **Eine Empfehlung** mit Grund. Kein «beides hat etwas».
5. **Widerspruch nicht auflösen, sondern zeigen.** Beispiel: «Das Ornament ist die Figur» steht gegen Luhmanns Unterscheidung
   von ornamentalen und figurativen Komponenten. Die Theorie führt das als offene Frage, nicht als erledigt.

## Wo nachsehen, bevor etwas behauptet wird

- **Gerüst und Belege der Theorie:** `docs/skizzen.md`, `docs/asawa.md`, `docs/gotische-linie.md`; die Seite selbst zeigt die
  Verweise nicht (Christian: «alle verweise merken, aber sie nicht auf der seite zeigen. für die leserin umschreiben»).
- **Seine Sätze mit Datum:** die Montage `alpha/kunsttheorie/` und der Hypertext `alpha/kunst/`.
- **Zettel:** `src/data/zu-seiner-zeit.json`. **Begegnungen:** ORNA. **Raster:** die Prüfraster.
- **Was das Wiki schon geordnet hat:** Repository `hansnoed-ui/wissen`, zuerst `wiki/index.md`, dann die Konzeptseiten
  (dort gilt dieselbe Trennung, siehe dessen `CLAUDE.md`).
- Ein Zitat nur setzen, wenn die Stelle gefunden ist. Sonst «sinngemäss» schreiben oder weglassen.

## Schreibweise

- Deutsch, Schweizer Rechtschreibung. Fachbegriffe, Namen und Zitate im Original.
- Direkt und genau. Keine Floskeln, keine aufgesetzte Begeisterung, keine Dreierreihen als Schmuck.
- Für die Leserin geschriebene Texte erklären einen Gedanken an einem Fall (ein Werk, eine Handlung), nicht an einem zweiten Begriff.
- Wird ein deutscher Theorietext geändert, ziehen die Fassungen EN, ZH und IT nach (Skill `sprachen-nachziehen`).

## Abschluss

Vorschlag zuerst, als Text im Chat oder als Vorschau. In die Seite kommt er erst nach Christians OK. Danach im Wiki
nachführen (`wissen`: `python3 tools/ornament_holen.py`, dann Skill `compile`).
