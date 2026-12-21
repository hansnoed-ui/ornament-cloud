---
name: reel
description: Ein Reel von Anfang bis Ende in einem einzigen Thread bauen – Text, Christians Stimme, Bild – mit zwei Haltepunkten (Text ok, Stimme ok). Verwenden bei «Reel zu …», «mach ein Reel», «Zettel als Reel», «Reel aus der Theorie», gesprochenen Kurzvideos für Facebook und X, oder wenn Christian fragt, ob Text, Stimme und Animation in einem Zug gehen.
---

# Reel in einem Zug

Bis 8. Dezember 2026 lief ein Reel über drei Threads: Text, Stimme mit Korrekturen, Visualisierung. Dieser Skill verkettet die drei
Schritte. Er ersetzt die Einzel-Skills nicht, er ruft sie der Reihe nach auf: `begriffsarbeit` (Text), `stimme` (Aussprache, Mix),
`reel-aus-eigener-stimme` (Bild, Ausgaben). Vor jedem Schritt den zugehörigen Skill lesen.

Christian hat genau **zwei Haltepunkte**: Text ok, Stimme ok. Dazwischen nicht nachfragen, sondern vorlegen. Das fertige Video ist
kein dritter Haltepunkt, sondern das Ergebnis; Korrekturen daran kommen danach.

## 0. Auftrag fassen (ohne Rückfrage, wenn es sich ergibt)

- **Woraus:** ein Zettel aus «Zu seiner Zeit» (`src/data/zu-seiner-zeit.json`), ein Zettel oder Bereich der Theorie
  (`alpha/theorie/theorie.js`), oder ein Thema, zu dem erst ein Text entsteht.
- **Länge:** 30 bis 60 Sekunden, das sind 70 bis 130 gesprochene Wörter. Ein Zettel aus «Zu seiner Zeit» passt ganz.
- **Sprechweise:** `g` (ruhig) als Standard für Zettel und Theorie; `b` (lebhaft) nur auf Wunsch.
- **Bild:** was den Gedanken zeigt, nicht was ihn schmückt. Eine Bewegung, wenige Striche.

## 1. Text (Haltepunkt 1)

- Bestehender Text: **wörtlich** aus der Datei lesen, nie abtippen, nie glätten. Kürzen nur als gekennzeichneter Auszug.
- Neuer Text: nach `begriffsarbeit`. Christians Sätze, fremde Quellen und Claudes Vorschläge sichtbar getrennt. Nie «seine Theorie»
  oder «meine Theorie» schreiben (Christian, 8. Dezember 2026: es gibt keine eigene Theorie, wohl aber eine ornament-basierte Theorieentwicklung).
- **Lesetexte der Theorie** (eingespielt im Projekt «Kunst Theorie», Übergabe vom 8. Dezember 2026; Christian am 7.12.: «äusserst gelungen»).
  Sie sind die Hauptquelle der Reels. Bestehende stehen in `alpha/theorie/theorie.js` (gilt vor allen Markdown-Fassungen); neue folgen dem Bauplan:
  - Begriff, Umkehrung, Vorgeschichte mit Namen und Werken, These zur Gegenwart. 220 bis 280 Wörter, kurze sprechbare Sätze.
  - 3 bis 4 Positionen je Text, darunter Künstlerinnen und Denkerinnen; die Leserin weiblich denken. Dazu fünf Sätze, die allein stehen können.
  - Für die Leserin geschrieben, nicht an Christian gerichtet. Quellen, Belege und Literatur vollständig intern führen, im Text und im Reel nicht zeigen.
  - Herkunft der Sätze höchstens als Fundort notieren, nicht nachfragen, wer was zuerst gesagt hat («es geht um die Kunst»).
  - Jahreszahlen und Werkangaben vor dem Sprechen prüfen oder als ungeprüft melden: ein gesprochener Fehler lässt sich nicht still korrigieren.
  - Neue Lesetexte kommen erst mit Christians OK auf die Probeseite; wer Deutsch dort ändert, zieht EN, ZH und IT nach (`tests/theorie-*.test.mjs`).
- Zusammen mit dem Text die **Sprechfassung** vorlegen: Sätze dort geteilt, wo eine Pause hingehört; Namen und schwierige Wörter
  mit der Schreibweise aus `stimme/aussprache.json` (ornament-studio); fremdsprachige Stellen als `[en: …]`.
- Dazu in einem Satz die Bildidee. Dann auf «Text ok» warten.

## 2. Stimme (Haltepunkt 2)

**Zuerst `stimme/UEBERSICHT.md` im privaten Repository `hansnoed-ui/ornament-studio` lesen** (Christians Übersicht vom 8. Dezember 2026:
Grundsätze, Aufbau, Textregeln, bewährte Schreibweisen, Rezept der Reels mit Musik). Sie gilt vor diesem Abschnitt, wo beide abweichen.

