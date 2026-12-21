# ornament.bienne – Plan und Stand

Auftrag `bienne.md` (Christian, 10. November 2026): ein eigenständiger Stil für instrumentale Kompositionen aus Art-Rock, Post-Rock,
elektronischer Avantgarde, Minimal Music, Jazz und Kammermusik. Die Referenzen stehen für Verfahren und Eigenschaften, nicht für Stücke.
Es werden keine Songs, Riffs, Melodien, Akkordfolgen oder Klänge nachgebaut, und Bandnamen kommen in keinem Namen vor. Alle Klänge sind
synthetisch. Christians eigene Aufnahmen können später über die Klangsammlung dazukommen, nur lokal.

**Nichts gilt als gelungen, bevor Christian es gehört hat.** **Urteile sind Gewichte, keine Filter:** Bienne soll verschiedenste Tracks erzeugen, nicht die Favoriten wiederholen (Christian, 11.11.). Alle Prüfungen hier sind technisch.

## Plan (Phasen, je ein PR, Merge nur mit OK)

| Phase | Inhalt | Stand |
|---|---|---|
| 1 | **Harmonik 0.1.0** (`kern/harmonik.js`): Vokabular, Modi, Stimmführung, harmonischer Rhythmus, Spannung, Generator, Voicings für Fläche, Klavier, Gitarre und Bass; dazu `lydisch`/`mixolydisch` in `LEITERN` und Noten als Ereignisse in `erzeugen.js` | fertig |
| 2 | **Metrum** (`kern/metrum.js`): zentrale Taktlänge `taktSek(tempo, taktart)` statt `240 / bpm`, Taktarten 3/4–12/8, Gruppierungen, echte Tuplets (rationale Zeiten), Polymetrik mit geplanten Treffpunkten, Humanisierung als Profil je Rolle (mit Korrelation) | fertig (a Taktarten, b Tuplets, c Polymetrik, d Humanisierung) |
| 3 | **Instrumente** als Proben: Gitarre (sechs Saiten auf der Karplus-Strong-Saite), E-Bass und Muted Bass (Bass 0.2.0), Drums 0.2.0 (Ghost-Stufen, Cross-Stick, Besen), Klavier (akustisch, präpariert), Streicherfläche, dunkler Mono-Lead | fertig (a Gitarre, b Bass, c Drums, d Klavier, e Streicher, f Lead) |
| 4 | **Interlocking** (Verteiler, Eigenständigkeit und Zusammengehörigkeit), **Echo 0.2.0** und Echos als Ereignisse im Plan | fertig |
| 5 | **`kern/bienne.js`**: Profil, Ausprägung *Schichtung*, ganzer Track, drei Startwerte; **keine Oberfläche**: Bienne kommt nicht in den Composer (Christian, 1.12.) | gebaut; Urteil Runde 2 (2.12.): zu wenig Druck und Komplexität, Richtung wird neu vorgeschlagen |

Ändert ein gemeinsamer Umbau (etwa die Taktlänge in Phase 2) den Klang alter Projekte, ist das erlaubt (Christian, 10.11.). Es wird
dann in `DECISIONS.md` vermerkt.

## Harmonik 0.1.0

**Datenmodell.** Ein Klang besteht aus `{ wurzel, intervalle[], bass }`, mit absoluten Tonklassen und Intervallen über der Wurzel.
Der Name wird aus der Struktur bestimmt (`akkordName`), z. B. `Cmaj7/E` oder `Dm9`, er wird nicht gespeichert. Das Voicing (konkrete
MIDI-Töne je Instrument) ist davon getrennt. Die Engine plant zuerst die Klänge, dann die Voicings.

**Vokabular.** Dur, Moll, vermindert, übermässig, maj7, m7, 7, m7b5, m(maj7), add9, m(add9), m9, maj9, 9, sus2, sus4, 7sus4, 6, m6, 6/9,
maj7#11, Quartschichtung, offene Quinte, 5add9, m11, dazu Umkehrungen und Slash-Bässe. Unbekannte Strukturen werden mit ihren Tönen
benannt. Verminderte Dreiklänge kommen nur als m7b5 vor. sus4 gibt es nur auf Stufen mit reiner Quarte.

**Modi und charakteristischer Ton** (Halbtöne über dem Zentrum):

| Modus | Ton | |
|---|---|---|
| Ionisch | 11 | grosse Septime |
| Lydisch | 6 | übermässige Quarte |
| Mixolydisch | 10 | kleine Septime |
| Dorisch | 9 | grosse Sexte |
| Äolisch | 8 | kleine Sexte |
| Phrygisch | 1 | kleine Sekunde |

Jede Grundidee enthält mindestens einen Klang mit dem charakteristischen Ton; fehlt er, wird ein Klang ersetzt. In Voicings, die den Ton
enthalten, wird er belohnt.

**Gewichtung der Modi** (`MODI[m].gewicht`, `modusWaehlen(rnd, gewichte)`): Wählt der Stil den Modus selbst, geschieht das nach Gewicht.
Ionisch hat Gewicht 0 (Christian, 11.11.2026, nach den Hörproben der Phase 1: «die ersten gefallen noch nicht so»): er wird nur gespielt,
wenn er ausdrücklich verlangt ist, bleibt aber als Tonvorrat und für geliehene Klänge erhalten. Die anderen fünf Modi sind gleich
gewichtet (20), bis weitere Urteile vorliegen; `kern/bienne.js` (Phase 5) kann die Gewichte je Ausprägung überschreiben.

**Vorrat** (Kandidaten-Graph):

