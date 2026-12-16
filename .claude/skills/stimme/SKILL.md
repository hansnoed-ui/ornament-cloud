---
name: stimme
description: Einen Text für Christians geklonte Stimme vorbereiten und die Aufnahme einordnen – Aussprache, fremdsprachige Stellen, Sprechweise, Standard-Mix, Kosten. Verwenden bei «lies das vor», «sprich diesen Text», «Stimme», gesprochenen Zetteln, Voice-over für Videos, falsch ausgesprochenen Namen oder Fragen zu den Actions-Minuten der Stimme.
---

# Stimme

Gerechnet wird im privaten Repository `hansnoed-ui/ornament-studio` (Workflow «Stimme», `stimme/sprechen.py`, Chatterbox
Multilingual). Die Seite dazu ist `alpha/voice/` in diesem Repository (`docs/stimme.md`). Für Videos mit Stimme gilt zusätzlich
der Skill `ornament-video`.

## Was nie geschieht

- Die Stimmvorlagen und Aufnahmen der Stimme kommen nie in dieses öffentliche Repository. Wer die Vorlagen hat, kann die Stimme klonen.
- Kein Lauf ohne Auftrag: Jeder Lauf kostet GitHub-Minuten (rund 5 je Lauf, 2000 im Monat sind gratis) und Runpod-Zeit.
- Eine Cloud-Sitzung kann den Workflow nicht selbst starten. Christian startet auf `ornament.cloud/alpha/voice/` oder in
  ornament-studio unter Actions → Stimme → Run workflow. Claude bereitet den Text vor und nennt die Felder.
- Seit 8. Dezember 2026 geht es für **Proben und Entwürfe** auch direkt in der Cloud-Sitzung (ohne Workflow, rund 5 Minuten für
  45 Sekunden Ton, aber ohne ergänzte Höhen): Einrichtung im Skill `reel`, Abschnitt «Stimme». Die Aufnahme bleibt ausserhalb dieses Repositorys.

**Zuerst lesen:** `stimme/UEBERSICHT.md` im privaten Repository ornament-studio (Christians Übersicht vom 8. Dezember 2026). Sie
enthält auch die bewährten Schreibweisen und geht diesem Skill vor, wo beide abweichen.

## Text vorbereiten

1. **Sprechweise:** `b` lebhaft, `g` ruhig (enger an der Vorlage). Bei neuen Texten fragen.
2. **Titel und Absätze** enden im Sprechtext immer mit Punkt: Danach braucht es eine Pause, mindestens so lang wie an einem
   Satzende (Christian, 8.12.2026). Ohne Punkt hängt die Stimme den Titel ohne Pause an den ersten Satz.
3. **Sätze:** Die Stimme setzt Pausen an Satzzeichen. Wo eine Pause gewünscht ist, den Satz teilen (bei Zettel 33: nach dem
   Strichpunkt). Lange Schachtelsätze teilen. Zahlen schreibt das Skript selbst aus, Links lässt es weg.
4. **Namen und schwierige Wörter:** in `stimme/aussprache.json` (ornament-studio) nachsehen und ergänzen, per PR dort.
   - ganzes Wort wie geschrieben: `"Gilles Deleuze": "Schill Döllös"`
   - `*wort` trifft auch mitten im Wort, vorne mit Bindestrich abgesetzt
   - `~wort` mitten im Wort ohne Bindestrich, erst nach den Zahlen (`"~zwanzig": "zwantsig"`)
   - «St» und «Sp» am Wortanfang liest das Modell deutsch. Für das englische s den Folgelaut weich schreiben: «Sdaar», «Sbensser».
5. **Fremdsprachige Stellen** im deutschen Text: `[en: Machines of Loving Grace]` (auch `fr`, `es`, `it`). Ein einzelnes kurzes
   Wort lieber in die Ausspracheliste, allein bringt es das Modell aus dem Tritt.
6. **Ganze Texte in anderer Sprache:** Feld `sprache` (`en`, `fr`, `es`, `it`, `zh`), der Text schon übersetzt. Die
   Ausspracheliste gilt nur für Deutsch.
   - Nach einem Doppelpunkt kommt eine Pause wie nach einem Punkt (Christian, 16.12.2026: «Als Regel kann das immer gelten»).
     `sprechen.py` macht das selbst (ornament-studio PR 24); bis der Arbeiter bei Runpod neu gebaut ist, im Sprechtext statt «:» einen
     Punkt setzen und gross weiterschreiben. Ein Gedankenstrich gibt nur eine kurze Pause, nicht die eines Satzendes.
   - Gleiche Wortfolge zweimal («Was bleibt, bleibt») klingt wie Stottern: nur im Sprechtext umformulieren («Was bleibt, das bleibt»).
   - `Künstler:in` wird als «Künstler-in» mit kurzer Stockung gesprochen (Christians Wahl). Jahreszahlen im Englischen selbst ausschreiben.
   - Ganze Namen als `[en: …]` markieren, nie ein einzelnes kurzes Wort. Den Text der Website dafür nie ändern.
7. **Länge:** höchstens 5000 Zeichen je Auftrag. «Höhen ergänzen» läuft nur bis 150 s Stimme.

## Klang

Standard seit 1. November 2026, nicht ohne Auftrag ändern: Pausen still, Raum, dann `vocal-master.sh` mit `WARM=1 DENOISE=0`
und Profil `youtube`. Ausgabe WAV (48 kHz, 24 bit, Stereo) und MP3 (320 kbit/s). Jede Aufnahme trägt ein unhörbares Wasserzeichen.

## Nach der Aufnahme

- Claude kann nicht hören. Prüfbar sind Länge, Pegel, Pausen (`silencedetect`); ob ein Name stimmt, sagt Christian.
- Seine Korrektur im Wortlaut festhalten und die Schreibweise in `aussprache.json` nachtragen, damit sie beim nächsten Text gilt.
- Braucht ein Video die Aufnahme: über den Workflow «Ablage» in ornament-studio, nie hier einchecken (`ornament-video`).

## Kosten im Blick

Seit 2. Dezember 2026 rechnet Runpod (Endpunkt `ornament-stimme`), GitHub wartet und mischt. Stand 8. Dezember 2026: rund
5 Minuten je Lauf. Bei vielen Läufen in einer Woche Christian die Zahl nennen (Skill `wochenpflege`).