**Standard: Workflow «Stimme» auf Runpod.** So klingen alle bisherigen Reels (mit ergänzten Höhen, beste von drei Fassungen, Standard-Mix).
Ein Text von 60 bis 90 Sekunden kostet 1 bis 3 Rappen. Felder `id` (jedes Mal neu), `text`, `stil` (`g` für Theorie-Texte), `sprache`, `hoehen`.
Aufträge nacheinander schicken, nie zwei wartende. Kann die Sitzung den Workflow nicht selbst auslösen, startet Christian ihn
(ornament.cloud/alpha/voice/ oder Actions → Stimme → Run workflow); Text und Felder fertig vorlegen.

**Ausweg und für Proben: in der Cloud-Sitzung rechnen** (seit 8. Dezember 2026 geprüft, ohne Workflow, rund 5 Minuten für 45 Sekunden Ton
auf vier Kernen). Ohne ergänzte Höhen, der Klang weicht darum leicht von den Reels ab: für Aussprache-Proben und Entwürfe gut, für die
fertige Tonspur nur, wenn Christian es so will. Vorlagen und Aufnahmen verlassen dabei die Sitzung nicht und gehen an keinen fremden Dienst.

```
python3 -m venv /tmp/st/va
/tmp/st/va/bin/pip install torch==2.6.0 torchaudio==2.6.0          # von pypi; download.pytorch.org ist gesperrt
/tmp/st/va/bin/pip install -r <ornament-studio>/stimme/requirements.txt faster-whisper
HF_HUB_DISABLE_XET=1 /tmp/st/va/bin/python <ornament-studio>/stimme/sprechen.py --text-datei text.txt --stil g --aus /tmp/st/aus
```

`text.txt`: erste Zeile der Titel, Leerzeile, dann der Text. Ergebnis `stimme.wav` und `stimme.mp3` im Standard-Mix.

- **Titel und Absätze enden mit Punkt (Christian, 8.12.2026):** Nach Titel und Absatz gehört eine Pause, mindestens so lang wie an
  einem Satzende, beim Titel eher etwas länger. Ohne Punkt hängt die Stimme den Titel ohne Pause an den ersten Satz (Reels 16–21:
  in allen sechs fehlte sie), und nachträgliches Auseinanderschneiden klingt nicht. Darum im Sprechtext immer «Titel.» schreiben
  und nach dem Lauf mit `silencedetect` prüfen, dass nach dem Titel eine Pause steht.

- **Prüfen, bevor Christian hört:** mit faster-whisper abschreiben und mit dem Text vergleichen. Den Ton als Array übergeben
  (`librosa.load(datei, sr=16000)`). Whisper ist kein Richter für Namen und überhört Stottern am Namensanfang.
- **Unsichere Stellen als Probe:** ein kurzer Auftrag mit nummerierten Varianten («Eins. … Zwei. …»). Christian antwortet mit der Nummer
  («ukeles 5»). Gewähltes ins Lexikon (`aussprache.json`, PR in ornament-studio) oder in den Sprechtext, dann neu sprechen.
- Einzelne Fehler gehen auch ohne Neusprechen: ein Stück aus der Probe einsetzen (Pegel angleichen, 5 ms Blenden) oder eine Lücke kürzen.
- Seine Zeitangaben («10_ 0:26 Name komisch») meinen meist den Reel: 4 s Musik vorneweg, Pausen gestreckt.
- **Vorlegen:** MP3 als Karte im Chat, dazu der Text zum Mitlesen. Die Aufnahme kommt **nie** in dieses öffentliche Repository.

### Musik und Social-Fassung («indien»)

Die Werkzeuge liegen seit 8. Dezember 2026 in ornament-studio unter `stimme/reel/` (dort `README.md` lesen), am Reel zu Text 15
bitgleich mit den ausgelieferten Dateien geprüft. Aus der fertigen `stimme.wav`:

```
<ornament-studio>/stimme/reel/reel.sh stimme.wav NN_de_Titel_reel.mp3            # zum Anhören
<ornament-studio>/stimme/reel/reel.sh stimme.wav NN_de_Titel_reel.wav            # zum Schneiden (48 kHz, 24 bit)
<ornament-studio>/stimme/reel/sozial.sh NN_de_Titel_reel.wav NN_de_Titel_reel_sozial.wav   # für Facebook und X, Tonspur des Videos
```

Braucht ffmpeg und python3 mit numpy, scipy, soundfile. Die Skripte strecken die Pausen, legen die tiefe Fläche in D und den Teppich
«indien» darunter (Stimme 4 s verzögert, −14 LUFS). Nichts an der Mischung ändern und nichts nach Gehör nachmischen: Die vierte Fassung
ist Christians Wahl. Fehlt der Ordner (Zweig noch nicht in `main`), den Zweig `stimme-reel` nehmen.

### Eingespielt (Sitzung «SAM 3D Objects», Lesetexte-Reels 10 bis 15, Dezember 2026) – so beibehalten

- **Drei Dateien je Reel:** MP3 zum Anhören (als Karte im Chat), WAV für den Upload, und eine **Social-Fassung** der WAV
  (`…_reel_sozial.wav`), die er für Facebook und X nimmt. WAVs erst auf Zuruf schicken («15 als wav»).