- alle Stufen des Modus als Dreiklang, Septakkord, add9, sus2 und sus4
- **geliehen** (Modal Interchange): Septakkorde der parallelen Modi mit einem Ton, den der eigene Modus nicht hat
- **Medianten**: Dur und maj7 eine kleine oder grosse Terz über oder unter dem Zentrum
- **parallel**: Dur und Moll über demselben Grundton

**Grundidee (Zelle).** Zwei bis vier Klänge mit einer gespeicherten Eigenschaft:

| Art | Eigenschaft |
|---|---|
| `gemeinsamerTon` | ein Ton bleibt oben |
| `bassAbwaerts` | der Bass steigt stufenweise ab |
| `mediante` | hin und zurück über einen gemeinsamen Ton |
| `durMoll` | Dur und Moll über demselben Grundton |
| `orgelpunkt` | Zentrum im Bass |

Gewählt wird unter den Kandidaten nach gemeinsamen Tönen, Herkunft und charakteristischem Ton, mit dem Startwert unter den besten drei.

**Abwandlungen** (benannt):

- ersetzen (durch einen geliehenen Klang oder eine Mediante mit gemeinsamem Ton)
- Umkehrung (anderer Bass)
- erweitern (None) und reduzieren (Dreiklang)
- rotieren

«Wiederkehr» (0–100) bestimmt den Anteil wörtlicher Aussagen. Die erste Aussage ist immer wörtlich. Fällt die Wiedererkennbarkeit
(gemeinsame Tonklassen 70 %, Basskontur 30 %) unter 0,5, ist die nächste Aussage wieder wörtlich.

**Harmonischer Rhythmus.** Die Dauern sind unregelmässig, zum Beispiel 3 + 2 + ½ + 2½ Takte. «Wandel» macht sie kürzer. Ein Wechsel
kommt mit 25 % Wahrscheinlichkeit eine Achtel früher oder später (nie an Abschnittsgrenzen). In langen Klängen (ab 2 Takten) bewegt
sich zuerst eine Oberstimme um einen Schritt und später, ab 3 Takten, der Bass. Der Klang wird dabei neu gedeutet und benannt
(Ereignisart `oberstimme` bzw. `bass`), aber nur, wenn der neue Klang eine bekannte Struktur hat.

**Spannung** (0–1 je Klang), gewichtete Summe:

| Grösse | Gewicht | Bedeutung |
|---|---|---|
| Dissonanz | 0,35 | Halbton 1, Tritonus 0,8, Ganzton 0,35 je Tonpaar |
| Chromatik | 0,25 | Anteil leiterfremder Töne |
| Instabilität | 0,2 | Slash-Bass, Dominante, sus, vermindert; Tonika entspannt |
| Dichte | 0,1 | enge Sekunden im Voicing |
| ohne Grundton | 0,1 | Voicing ohne Grundton |

**Zielkurven je Abschnitt:**

- steigt, hält, fällt
- offen: steigt langsam, ohne Auflösung
- Plateau mit Ausreisser

Liegt eine Aussage mehr als 0,2 unter dem Ziel, wird sie erweitert, liegt sie mehr als 0,25 darüber, reduziert. «Auflösung» heisst hier
nie automatisch Dominante–Tonika.

**Stimmführung (Kostentabelle, `KOSTEN`):**

| Kriterium | Kosten |
|---|---|
| Bewegung | +1 je Halbton |
| Sprung über eine Quarte | +3 |
| Stimmkreuzung oder Überholen | +6 |
| Quint- und Oktavparallelen der Aussenstimmen | +4 (in Profil A schwächer: `parallelGewicht`) |
| gemeinsamer Ton gehalten | −2 |
| zu enge Lage unter E3 (enger als eine Quinte) | +5 |
| fehlende Terz | +4 |
| charakteristischer Ton im Voicing | −1,5 |

Der Regler **«glatte Stimmführung ↔ harmonischer Bruch»** (0–100) kehrt die Bewegungsgewichte um (Faktor 1 − 2·B). Bei 100 werden Sprünge,
Lagenwechsel und Fortschreitungen ohne gemeinsamen Ton belohnt. An Abschnittsgrenzen wirkt er voll, sonst zu 45 %. Er verändert auch die
Wahl der Klänge in der Zelle: Bei Bruch gewinnen Klänge mit wenigen gemeinsamen Tönen und geliehene Klänge. Gewählt wird mit dem
Startwert unter den besten drei Lagen (60 / 30 / 10 %).

**Lagen und Spielbarkeit:**

| Rolle | Lagen und Regeln |
|---|---|
| Fläche | E3–G5, 3–5 Stimmen; enge Lage, Drop-2, ohne Grundton, Quartenlage |
| Klavier | links Grundton, Quinte oder Oktave tief (C2–A3), rechts eng (G3–C6); je Hand höchstens eine None |
| Gitarre | Standardstimmung E2–E4, Bünde 0–15, höchstens vier Bünde Spannweite, Leersaiten bevorzugt, höchstens eine gedämpfte Saite zwischen klingenden, tiefster Ton = Bass des Klangs |
| Bass | einstimmig E1–E3, nächste Lage zum vorigen Ton |

Kann die Gitarre einen Klang mit seinem Slash-Bass nicht greifen, übernimmt diesen Bass die Bassstimme. Geht es auch ohne Terz nicht,
fällt der Klang auf der Gitarre weg.

**Prüfung:** `node tools/harmonik-pruefen.mjs 8`, sechs Modi × 8 Startwerte × vier Instrumente × Regler 0 und 100:

- keine Kreuzungen und kein Ton ausserhalb des Umfangs
- Gitarrengriffe greifbar
- mittlere Bewegung bei Regler 0: **1,5 Halbtöne** (Grenze 4)

Dazu kommen zwei Tests in `tests/composer.test.mjs`.

## Hörproben Phase 1

`node tools/bienne-hoerproben.mjs harmonik <ziel>`:

- je Modus ein Verlauf auf D, 12 Takte bei 90 BPM (zwei Abschnitte: steigt, Plateau)
- gespielt von Velvet Rhodes Haze (Klavier-Voicings, je Takt neu angeschlagen), Shadow Chord (Fläche) und Bass «Rund»
- Stimmführung 0 und 100, gleich laut (−16 LUFS)
- `harmonik.json` nennt die Grundidee, die Klänge mit Takt, die Rhodes-Töne und die Abwandlungen jeder Aussage

Die Gitarre gibt es erst in Phase 3, die Griffe sind aber schon berechnet.

## Metrum 0.1.0 (Phase 2, Schritt a)

`kern/metrum.js` hält die Taktlänge an einer Stelle. Tempo heisst wie bisher Viertel pro Minute; eine Taktart sagt, wie viele Viertel ein
Takt hat und wie er gegliedert ist.

- `taktSek(bpm, taktart)`: Länge eines Takts in Sekunden. Ohne Taktart 4/4, genau `240 / bpm` (für 40–200 BPM geprüft, auch nach dem
  Runden auf Samples). Alte Projekte und die Lucerne-Tracks klingen darum gleich.
- `taktartLesen("7/8")` oder `"7/8:3+2+2"`: Zähler, Nenner, Gliederung. Übliche Gliederungen in `GLIEDERUNG` (5/4 3+2, 7/8 2+2+3,
  11/8 3+3+3+2, 12/8 3+3+3+3 …).
- `schritte`, `gruppenAnfaenge`, `betonungen`: Raster und Betonung je Schritt (Takteins 1, Gruppenbeginn 0,75, Zählzeit 0,5).
- Erzeuger (`erzeugen.js`) und Sampler lesen `quelle.taktart`. Musterzeilen haben so viele Schritte, wie der Takt hat (7/8: 14
  Sechzehntel); die Zeile wird wie bisher gleichmässig auf den Takt verteilt.
- Lucerne, Arrangement und die Oberfläche rechnen weiter in 4/4, nun über `taktSek(bpm)`. Die Analyse der Klangsammlung bleibt bei
  `240 / bpm` (Quellen werden als 4/4 gemessen).

## Hörproben Phase 2

`node tools/bienne-hoerproben.mjs metrum <ziel>`: dieselbe Musik (D dorisch, gleicher Startwert, Rhodes und Bass «Rund») in 4/4, 5/4,
7/8, 6/8, 12/8 und 11/8, je 8 Takte bei 90 BPM, −16 LUFS. Kick auf geraden, Snare auf ungeraden Gruppenanfängen, Hi-Hat in Achteln mit
Betonung aus der Gliederung, Bass auf jedem Gruppenanfang. `metrum.json` nennt die Muster.

Urteil Christian (11.11.): gut 4/4, 7/8, 12/8, 11/8; geht 5/4, 6/8.

## Tuplets (Phase 2, Schritt b)

Musterzeilen kennen Gruppen in eckigen Klammern: `[x x x]` teilt einen Schritt in drei, `[x x x]:4` legt drei Schläge gleichmässig über
vier Schritte (Achteltriole im Sechzehntelraster), `[x x x x x]:4` eine Quintole. Die Zeiten sind genau (Bruchteile des Takts, nicht auf
das Raster gerundet). Zeilen ohne Klammern werden wie vorher gelesen (alle 103 Zeilen der Stile verglichen). Noten (`noten: [{ t, d }]`)
konnten schon immer beliebige Bruchteile; der Bass spielt so Halbe-Triolen.

`node tools/bienne-hoerproben.mjs tuplets <ziel>`: in den vier guten Taktarten je 8 Takte, 1–4 ohne, 5–8 mit Tuplet –
4/4 Achteltriolen und Bass in Halbe-Triolen, 7/8 vier gegen drei, 12/8 Duolen (zwei gegen drei), 11/8 Quintole als Wirbel.

## Polymetrik (Phase 2, Schritt c)

`zyklus(muster, taktart, takte, { neustart })` lässt eine Schicht mit eigenem Zyklus über die Takte laufen und gibt je Takt eine
Musterzeile (für Drums) und die Ereignisse mit Zeit in Takten (für Noten). `treffpunkt(laenge, taktart)` sagt, nach wie vielen Takten
Schicht und Takteins frei wieder zusammenfallen; `neustart` setzt den Zyklus an geplanten Stellen zurück (Treffpunkt auf einer
Abschnittsgrenze).

`node tools/bienne-hoerproben.mjs poly <ziel>`: 4/4 mit Rhodes-Motiv über drei Viertel (trifft alle 3 Takte), 7/8 mit Rimshot in
Fünfachteln (geplanter Neustart nach 4 Takten), 11/8 mit Bass-Riff in 4/4 (trifft nach 8 Takten).

Urteil Tuplets (11.11.): gut 4/4, 7/8, 11/8; geht 12/8.

Urteil Polymetrik (11.11.): gut 11/8 Bass-Riff («sehr cooles Bassriff») und 7/8 Rimshot; geht 4/4 Rhodes-Motiv (Klang und Melodie schwach).

## Humanisierung je Rolle (Phase 2, Schritt d)

`MENSCH_PROFILE` in `kern/metrum.js`: je Rolle eine feste Lage (Bass 11 ms hinter dem Schlag, Snare 7 ms, Hi-Hat 4 ms davor …), eine
Streuung, ein Anteil, den alle Rollen teilen (das Ensemble atmet zusammen), und eine Schwankung der Stärke. Die Abweichungen sind
langsame, feste Verläufe über die Zeit (aus dem Startwert), keine Würfe je Schlag. `mensch(m, t)` gibt Versatz und Stärkefaktor.