- **Namen:** `<Nummer>_<Sprache>_<Titel-mit-Bindestrichen>_reel.wav`, z. B. `14_en_Never-the-same-present_reel.wav`.
- **Sprachen:** Deutsch zuerst, dann auf Wunsch Englisch, Italienisch, Spanisch, je mit dem übersetzten Text als Datei dazu.
  Sagt er nur «11 wav», ist die zuletzt besprochene Sprache gemeint; die Annahme in einem Satz nennen.
- **Hörkontrolle** läuft von selbst: Satzgruppen, deren Abschrift abweicht, neu sprechen, bevor er etwas hört.
- **Korrekturen** gibt er als Nummer, Sprache, Zeit: «12_es 0:40 …». Dann nur diese Satzgruppe neu sprechen, MP3, WAV und
  Social-Fassung ersetzen und sagen, bei welcher Sekunde er nachhören soll («hör um 1:07 nach»).
- Englische Wörter im deutschen Text englisch setzen (`[en: Grapefruit]`), nicht eindeutschen.
- Für den Upload im Schnittprogramm immer die WAV nehmen, nie MP3, und mit hoher Tonqualität exportieren.

Während Christian hört, schon am Bild arbeiten: Die Satzzeiten stehen fest, sobald die Aufnahme steht; ändert er einen Satz, ändern sich nur dessen Zeiten.

## 3. Bild

**Standard ist der Skill `reel-aus-eigener-stimme`** (eingespielt in der Sitzung «the deleuzian scheme», von Christian am 8. Dezember 2026
übergeben): gezeichnete, ruhige, reiche Animation in Canvas 2D, Bild für Bild mit Playwright gerendert, der Originalton unverändert
darunter. Diesen Skill ganz lesen und befolgen: Gestaltung (Kino-Schwarz, roter Faden, Godard-Tafeln, Jahreszahlen, Untertitel),
Werkzeuge (`vox.py`, `align.py`, `feat.py`, `base.js`, `reel.js`, `render.js`), Ausgaben und Download-Seite.

Was sich ändert, wenn Text und Stimme im selben Thread entstanden sind:

- Die Tonspur ist die **Social-Fassung** aus Schritt 2 (Musik schon darin). Nichts hinzumischen.
- Die Satzzeiten müssen nicht aus Pausen und Silben geschätzt werden: Beim Sprechen die Länge jeder Satzgruppe mitschreiben und
  daraus `cues.js` bauen; `align.py` nur noch zur Kontrolle. Spricht Christian eine Stelle neu, nur dessen Zeiten nachführen.
- Der Text liegt schon vor, mit Übersetzung für zweisprachige Untertitel.

Format: **4:5** (1080 × 1350) ist der Standard, 9:16 nur auf Wunsch.

Lehren aus früheren Reels:

- Reel-Bilder stilvoll, kein Cartoon (10.12.2026): Personen-Szenen aus den Bildern von ornament.world (`world/bilder/`), eingebunden über `welt.js` im Skill `reel-aus-eigener-stimme`; keine Piktogramme.
- Reel-Untertitel vor der Prüfseite mit lokaler Spracherkennung gegen die Stimme prüfen (11.12.2026: in Reel 22 lief das Bild 40 s lang einen Satz zu früh,
  weil eine lange Pause nach einem fremdsprachigen Wort als Absatzwechsel galt). Werkzeug im Skill `reel-aus-eigener-stimme`.

Andere Wege nur, wenn Christian sie nennt: Remotion (`ornament-video`, gesprochene Zettel aus «Zu seiner Zeit»), ein bestehendes
Werkzeug aufnehmen (`alpha/deleuze/`, Animations, Composer; nur lesen, nie ändern), `threejs-spektakel`, `gpu-film` (nur mit OK für den Lauf).

## 4. Abgeben

- Vorschau-MP4 und Standbild als Anhang, die volle Datei über die Download-Seite (privates Artifact, siehe `reel-aus-eigener-stimme`), dazu die
  Theorie-Einführung mit Verweisen als `.md` und ein Vorschlag für den Begleittext (zwei, drei Sätze, kein Werbeton: «eher liefern denn
  Werbung machen») je für Facebook und X.
- Quellcode des Reels in `quelle-<kürzel>/` neben die Videos (`/mnt/project-files/reel/`), ohne Schriften; ins Repository nur auf Wunsch.
- Je Reel eine Notiz im Projektgedächtnis (Ton, Zeiten, Bildidee je Szene, Dateien, Rückmeldungen).
- Posten tut Christian selbst. Auf die Website kommt ein Reel nur auf Wunsch (`ornament-video`, «Auf die Website»).
- Abschlussmeldung mit «So nutzt du es».

## Was nie geschieht

- Keine Serie von Läufen und kein gemieteter Pod ohne OK; ein einzelner Stimm-Lauf für ein bestelltes Reel (Rappen) gehört zum Auftrag.
- Vorlagen und Aufnahmen an keinen fremden Dienst, auch nicht zum Anhören (kein Gemini o. ä.).
- Keine Stimmvorlagen, keine Aufnahmen in dieses Repository.
- Kein Text von Claude unter Christians Namen: was von Claude ist, heisst «Vorschlag», bis er es übernimmt.