Erzeuger lesen `quelle.mensch = { rolle, seed, gemeinsamSeed, menge }` für Drums und Noten. Ohne Angabe bleibt alles bit-gleich; das
alte `menschlich` (Zufall je Schlag) bleibt daneben bestehen.

`node tools/bienne-hoerproben.mjs mensch <ziel>`: das Bass-Riff in 11/8 dreimal – starr, alter Zufall (±8 ms), Profile.

## Gitarre 0.1.0 (Phase 3, Schritt a)

`erzeuger/gitarre-0.1.0.js`: jede Note eine Saite (Karplus-Strong mit zwei leicht verstimmten Schwingungsebenen, Finger bis Plektrum,
Zupfpunkt). Stimmen: **clean** (Tonabnehmer, Ton-Regler, Röhre; Varianten Hals rund, Steg glasig, gedämpft, angezerrt), **schwelle**
(Lautstärke steigt an, der Anschlag verschwindet), **akustisch** (Stahl, Holzkorpus), **nylon**. Akkorde schlägt das Arrangement an:
je Saite eine Note mit kleinem Versatz (ab/auf).

`node tools/bienne-hoerproben.mjs gitarre <ziel>`: sechs Proben, jede mit eigener Spielweise, Taktart, Modus und Startwert
(Arpeggio 12/8 D dorisch, zerlegt 7/8 A äolisch, Schwellen 4/4 G lydisch, geschlagen 4/4 E mixolydisch, Finger 6/8 E phrygisch,
gedämpft 11/8 C dorisch). Griffe aus `harmonik.js`. Timing mit den Profilen aus Phase 2.

Urteil (11.11.): gut Schwelle und gedämpft; geht Arpeggio (Hals rund) und Stahl geschlagen; weg Steg glasig und Nylon – die bleiben im Erzeuger, Bienne wählt sie nicht von sich aus.

## Bass 0.2.0 (Phase 3, Schritt b)

`erzeuger/bass-0.2.0.js`: alle Stimmen aus 0.1.0 als dieselben Objekte (bitgleich), neu **gedaempft** (Muted Bass: Schaumstoff am Steg,
Daumenanschlag, Körper; Varianten Schaumstoff, Handballen, Filz tief) und **verzerrt** (Post-Rock: Plektrum, unten sauber, oben
Verzerrung mit Mittenbetonung; Varianten Post-Rock, Fuzz, angeraut). Beide bauen auf der E-Bass-Saite von 0.1.0 auf.

`node tools/bienne-hoerproben.mjs bass <ziel>`: sechs Proben mit eigener Linie (Achtel, Riff, Puls, Melodie), Taktart, Modus und
Startwert; dazu Drums und leise die Schwellen-Gitarre.

Urteil (11.11.): gut Muted Schaumstoff, Muted Filz tief, Fretless; geht verzerrt angeraut; weg verzerrt Post-Rock, E-Bass Plektrum.

## Drums 0.2.0 (Phase 3, Schritt c)

`erzeuger/drums-0.2.0.js`: alle Stimmen aus 0.1.0 als dieselben Objekte, neu **fell** (akustische Snare; leise Schläge verschieben den
Klang zum Teppich, nicht nur den Pegel; Varianten Jazz, trocken, hoch, tief offen), **kreuz** (Cross-Stick: Holzklick und hohler Kessel)
und **besen** (Schlag und «wisch», ein an- und abschwellender Wischer). Musterzeilen kennen die Ghost-Stufen `g1` (0,14), `g2` (0,24),
`g3` (0,38) neben `g` (0,32).

`node tools/bienne-hoerproben.mjs drums <ziel>`: sechs Grooves (Besen mit Swing 4/4, Ghost-Stufen 7/8, Cross-Stick-Ballade 5/4, Snare
trocken 12/8, Besen hell 6/8, Cross-Stick und Snare im Wechsel 11/8), je mit einem Bass mit Urteil «gut».

Urteil (30.11.): gut Ghost-Stufen, Cross-Stick-Ballade, Cross-Stick und Snare im Wechsel; geht Besen Jazz, Besen hell, Snare trocken; keine weg.

## Klavier 0.1.0 (Phase 3, Schritt d)

`erzeuger/klavier-0.1.0.js`: jede Note ein Chor aus zwei (unter D2) oder drei Saiten, gerechnet als Summe abklingender Teiltöne. Nur
Synthese, kein Sample, kein Rauschen, kein Knistern, keine Bitreduktion.

- **Hammer:** Die Stärke bestimmt die Helligkeit (leise = weicher Filz, laut = heller Kern). Die Anschlagstelle schwächt die Teiltöne um
  den achten. Der Kontakt rundet den Einsatz; dazu kommt ein kurzer, tiefer Tastenstoss.
- **Saiten:** um Bruchteile eines Cents verstimmt (Schweben). Die Teiltöne liegen wegen der Steifheit höher als ganzzahlig,
  `f_n = n·f0·√(1 + B·n²)`; B wächst nach oben.
- **Abklang zweistufig:** ein schneller Sofortklang und ein langer Nachklang. Hohe Teiltöne und hohe Tasten klingen kürzer.
- **Dämpfer und Pedal:** Beim Loslassen dämpft der Filz, die Höhen zuerst; über G6 gibt es keine Dämpfer. Pedal (0–100) lässt die
  Töne ausklingen, und die tiefen Teiltöne regen ungedämpfte Saiten an (Mitschwingen, schwillt langsam an).
- **Resonanzboden:** einmal für die ganze Spur (`nach`). Moden von Boden und Gehäuse, «Grösse» verschiebt sie, «Glanz» begrenzt oben.
  Tiefe Saiten liegen etwas links, hohe rechts.

Stimmen:

- **akustisch** mit den Varianten Flügel warm, Flügel hell, Pianino Filz (Moderator) und Upright (kurze, steife Saiten, enger Kasten)
- **praepariert** mit den Varianten Schraube (Bolzen: inharmonisch, gongartig, die Schraube klingt mit), Radiergummi (kurzer, dumpfer
  Schlag mit Tonhöhe), Papier (schnarrt, solange die Saite laut schwingt), Münze (springt und klirrt) und gemischt (je Taste ein
  Präparat, ein Teil der Tasten frei)

Ein Präparat hängt an der Taste, nicht am Startwert: Dieselbe Taste klingt immer gleich. Akkorde schlägt das Arrangement an, je Ton eine
Note mit kleinem Versatz.

`node tools/bienne-hoerproben.mjs klavier <ziel>`: fünf Proben, jede mit eigener Spielweise, Taktart, Tempo, Modus und Startwert:

- Akkorde mit Pedal, 4/4, F lydisch
- Arpeggien, 12/8, D dorisch
- Minimal-Ostinato, 7/8, A äolisch
- sparsame Einzeltöne, 5/4, E phrygisch
- akustisch und präpariert im Wechsel, 6/8, D mixolydisch

Die sechste Probe der ersten Runde (präpariert perkussiv, 11/8, G dorisch) ist seit Runde 2 nicht mehr dabei (Urteil «weg»).

Griffe aus `harmonik.js` (Klavier: links Grundton, Quinte oder Oktave, rechts eng), Timing mit dem Profil «tasten». Die Begleitung ist
leise und gestreut, aus Klängen mit Urteil «gut»: Bass Muted «Schaumstoff», Muted «Filz tief» oder E-Bass «Fretless», dazu Snare «hoch»
mit Ghost-Stufen oder Cross-Stick «Holz».

Urteil (1.12.), drei Runden am selben Tag: Runde 1 klang nach Orgel und Synthie, präpariert perkussiv weg; Runde 2 «hohe töne noch sehr künstlich»; Runde 3 (Diskant natürlicher): «klavier gut jetzt für den moment». Ein Urteil fürs Ganze, nicht je Probe; die Varianten ausserhalb der fünf Proben (Radiergummi, Papier, Münze, gemischt) sind ungehört und bleiben offen.

## Streicher 0.1.0 (Phase 3, Schritt e)

`erzeuger/streicher-0.1.0.js`: jede Note ein Pult aus mehreren Spielerinnen, jede mit eigener gestrichener Saite (Sägezahn, bandbegrenzt).
Nur Synthese, kein Sample.

- **Ensemble:** Jede Spielerin greift um ein paar Cent anders und wandert langsam, setzt etwas später ein und sitzt an ihrem Platz im
  Stereobild. Daraus entsteht der Ensembleklang, kein Chorus-Effekt.
- **Vibrato:** setzt nach einem Moment ein, je Spielerin in eigenem Tempo und eigener Tiefe; kurze Töne bleiben fast gerade.
- **Bogen:** «Ansatz» (weich bis schwellend), «Absetzen», «Bogendruck» (leicht = dunkel, fest = hell; laut ist immer heller) und das
  Rauschen der Bogenhaare. «Strichstelle» von 0 (am Griffbrett, flautando) bis 100 (am Steg, sul ponticello).
- **Tremolo:** kurze Striche, je Spielerin in eigenem Tempo: die Fläche flirrt, statt zu rattern.
- **Korpus:** einmal für die ganze Spur (`nach`). Luft- und Deckenresonanzen und der Steghügel um 2,5–3,5 kHz; «Grösse» verschiebt sie
  von Geige zu Cello. «Dämpfer» (con sordino) nimmt den Steghügel und die Höhen weg.
- **Saal:** die ersten Rückwürfe eines Saals, links und rechts verschieden und über Kreuz: Tiefe und Breite, bevor der Hall der
  Mischung dazukommt.

Stimmen:

- **ensemble** mit den Varianten warm (zehn Spielerinnen), tief (Celli und Bässe), hell, Kammer (drei Spielerinnen), Dämpfer, Flautando und am Steg
- **tremolo** mit den Varianten dicht, am Steg und leise

`node tools/bienne-hoerproben.mjs streicher <ziel>`: sechs Proben, jede mit eigener Spielweise, Taktart, Tempo, Modus und Startwert:

- warm, liegende Klänge, die Stimmen wechseln nacheinander, 4/4, D dorisch
- drei Stimmen liegen warm, darüber singt eine helle Oberstimme (fünf Spielerinnen), 12/8, A äolisch
- warm, weit gesetzt (Oberstimme eine Oktave höher), 7/8, G mixolydisch
- Dämpfer, jeder Klang schwillt aus dem Nichts an und setzt ab, 5/4, E phrygisch
- Flautando, eine Oktave höher, zwei Stimmen wiegen im Dreier, 6/8, F lydisch
- Tremolo dicht, ab Takt 5 antwortet oben ein Tremolo am Steg über dem warmen Ensemble, 11/8, C dorisch

Lagen aus `harmonik.js` (Fläche, vier Stimmen), Timing mit dem Profil «flaeche». Ausser beim Flautando liegt unter jeder Probe die
Variante «tief» eine Oktave unter der tiefsten Stimme. Die Begleitung ist leise, aus Klängen mit Urteil «gut» wie beim Klavier.

Urteil Runde 1 (1.12.): am besten «warm liegend»; Kammer mit kurzen Strichen «geht gar nicht» (**weg**, nicht mehr in den Hörproben);
zu allen: «könnten noch etwas mehr tiefe und breite haben, sie klingen alle stark nach synthesizer».

Runde 2 (1.12.) darauf: zehn statt sechs Spielerinnen; Tonhöhe, Vibrato und Bogendruck jeder Spielerin wandern unregelmässig statt
als Sinus; jedes Instrument hat eine eigene Helligkeit und Holzresonanz; der Ton ist steiler gefiltert (24 dB je Oktave) und im Ansatz
und Ausklang dunkler; die Spielerinnen sitzen weiter auseinander, mit Laufzeitunterschied; neu der Saal und die Variante «tief».
Gemessen an «warm liegend»: Seitenanteil −10,0 → −4,8 dB, Korrelation links/rechts 0,82 → 0,50. Der Anteil unter 160 Hz ist fast
gleich geblieben (−8,8 → −8,3 dB). Urteil Runde 2 (1.12.): «sie sind gut so». Ein Urteil fürs Ganze, nicht je Probe. Kammer bleibt weg; die Varianten ausserhalb der
sechs Proben (hell als Fläche, am Steg als gehaltener Klang, Tremolo leise) sind ungehört und bleiben offen.

## Lead 0.1.0 (Phase 3, Schritt f)

`erzeuger/lead-0.1.0.js`: ein dunkler, einstimmiger Melodieklang. Nur Synthese, kein Sample.

- **Schwingung:** Sägezahn und Puls (bandbegrenzt), leicht gegeneinander verstimmt, darunter ein Sinus eine Oktave tiefer. Die
  Pulsbreite wandert langsam.
- **Filter:** 24 dB je Oktave, tief angesetzt. Anschlag und Stärke öffnen es; es folgt der Tonhöhe nur zum Teil, hohe Töne bleiben weich.
- **Führung:** Gebundene Töne gleiten vom vorigen her. Dafür kennt eine Note jetzt `von` (MIDI der vorigen Note); `erzeugen.js` reicht es
  als `gleitVon` an den Erzeuger. Ohne `von` rechnet alles wie bisher. Neu angesetzte Töne beginnen einen Hauch daneben. Wandern und
  Vibrato (spät, Tempo und Tiefe schwanken) sind unregelmässig, wie bei den Streichern.
- **Röhre:** leichte, ungleiche Sättigung nach dem Filter.
- **Raum:** einmal für die ganze Spur (`nach`): Korpus in den Mitten, Glanz, erste Rückwürfe eines Saals. Lehre aus den Streichern:
  Tiefe und Breite von Anfang an.

Stimmen:

- **dunkel** mit den Varianten Röhre, hohl (fast nur Rechteck), rau (mehr Röhre und Resonanz) und fern (sehr dunkel, viel Saal)
- **bogen** (der Ton schwillt an, mit Luft im Ansatz) mit den Varianten singend und Glas

`node tools/bienne-hoerproben.mjs lead <ziel>`: sechs Proben mit eigener Melodie, Taktart, Tempo, Modus und Startwert. Die Melodie
entsteht aus einem Motiv (Rhythmus aus Zellen je Gruppe, Schritte in der Leiter, selten ein Sprung mit Gegenbewegung), das über acht
Takte wiederkehrt und sich wandelt (A · A′ · B · A″ · A · Sequenz · B′ · Schluss). Das antwortet auf das Urteil vom 11.11. («die Melodie
zu langweilig»: drei absteigende Akkordtöne).

- Röhre, singende Linie, gebunden, 4/4, D dorisch
- hohl, kurze bewegte Motive, 7/8, A äolisch
- gestrichen singend, lange Töne und weite Sprünge, 12/8, G lydisch
- rau, tiefes Riff auf 3+3+3+2, 11/8, C dorisch
- Glas, wenige hohe Töne, 5/4, E phrygisch
- Frage und Antwort: Röhre fragt, fern antwortet eine Oktave tiefer, 6/8, D mixolydisch

Begleitung leise: Streicher warm und tief (Urteil «gut»), Bass und Drums wie bei den anderen Proben. Geprüft ist nur Technisches (Tests,
−16 LUFS, keine Übersteuerung). 

Urteil (1.12., über die Hörseite): gut hohl (7/8), gestrichen singend (12/8), rau als Riff (11/8), Glas hoch (5/4), Frage und Antwort mit «fern» (6/8); geht Röhre als singende Linie (4/4); keine weg, keine Notizen. Zu den Melodien: «kommt gut».

## Verzahnung 0.1.0, Echos als Ereignisse, Echo 0.2.0 (Phase 4)

**Verteiler** (`kern/verzahnung.js`, nur Ereignisse, kein Klang). `verteilen()` gibt die Pulse eines Takts (Achtel oder Sechzehntel) an
mehrere Stimmen. Jede Stimme hat eine eigene Zelle: eine Zahl von Schlägen, gleichmässig auf eine eigene Zykluslänge verteilt (Euklid).
Der Zyklus läuft über die Taktstriche weiter. Zwei Regler ziehen gegeneinander:

- **Eigenständigkeit** (0–100): Fallen zwei Stimmen auf denselben Puls, behalten beide ihre Zelle. Jede bleibt für sich eine erkennbare
  Figur.
- **Zusammengehörigkeit** (0–100): Die Stimmen ergänzen sich. Bei einem Zusammenfall spielt nur die, die am längsten gewartet hat;
  leere Pulse füllt sie ebenfalls. Auf Gruppenanfängen dürfen sie gemeinsam betonen.

Alle `neustart` Takte (Standard 4) ist ein **geplanter Treffpunkt**: alle Zyklen beginnen neu, alle Stimmen spielen die Eins.
`masse()` sagt, was herauskam: Deckung (Anteil der Pulse mit Ton), Überlappung je Stimmenpaar, Treffpunkte.

`toeneGeben()` legt eine gemeinsame Figur (Stufen im Klang) über alle Ereignisse in der Reihenfolge der Zeit. Jede Stimme spielt ihren
Ton in der eigenen Lage, nah am vorigen. Zusammen ergeben die Stimmen eine Linie, die keine allein spielt. `alsMuster()` macht aus
einer Stimme Musterzeilen für die Drums (Ghost-Stufen nach Betonung).

**Echos als Ereignisse** (`kern/echos.js`). `echosPlanen()` macht aus Noten Echo-Noten. Anders als ein Plugin weiss ein geplantes Echo,

- welcher Klang zur Zeit der Wiederholung gilt: es rückt auf den nächsten Ton dieses Klangs,
- wo andere einsetzen (`belegt`): es fällt dort aus oder rückt um einen Schritt,
- wo der Abschnitt endet (`ende`): danach kommt keines mehr,
- und es kann von einem anderen Instrument gespielt werden, in anderer Oktave (`versetzen`, `lage`), auch länger statt kürzer
  (`kuerzen` über 1).

**Echo 0.2.0** (`plugins/echo-0.2.0.js`): das Echo 0.1.0 mit vier neuen Reglern. Stehen sie auf dem Standard, rechnet es bitgleich wie
0.1.0 (Test). Der Composer selbst nimmt weiter 0.1.0; alte Projekte und der Prüfstand sind nicht berührt.

| Regler | Wirkung |
|---|---|
| Leiern | die Bandgeschwindigkeit schwankt, jede Wiederholung schwimmt in der Tonhöhe |
| Ducken | das Echo tritt zurück, solange das Signal spielt, und kommt in den Pausen hervor |
| Verwischen | Allpässe im Rückkopplungsweg: jede Wiederholung weicher, am Ende fast Hall |
| Rechts | eigene Zeit der rechten Seite in Prozent der linken (133 = punktierte Achtel gegen Viertel) |

`node tools/bienne-hoerproben.mjs verzahnung <ziel>`: sieben Proben, je acht Takte, Klänge mit Urteil «gut», darunter leise Streicher.

- drei im Siebener: Gitarre gedämpft, Pianino Filz, Muted Bass (7/8, A äolisch; Eigenständigkeit 35, Zusammengehörigkeit 85)
- zwei Gitarren links und rechts mit Zyklen von 6 und 10 Sechzehnteln, die Snare mit Ghost-Stufen als dritte Stimme (4/4, D dorisch; 75 / 45)
- Riff im Elfer: Lead «rau» und Bass «Filz tief» unten, Upright oben im Vierer-Zyklus (11/8, C dorisch; 55 / 65)
- vier Stimmen dicht: Flügel, Lead «hohl», Gitarre, Bass (12/8, G lydisch; 25 / 95)
- geplante Echos: «Röhre» spielt Phrasen, «fern» wiederholt sie eine Oktave tiefer nach je einer punktierten Achtel (6/8, D mixolydisch)
- dieselbe Phrase mit dem Bandecho 0.2.0 (Leiern, Ducken, Verwischen, rechts 133 %)
- Klavier mit Echos vom gestrichenen Lead «Glas», eine Oktave höher, jedes länger als das vorige (5/4, E phrygisch)

Geprüft ist nur Technisches (Tests, −16 LUFS, keine Übersteuerung).

Urteil (1.12., über die Hörseite): gut Riff im Elfer («gute sounds»), vier Stimmen dicht («gute klänge»), Bandecho 0.2.0 («spannender als das vorher»); geht drei im Siebener («pianino halt wieder etwas synthie fiipsig»), zwei Gitarren und Snare, geplante Echos («gute flächen, etwas künstlliche melodie»); keine weg. Klavier mit Echo vom Lead und die Frage «welches Echo» ohne Urteil.

## ornament.bienne 0.1.0, Ausprägung «Schichtung» (Phase 5)

`kern/bienne.js`: `planen({ seed, dauer, makros, taktart?, bpm?, modus?, zentrum? })` macht aus einem Startwert den Plan eines ganzen
Tracks: Abschnitte, Klänge, alle Noten jeder Spur in Takten. Gerechnet wird jede Spur mit `spurRechnen()`. Bienne hat keine Oberfläche
im Composer (Christian, 1.12.); Tracks entstehen mit `node tools/composer-bienne.mjs track <ziel> [startwerte …]` (Standard 1 2 3,
150 s, −14 LUFS; `plan [startwert]` zeigt nur die Wahl).

**Form.** Sieben Abschnitte, Längen nach Anteil, in Vielfachen von vier (bei langen Takten zwei) Takten:

| Abschnitt | Wer spielt |
|---|---|
| Keim | die erste verzahnte Stimme allein, Streicher leise |
| Zweite Schicht | zwei Stimmen verzahnt, Bass auf Eins und Taktmitte, Celli und Bässe, ab der Mitte das Becken |
| Dritte Schicht | drei Stimmen und Bass verzahnt, Drumset (Kick, Snare oder Cross-Stick, Becken), Melodie |
| Lichtung | nur Streicher (vier Stimmen), Bass in langen Tönen, eine zweite Melodiestimme mit Echo |
| Verdichtung | alle, mehr Eigenständigkeit, Melodie mit dem zweiten Motiv, Kick mit Auftakt, Bass dichter |
| Gipfel | alle, enger verzahnt, Melodie höher, oberste Streicherschicht (bei manchen Tracks) |
| Abbau | zwei Stimmen, dann eine; Schlusston |

**Wahl nach Gewicht** (Tabellen `TAKTARTEN`, `VERZAHNT`, `BAESSE`, `TROMMELN`, `MELODIEN`, `OBEN` in der Datei): «gut» 14–20, «geht» 6–10,
Ungehörtes 3–5, «weg» fehlt. Die drei verzahnten Stimmen kommen aus drei Klangfarben (Tasten, Saite, Linie). Die erste hat einen Zyklus
von einem Takt, die anderen eigene Längen gegen den Takt; alle vier Takte ist ein Treffpunkt. Pianino Filz bleibt unter C5.

**Melodie.** Der Generator aus den Hörproben des Lead (Urteil «kommt gut»): zwei Motive aus Rhythmuszellen je Gruppe, Form über acht
Takte (A · A′ · B · A″ · A · Sequenz · B′ · A‴), am Ende jedes Abschnitts ein Schlusston. Auf der Melodie liegt das Bandecho 0.2.0
(punktierte Achtel, rechts 133 %, Ducken, Leiern, Verwischen); bei jedem vierten Track bekommt die Lichtung zusätzlich geplante Echos.

**Makros** (0–100): Dichte, Eigenständigkeit, Zusammengehörigkeit, harmonischer Bruch, Wiederkehr, Raum, Echo.

Die ersten drei Tracks (Startwerte 1, 2, 3; nicht ausgesucht): 5/4 F äolisch 66 BPM, 12/8 A phrygisch 67 BPM, 6/8 Cis äolisch 78 BPM.
Rechenzeit in Node sechs bis zehn Minuten je Track (bei belegtem Rechner). Geprüft ist nur Technisches (Test, −14 LUFS, −1 dBTP).

Urteil Runde 1 (1.12., über die Hörseite): Startwert 1 geht («gitarre und melodie sound eher weniger»), Startwert 2 geht («nice, aber wieso keine drums, kein zug nach vorn?»), Startwert 3 weg (ohne Notiz); Form trägt «teils». Im Chat: «gibt es kein drumset?»

Runde 2 (1.12.) darauf: ein **Drumset** in jedem Track. Zur Snare oder zum Cross-Stick kommen eine Kick (`KICKS`) auf den geraden Gruppenanfängen, ab der Verdichtung mit Auftakt vor der letzten Gruppe, und ein Becken (`BECKEN`: Hi-Hat oder Ride) in Achteln, am Gipfel mit Sechzehnteln. Das Becken beginnt in der Mitte der zweiten Schicht, Kick und Snare mit der dritten; in der Lichtung schweigt das Set, im Abbau läuft es noch die halbe Zeit. Snare 3 dB lauter. Der Bass spielt ab der Verdichtung dichter (halbe statt gut ein Drittel der Pulse). Alle Tempobereiche liegen etwa 8 % höher. Gewichte (Deutung Claude): Gitarre gedämpft 20 → 14, Stahlgitarre 6 → 3, Melodie «hohl» 18 → 15. Elf oder zwölf Spuren je Track; die Grenze von zehn galt dem Composer und entfällt. Runde 2 rechnet die Startwerte 1, 2 und 4 (Startwert 3 hätte fast dieselbe Besetzung wie der Track mit Urteil «weg»).

Die drei Tracks der Runde 2 (2.12.): 5/4 F äolisch 74 BPM, 12/8 A phrygisch 74 BPM, 4/4 H lydisch 87 BPM.

Urteil Runde 2 (2.12., über die Hörseite): Startwert 1 **weg**, Startwert 2 **weg**, Startwert 4 **geht** («ab 0:34 etwas interessanter», also ab der dritten Schicht); «Zug nach vorn» ohne Antwort. Im Chat: «es ist alles viel zu wenig druckvoll und komplex. ich dachte mal wir gehen in richtung radiohead kid a und in rainbowns». Die Ausprägung «Schichtung» ist in dieser Form damit nicht gelungen: ein Drumset allein genügt nicht. Die Richtung (als Verfahren, nicht als Stücke) wird neu vorgeschlagen, gebaut wird erst nach Christians OK.

### Ausprägung «Druck», Kurzproben (2.12.)

Vorschlag, von Christian mit «los» freigegeben: Drums tragen (Sechzehntel-Hi-Hat, Ghost-Schläge, versetzte Kick, parallel komprimiert und angezerrt), eine Maschinen-Schicht läuft in eigener Zykluslänge dagegen, der Bass ist ein durchgehendes gesättigtes Riff mit Unteroktave, drei Arpeggio-Stimmen verzahnen sich in verschiedenen Zykluslängen, eine Störspur setzt zerschnittene, rückwärts laufende und stotternde Schnipsel des Gespielten, in der Mitte ein Abriss mit hartem Einsatz, Summe mit Bus-Kompression auf −10 LUFS. Tempo 126 bis 138.

Zuerst drei Proben von 30 Sekunden statt ganzer Tracks (`tools/bienne-druck.mjs`, noch nicht in `kern/bienne.js`): «warm» (4/4, E dorisch, 132 BPM, Band mit zwei Gitarren und Upright), «kalt» (5/4, A phrygisch, 138 BPM, Maschine und Synthesizer), «gemischt» (7/8, D äolisch, 126 BPM, Set gegen 808-Tom). Kompression und Sättigung kommen aus dem Kanalzug und Bassfett, es gibt keine neuen Plugins. Geprüft ist nur Technisches (−10 LUFS, −1 dBTP; bei «kalt» war der Bass unter 120 Hz gemessen zu stark und ist zurückgenommen). Urteil offen.
