# Musterseite – Probe (13.12.2026)

Erste Etappe aus dem Konzept: Auftakt (Fläche aus Reel 23, an das Scrollen gebunden), Stationen 2 und 3 (Markt, Heer),
Werkzeug «Abweichung». Zweite Fassung am selben Tag: Station 8 (Raster) und neue Schrift. Private Vorschau: https://claude.ai/artifact/ADATwsbciD6ApRkDCtu48m . Nicht auf ornament.cloud.

- `seite.html` ist die Seite (in der Vorschau als `index.html`; hier anders benannt, damit sie nicht als Seite der Website gilt).
  Sie lädt `licht.js`, `szenen.js` und fünf Schriften: Newsreader normal und kursiv (im Repo unter `src/orma/app/schrift/`),
  dazu Bodoni Moda 700 und 400 kursiv und Barlow Condensed 400 aus den Reels (`bodoni-700.woff2`, `bodoni-400i.woff2`,
  `barlow-400.woff2`; alle unter der SIL Open Font License, noch nicht im Repo).
- `licht.js`: der Lichtkern der Reels für jede Leinwandgrösse (Canvas 2D, kein WebGL). `u` ist die Einheit (1 bei 1080 px Breite).
- `szenen.js`: vier Szenen `{dec, kam(LK, q, t, S), mal(LK, q, w, t, S)}`; `q` ist der Weg durch den Abschnitt (0 bis 1), `w` das Gewicht.
- Bild oben fest (`#buehne`, obere 52 % am Handy), der Text läuft im gewöhnlichen Seitenlauf darunter durch; am breiten Schirm Bild rechts, Text links.
- Texte: Vorschlag von Claude, nicht abgenommen. Zitate aus `docs/muster/recherche.md`, nur aus gelesenen Quellen.

Gemessen im unsichtbaren Chromium (390 × 844): rund 10 ms je Bild. Mit vierfach gedrosseltem Prozessor 35 bis 55 ms;
darum senkt die Seite die Auflösung des Lichtbilds selbst in vier Stufen (330 000 bis 95 000 Bildpunkte), dann 13 bis 24 ms.
Auf einem echten Telefon ist das noch nicht gemessen.

Prüfen: im Ordner mit `index.html` einen Server starten, dann `node schau.js PORT AUSGABE 390 844 1 0 0.2 0.4 …` (Bildschirmfotos)
und `node test.js PORT` (Regler, Export, Drosselung, breiter Schirm).

## Zweite Fassung (13.12.2026, nach Christians «schrift und design könnten noch einige aufgepeppt werden»)

- Schrift wie die Tafeln der Reels: Wort in Bodoni-Versalien, französische Glosse blau und kursiv, Jahreszahlen rot,
  Beschriftung in Barlow Condensed; gelesen wird weiter in Newsreader. Dazu Zitate als eigene Blöcke, eine grosse Zahl
  (5 233 721) und rechts eine Schiene mit den Stationen.
- Station 8 «Raster» (Szene 4 in `szenen.js`): Masse als Ornament, erst von der Seite, dann von oben (Kracauer) → Menge →
  drei Gänge des Rasters, wer übrig bleibt, bekommt einen Rahmen, der rote Punkt ist darunter → Linien zwischen Nachbarn,
  die kommen und gehen (Muster, die die Maschine selbst zieht).
- Alle Zitate von Station 8 sind am heruntergeladenen Text gegengeprüft (BVerfG 2006 Rn. 8, 10, 28 bis 30; BVerfG 2023 Rn. 93, 100;
  Steyerl; DWDS «Raster»). Kracauer nur sinngemäss, weil nur die englische Übersetzung gelesen ist.

## Dritte Fassung (13.12.2026)

- Christian: «titelschriften ok, der text bitte in einem moderneren stil, aber nicht geist». Lesetext jetzt in Hanken Grotesk
  (variabel 300 bis 600, normal und kursiv; die Schrift der Adresse in den Reels, SIL Open Font License, von Google Fonts geholt,
  noch nicht im Repo). Newsreader ist aus der Probe entfernt. Zitate aus Quellen stehen in Bodoni kursiv, Christians eigener Satz
  in Hanken mit rotem Strich: So sieht man die drei Stimmen auch an der Schrift.
- Station 6 «Roman» (Szene 5 in `szenen.js`): Die Kachel zieht sich in den roten Punkt zusammen, der läuft und eine Linie zieht
  (Torusknoten 3,7 aus Reel 23); jede Runde färbt die Linie neu; am Schluss zerfällt sie in Punkte, die auf ein Raster fallen.
  Text nach Luhmann (Christians Entscheid: auf Luhmanns Linie), Stellen aus `docs/muster.md` Abschnitt 4; dazu TLFi und Pfeifer
  zu «motif» und «Motiv», am heruntergeladenen Text gegengeprüft. Christians Satz zur biografischen Erzählform steht wörtlich,
  samt Tippfehlern, bis er eine andere Fassung gibt.

## Vierte Fassung (13.12.2026)

- Christian: «zuoberst würde ich schreiben. Das Wort heisst: zeigen.» So steht es jetzt unter dem Titel (sein Satz, wörtlich).
- Station 7 «Maschine» (Szene 6 in `szenen.js`), Tafel «Erkennen · la reconnaissance»: eine Reihe gezeigter Stücke, jedes etwas anders →
  übereinandergelegt tritt hervor, was ihnen gemeinsam ist → nur noch Rauschen, und die Figur erscheint trotzdem darin (Apophänie).
- Quellen, alle am 13.12.2026 im Volltext gelesen und die Zitate gegengeprüft: Lovelace 1843 (Scientific Memoirs 3, Note A, S. 696);
  Rosenblatt, Principles of Neurodynamics (Bericht vom 16. März 1961, archive.org `DTIC_AD0256582`: Vorwort mit der Schlagzeile von 1958
  und «A perceptron is first and foremost a brain model, not an invention for pattern recognition»; Einleitung zum geschlossenen Versuch
  mit «reinforcement»); DWDS «Mustererkennung» (2023) und «Muster» (1974); Steyerl 2016; Bender, Gebru, McMillan-Major, Mitchell 2021
  (archive.org `stochastic-parrots-3442188.3445922`, Abschnitt 6.1).
- Nicht lesbar: Selfridge, «Pandemonium» (Mechanisation of Thought Processes, bei archive.org nur zur Ausleihe); darum fehlt er.
  Die Gegenposition zu den «stochastic parrots» ist noch aus keiner gelesenen Quelle belegt und steht so in den Quellen der Station.

## Fünfte Fassung (13.12.2026): Scrollen

Christian: «Auf dem Handy klappte das scrollen nicht». Bis dahin lief die Seite in einem eigenen, festen Rollbereich (`#rolle`, mit
Maske), und `html`/`body` waren gesperrt. Im unsichtbaren Chromium mit Berührung (Pixel 7, `wisch.js`) scrollten beide Fassungen;
der Fehler liess sich nicht nachstellen. Vermutung: Der maskierte Rollbereich wird in der App nicht im schnellen Weg gescrollt und
bleibt hängen, solange das Lichtbild den Hauptfaden belegt. Lehre für die echte Seite: nie einen eigenen Rollbereich für die ganze
Seite bauen, die Seite scrollt als Dokument. Die Bühne ist jetzt ein festes Element über der oberen Hälfte (`pointer-events: none`),
der Text läuft darunter durch. Nebenbei rechnet das Lichtbild am Handy nur noch die halbe Fläche.

## Sechste Fassung (13.12.2026)

- Christian: «handy scrolling geht». Die Lehre steht in `CLAUDE.md` (nie die ganze Seite in einen eigenen festen Rollbereich legen).
- Christian zum Schlusstext («Hier endet die Probe … Die Texte sind ein Vorschlag von Claude …»): «das brauchts nicht explizit».
  Der Fuss ist entfernt; die Seite endet mit dem Werkzeug. Dass die Texte Vorschläge von Claude sind, steht weiter hier und in `docs/muster.md`.
- Station 9 «Welt» (Szene 7 in `szenen.js`), Tafel «Wandern · le voyage»: Ein Motiv wandert einen Weg entlang und bleibt an neun Halten
  als Abdruck liegen, jedes Mal etwas anders und in anderer Farbe → die Abdrücke legen sich auf eine Tafel (Jones) → ein roter Faden
  zieht in der Reihenfolge der Reise durch die Tafel (Riegl).
- Quellen, am 13.12.2026 im Volltext gelesen und die Zitate gegengeprüft: Pfeifer im DWDS zu Damast, Musselin, Kattun, Batik; DWDS «Paisley»;
  Matthew Blair, The Paisley Shawl (1904, archive.org `paisleyshawlmenw00blairich`); TLFi «cachemire»; Owen Jones (Ausgabe 1868, Vorwort
  und Kap. I); Riegl, Stilfragen (Einleitung, Kap. IV). Mahlangu aus Reel 23, hier nicht neu nachgelesen.
- Bewusst leer: «Wem gehört ein Muster?» (Bulun Bulun, Mexiko 2022, Maasai u. a.) ist nur aus Suchtreffern bekannt und steht auf der Seite
  als offene Lücke. Ebenso fehlen Wax Print, Pattern and Decoration und die Theorie der «global art»: nichts davon ist gelesen.

## Siebte Fassung (13.12.2026): Station 4

- Station 4 «Webstuhl» (Szene 8 in `szenen.js`), Tafel «Rapport · le rapport»: Die Kachel wird auf Punktpapier übertragen (24 × 24 Quadrate) →
  die Quadrate werden Löcher einer Karte, ein roter Punkt liest Zeile um Zeile → darunter wächst der Stoff, drei Rapporte nebeneinander.
- Quellen, am 13.12.2026 gelesen und gegengeprüft: Pfeifer im DWDS zu Patrone, Schablone, Rapport; Grimm, MODELBUCH (Egenolff 1527) und
  MUSTER 2b; Blair 1904, Kap. IV und V (Punktpapier, 150 000 Schussfäden, Jacquard «first shown in 1801», Zugjunge «rarely employed after
  1850»); Menabrea, übersetzt von Lovelace 1843; Designgesetz vom 5. Oktober 2001, in Kraft seit 1. Juli 2002 (Art. 1, Art. 52, Anhang).
- Bewusst leer: St. Gallen, Indiennes, Zürcher Seide (das Historische Lexikon der Schweiz war nicht lesbar).
- Christian, während des Baus: «man könnte die seite auch mit ornament.cloud schriften und farben machen (hell und dunkel)».

## Achte Fassung (13.12.2026): zweites Kleid

Auf Christians Satz «man könnte die seite auch mit ornament.cloud schriften und farben machen (hell und dunkel)» hat die Probe oben links
einen Umschalter mit drei Kleidern (gemerkt im Gerät unter `muster-kleid`):

- **Reel** (wie bisher): Licht auf warmem, dunklem Grund; Bodoni, Barlow Condensed, Hanken Grotesk; roter Faden.
- **Hell** und **Dunkel**: Schriften und Farben des Neubaus (`b/b.css`): Papier und Tinte in echter Umkehr, Instrument Sans für Titel und
  Text, Newsreader für Zitate und Glossen, ein einziger Akzent, der Faden (`#1d3fd6` hell, `#8fb0ff` dunkel). Linksbündig, Titel ohne Versalien.
- Das Bild wird in diesen Kleidern zur Zeichnung in Tinte: `makeLK(…, kleid)` in `licht.js` rechnet denselben Lichtpuffer, setzt aber
  Tinte auf Papier; was die Szenen rot zeichnen, bekommt die Fadenfarbe. Die übrigen Farben der Szenen fallen in Tinte zusammen.
- `kleid.js PORT kleid breite hoehe y…` macht Bildschirmfotos in einem Kleid.

Welches Kleid die Seite bekommt, hat Christian noch nicht entschieden.

## Neunte Fassung (13.12.2026): Flieder und Nachtblau

Christian zur achten Fassung: «also die hintergrund farbe bei hell/dunkel scheint mir nicht wie ornament.cloud. in den animationen dürfen
gerne etwas lichter drin sein wie im reel», dann «ich denke ornament.cloud zeigt nachtblau oder ein helles lila?», «lavendel ists glaube ich».

- Der Fehler: Die achte Fassung nahm Weiss und Schwarz aus dem Arbeitszweig. Auf `main` gelten seit 8.12.2026 Flieder mit nachtblauer
  Schrift (hell) und Nachtblau (dunkel). Lehre in `CLAUDE.md`: Farben und Schriften immer aus `origin/main` lesen.
- Jetzt, Werte aus `origin/main:b/b.css`: hell Papier `#e9e2f7`, Tinte `#121b30`, Grau `#575571`, Linie `#cdc2e4`, Faden `#3a3fc8`;
  dunkel Papier `#121b30`, Tinte `#eeeae2`, Grau `#a7abb5`, Linie `#323d58`, Faden `#9fb8ff`.
- Lichter im Bild (`tinte()` in `licht.js`): Was die Szenen rot zeichnen (Punkt, Faden), leuchtet in der Fadenfarbe mit Hof. Was sie golden
  zeichnen (jede zweite Linie), wird hell zu Linien in Fadenblau (zweifarbige Zeichnung) und dunkel zu warmen Lichtern wie im Reel.
- Verworfen, nicht veröffentlicht: eine Zwischenfassung mit einem Farbfeld je Station (Tannengrün, Papier, Rot, Senf, Rosa, Himmel, Tinte,
  Sand, Flieder wie die Kapitel der Startseite). Sie entstand, bevor klar war, dass Christian Flieder und Nachtblau meinte.

## Zehnte Fassung (13.12.2026): Station 5, mehr Licht auf Flieder

- Christian: «ja bei flieder dürfens noch etwas mehr lichter sien». Im hellen Kleid ist jede zweite Linie jetzt ein warmes Licht
  (`gold: [.96, .66, .3]`, `kg: .9`), und der Hof hellt das Papier auf (`addiert: true`, Verbund `lighter`) statt nur darüberzuliegen.
- Station 5 «Lehre» (Szene 9 in `szenen.js`), Tafel «Grammatik · la grammaire»: Aus einem Achtel der Kachel wird durch Spiegeln, Drehen
  und Verschieben die Fläche; die Achsen stehen als dünne Linien da. Dann ein Feld von Lichtpunkten, das sich selbst ordnet
  (Reaktion und Diffusion nach Gray und Scott, 48 × 48, in kleinen Portionen vorgerechnet, damit die Seite nicht stockt).
- Quellen, gelesen und gegengeprüft: Owen Jones (Ausgabe 1868), Vorwort und Proposition 8 und 10; Riegl, Stilfragen, Einleitung;
  Turing 1952, Zusammenfassung; Luhmann, Kunst der Gesellschaft, S. 195, Anm. 41 (aus Christians PDF).
- Offen und so auf der Seite gekennzeichnet: die siebzehn Symmetriegruppen der Ebene (nur aus dem Gedächtnis). Das bewegte Feld rechnet
  nicht Turings eigene Gleichungen; auch das steht in den Quellen der Station.
- Damit fehlt von den zehn Stationen des Konzepts nur noch Station 1 (Hand).

## Elfte Fassung (13.12.2026): Station 1, alle zehn Stationen

- Christian zum Licht im hellen Kleid: «llicht sieht sehr gut aus».
- Station 1 «Hand» (Szene 10 in `szenen.js`), Tafel «Geste · le geste»: Striche, einer nach dem andern, erst in einer, dann in der
  anderen Richtung (ritzen) → acht Kettbänder, durch die Schuss um Schuss läuft, abwechselnd hell und golden (flechten) → sechs breite
  Bahnen auf dem Boden und darunter Wurzeln, die sich verzweigen (Christians Startbild «streifen und wurzeln» aus Reel 23).
- Christians Sätze stehen wörtlich: «ja, und vielleicht geht es eben auch zurück auf die geste...» und «Muster als Geste: Spur des
  Körpers, Rhythmus.»
- Quellen, gelesen und gegengeprüft: Semper, Der Stil, Bd. 1 (1860), Viertes Hauptstück (Flechten, Halme, «Urkunst»); Riegl, Stilfragen,
  Kap. I («Kunstwollen … die technischen Schranken zu brechen»); Luhmann, «Die Autopoiesis des Bewußtseins», S. 404 (aus Christians Scan).
  Kngwarreye aus Reel 23, nicht neu nachgelesen.
- Offen und so gekennzeichnet: die ältesten Ritzungen (Trinil, Blombos, Diepkloof) sind nur aus Suchtreffern bekannt; die Seite nennt
  darum keine Zahlen und Namen. Leroi-Gourhan und Flusser zur Geste sind nicht gelesen und kommen nicht vor.
- Stand: Auftakt, Stationen 1 bis 9 (ohne eigene Station 0 und 10 heisst das: Hand, Markt, Heer, Webstuhl, Lehre, Roman, Maschine, Raster,
  Welt) und das Werkzeug «Abweichung». Drei Kleider. Nichts davon liegt auf ornament.cloud.

## Zwölfte Fassung (13.12.2026): Werkzeug «Spur»

- Christian: «weiter mit dem Werkzeug Spur (haben wir genug zur kulturgeschichte des musters weltweit?)».
- Werkzeug «Spur» (Szene 11 in `szenen.js`, Abschnitt nach Station 1): ein Zeichenfeld (`#feld`, eine Zelle des Musters, `touch-action: none`)
  und vier Regeln auf dem Quadratgitter: Verschieben, Spiegeln (zwei Achsen), Drehen (Vierteldrehungen), Alles (acht Bilder je Zelle).
  Das Bild darüber wiederholt die Striche in 4 × 4 Zellen. «Leeren» und «Bild mitnehmen» (PNG 1080 × 1350).
  Die Seite scrollt überall ausser im Feld selbst; `spur.js PORT` prüft das mit Berührung (Pixel 7).
- Bewusst nur vier Regeln und kein Satz über «17 Symmetrien»: dazu ist nichts gelesen.
- Antwort auf Christians Frage: Nein, zur Kulturgeschichte weltweit ist zu wenig da. Gelesen sind fast nur europäische Stimmen
  (Grimm, Jones, Semper, Riegl, Luhmann, Blair über Kaschmir); aus anderen Weltgegenden stehen nur die Stoffnamen, Paisley und die zwei
  Malerinnen aus Reel 23 auf der Seite. Vorschlag von Claude: Station 9 aus Sammlungsstücken bauen, über die offenen Schnittstellen der
  Museen, die in der Umgebung schon freigegeben sind (Met, Art Institute of Chicago, Cleveland, Smithsonian, Rijksmuseum, Wellcome,
  Europeana): je Stück Titel, Kultur, Zeit, Material und ein gemeinfreies Bild, alles am Datensatz belegbar.

## Dreizehnte Fassung (13.12.2026): Station 9 mit Sammlungsstücken

- Christian zur Auswahlseite (`docs/muster/stuecke/`): «Empfehlung nehmen». Dreizehn Stücke stehen jetzt in Station 9, nach Alter geordnet
  (`docs/muster/stuecke/reihe.json`): Ägypten, Griechenland, Iran, Anden, Türkei, Indien, Java, Japan, Ghana, Fidschi, Nordamerika,
  Schottland, Kongo. Zwölf aus dem Metropolitan Museum, der Sarong aus Cleveland. Die Bilder (`met-….jpg`, `cma-….jpg`) liegen nur in der
  Vorschau, nicht im Repo.
- Unter jedem Bild: Halt, Land, Zeit (aus dem Englischen übertragen), Kurztitel, was man sieht (Beschreibung von Claude), Haus mit
  Inventarnummer und Erwerb (unverändert aus dem Datensatz).
- Das Bild geht mit: `S.welt.U` (in `seite.html` aus der Lage der dreizehn `figure.stueck` berechnet) sagt Szene 7, an welchem Halt gelesen
  wird; das Motiv legt dort seinen Abdruck. Nach dem letzten Stück (`S.welt.P`) kommen die dreizehn Abdrücke auf die Tafel, der Faden zieht durch.
- Der Text sagt ausdrücklich: Die Reihe behauptet nicht, dass ein Stück vom andern weiss; alle liegen in New York oder Cleveland, die
  Angaben sind die des Museums. Die Paisley-Stelle steht jetzt zwischen dem Schal aus Indien (Halt 6) und dem aus Schottland (Halt 12).
- `welt.js PORT` macht Bildschirmfotos an den Halten und an der Tafel.

## Vierzehnte Fassung (13.12.2026): zwanzig Halte

- Christian zur zweiten Runde der Auswahl: «Empfehlung nehmen». Dazu kommen 27 (Krug, China), 30 (Schild, Queensland), 32 (Stempel,
  Mexiko), 34 (Wandfeld, Kairo), 40 (Taschentuch, Schweiz), 41 (Perlen, Südafrika), 42 (Chilkat-Decke). Station 9 hat jetzt zwanzig Halte,
  nach Alter geordnet (`docs/muster/stuecke/reihe.json`): 16 aus dem Metropolitan Museum, 4 aus Cleveland.
- `docs/muster/stuecke/welt_bauen.py` schreibt die Reihe in die Seite (Bilder, Bildzeilen, Paisley zwischen dem Schal aus Indien, Halt 9,
  und dem aus Schottland, Halt 16) und führt Zahlwörter und Quellenzeile nach.
- Szene 7: zwanzig Abdrücke, Tafel fünf mal vier.
- Smithsonian: Christian fragt, wo er sich anmelden soll. Antwort: api.data.gov/signup; den Schlüssel nie in den Chat, sondern über
  das sichere Formular der Sitzung (Kopfzeile `X-Api-Key` für `api.si.edu`).

## Fünfzehnte Fassung (13.12.2026): Stücke aus dem Smithsonian in vier Stationen

- Christian zur dritten Runde der Auswahl: «Empfehlung nehmen, in die passenden Stationen». Elf Stücke (45, 47, 48, 49, 51, 53, 55, 57,
  58, 60, 63 in `docs/muster/stuecke/auswahl.json`), alle Bilder vom Museum als CC0 freigegeben.
- **Hand:** Stopfmustertuch von 1811 (Niederlande), mit der Bedeutungsangabe «Mustertuch» aus dem DWDS (gelesen am 13.12.2026).
- **Markt:** Musterbuch eines Handelsreisenden (Manchester 1784) vor dem Grimm, mit der Bedeutung 2 von «Musterbuch» aus dem DWDS;
  Rezeptbuch eines Färbers (USA, 1885–86) nach dem Grimm.
- **Webstuhl:** Patrone aus Lyon (1710–30) nach dem Modelbuch; gewebtes Bildnis von Jacquard (Carquillat, Mitte 19. Jh.) nach 1801.
- **Welt:** fünf neue Halte, jetzt 25, nach Alter geordnet: Quilt aus Alabama (Halt 10), Gaze aus China, Stickmustertuch aus Mexiko,
  Kente von Nana Tiko, Klöppelspitze aus Appenzell. Der Schal-Entwurf «Frankreich; Schottland» steht ohne Halt in der Paisley-Stelle.
  16 Stücke aus dem Metropolitan Museum, 4 aus Cleveland, 5 und der Entwurf aus drei Häusern der Smithsonian Institution.
- Stücke ausserhalb der Reihe sind `figure.stueck.beleg` (ohne `data-halt`); die Seite zählt als Halte nur `figure.stueck[data-halt]`.
  Szene 7: 25 Abdrücke, Tafel fünf mal fünf (Abstand 190 statt 212), der Weg ist länger, damit die Abdrücke nicht übereinander liegen.
- Bauen: `docs/muster/stuecke/stationen_bauen.py` (Hand, Markt, Webstuhl; läuft nur einmal) und `welt_bauen.py` (Station 9).
- Die Sätze zu den Stücken sind ein Vorschlag von Claude. Was im Datensatz steht (Zahl der Proben, Masse, Namen, Technik), ist von
  dort übernommen; was man sieht, hat Claude am Bild beschrieben. Bei der Patrone nennt das Museum Claude Seraucourt als «Print
  Maker»; dass die Radierung das Raster ist, steht dort nicht und steht darum auch nicht auf der Seite.
- Geprüft im unsichtbaren Browser: keine Fehler, alle Bilder laden, Wischen scrollt, Rechenzeit unverändert (Handy 4 ms, gedrosselt
  12–26 ms auf Stufe 3, breit 8 ms); Bildschirmfotos der sechs Belege, von fünf Halten, Tafel und Faden, auch in Flieder und Nachtblau
  (`welt.js PORT`, `kl2.js PORT`). Nicht geprüft: ein echtes Telefon.

## Sechzehnte Fassung (13.12.2026): Werkzeug Webstuhl

- Christian: «weiter mit dem Werkzeug Webstuhl». Neuer Abschnitt `#weben` nach Station 4, in der Schiene «W», Szene 12.
- Ein Kartenfeld (zwölf Karten zu zwölf Stellen): Löcher tippen oder mit dem Finger ziehen. Vorlagen Raute, Köper, Leinwand; Leeren;
  Bild mitnehmen. Im Bild steht das Tuch (36 Reihen, drei Rapporte nebeneinander); ein roter Punkt schreibt Reihe um Reihe, eine Karte je
  Schuss, und beginnt unten angekommen wieder oben. Wer die Karten ändert, sieht es ab der Reihe, die gerade entsteht. Ein roter Punkt
  am Rand des Feldes zeigt, welche Karte gelesen wird.
- Welche Fäden die Karte hebt, folgt der gelesenen Quelle (Menabrea 1843, in Taylor's Scientific Memoirs, Bd. 3): Die geschlossene
  Karte nimmt den Stab mit und hebt den Faden; durch ein Loch geht der Stab, der Faden bleibt liegen. Das steht als Satz unter dem
  Werkzeug. Im Bild: gehobene Kette golden und senkrecht, sonst der Schuss quer. «métier à tisser» nach dem TLFi (Artikel jacquard).
- Erste Fassung liess das Tuch laufen; mit dem Nachleuchten verschmierten die Reihen. Darum steht das Tuch jetzt still.
- Ruhige Fassung (`prefers-reduced-motion`) und «Bild mitnehmen»: das fertige Tuch aus den Karten, ohne Lauf (`S.still`).
- **Fehler behoben:** Die Bilder der Sammlungsstücke laden erst beim Näherkommen und hatten keine Masse. Die Seite wuchs beim Laden,
  ein Sprung über die Schiene landete an der falschen Stelle (im Test lag das Kartenfeld 400 px unter dem Bildschirm). Jedes Bild hat
  jetzt Breite, Höhe und eine feste Anzeigegrösse (`docs/muster/stuecke/bildmasse.py`, nach jedem Bau der Stücke laufen lassen).
- Geprüft im unsichtbaren Browser (`web.js PORT`, `sprung.js PORT`): Tipp setzt ein Loch, ein schräger Zug setzt zwölf, die Seite
  bleibt dabei stehen; Vorlagen, Leeren und Bild mitnehmen gehen; Rechenzeit Handy 5 ms, vierfach gedrosselt 17 ms, breit 9 ms;
  Sprünge zu vier Zielen landen bei 0 und bleiben dort. Bildschirmfotos in allen drei Kleidern. Nicht geprüft: ein echtes Telefon.
- Der Text des Werkzeugs ist ein Vorschlag von Claude.

## Siebzehnte Fassung (13.12.2026): Werkzeug Wachstum

- Christian: «weiter mit dem Werkzeug Wachstum». Neuer Abschnitt `#wachsen` nach Station 5, Szene 13. In der Schiene heissen die
  Werkzeuge jetzt «We» (Webstuhl) und «Wa» (Wachstum).
- Reaktion und Diffusion nach Gray und Scott, live gerechnet auf 64 × 64 Zellen (Rand an Rand geschlossen), rund 420 Schritte je Sekunde.
  Zwei Regler: Zufuhr (F, 0.014 bis 0.062) und Abbau (k, 0.047 bis 0.067). Drei Knöpfe säen neu: Flecken (0.030 / 0.061), Streifen
  (0.054 / 0.065), Labyrinth (0.046 / 0.063); dazu «Neu säen» und «Bild mitnehmen».
- Die Zahlen der Knöpfe sind ausprobiert, nicht aus einer Quelle: eine Übersicht von 13 × 9 Paaren, je 7000 Schritte, in Python
  gerechnet und angesehen. Die Namen sind nach dem Augenschein gewählt; das steht so unter dem Werkzeug.
- Befund beim Bauen: Ein Sprung der Zahlen löscht das Feld oft aus (Flecken → Streifen, Labyrinth → Flecken). Darum gleiten die Zahlen
  zum Ziel der Regler (F höchstens 2.5e-5, k höchstens 1e-5 je Schritt); alle zwölf Übergänge zwischen vier Lagen überleben so
  (in Python nachgerechnet). Und: Dieselben Zahlen geben nicht dasselbe Bild. Flecken bleiben bei den Zahlen der Streifen Flecken;
  frisch gesät werden es Streifen. Der Satz dazu steht unter dem Werkzeug.
- Meldungen: «Erloschen» (nichts mehr da) und «Gleichmässig» (der Stoff füllt alles). Wer dann einen Regler bewegt, sät von selbst neu.
- Dass das Modell von Gray und Scott stammt, steht aus dem Gedächtnis; die Seite sagt das. Turing 1952 ist bei Station 5 belegt.
- Ruhige Fassung: Das Feld wird nach jeder Änderung auf Vorrat gerechnet (3500 Schritte) und steht dann.
- Geprüft im unsichtbaren Browser (`wachs.js PORT`): Start, drei Vorlagen, Regler von Labyrinth zu Flecken und zu Streifen, beide
  Meldungen, Neu säen, Bild mitnehmen; ein Fingerzug am Regler verschiebt die Seite nicht; Rechenzeit Handy 4–5 ms, vierfach
  gedrosselt 24 ms, breit 8 ms. Bildschirmfotos in allen drei Kleidern. Nicht geprüft: ein echtes Telefon.
- Der Text des Werkzeugs ist ein Vorschlag von Claude.

## Achtzehnte Fassung (13.12.2026): Werkzeug «Was sieht die Maschine?»

- Christian: «weiter mit dem Werkzeug Was sieht die Maschine?». Neuer Abschnitt `#sehen` nach Station 7, in der Schiene «M», Szene 14.
- Die Maschine ist bewusst klein und durchschaubar (Entscheid von Claude, kein fremdes Modell, nichts wird geladen): Von fünf Formen
  (Kreis, Kreuz, Dreieck, Streifen, Zickzack) erzeugt die Seite je 150 verwackelte Beispiele und merkt sich je den Durchschnitt.
  Eine Zeichnung wird zurechtgerückt (Rahmen um die Striche), auf 16 × 16 Felder gerastert und mit den fünf Durchschnitten
  verglichen (Korrelation); über der Schwelle 0.42 gilt die vorderste Form als erkannt, sonst «nichts».
- Im Bild: das Raster der Maschine. Golden, was für ihre Antwort spricht; blass, was sie erwartet hätte; die Störpunkte in der
  Farbe des Fadens. Im Text: das Urteil in einem Satz und fünf Balken mit Schwelle.
- Stören: «Gezielt» setzt je Tipp zwei Punkte dorthin, wo sie den Vorsprung der erkannten Form am meisten verkleinern; «Zufällig»
  setzt vier irgendwohin. Die Störung liegt im Raster der Maschine; das Zeichenfeld zeigt sie an der Stelle, die dazu gehört, und
  gestrichelt den Ausschnitt, den die Maschine sieht.
- Nachgerechnet (`ms_test.js`, Node): je 400 neue Beispiele, davon richtig 385, 381, 398, 368, 400. Ein Quadrat und ein liegendes
  Kreuz erkennt sie nicht (nie gezeigt); eine Raute hält sie für einen Kreis. In 6 bis 48 zufälligen Punkten sah sie bei dieser
  Schwelle in 1600 Versuchen nie etwas: Apophänie zeigt dieses Werkzeug also nicht. Gezielt genügen im Mittel 7 bis 14 Störpunkte,
  zufällig braucht es 21 bis 53.
- Zuerst war ein Quadrat statt der Streifen dabei: 143 von 400 Quadraten galten als Kreis. Darum Streifen.
- Geprüft im unsichtbaren Browser (`sicht.js PORT`): mit dem Finger gezeichnet Dreieck, Quadrat (nichts), Kreuz, liegendes Kreuz
  (nichts), Streifen, Zickzack; Dreieck gezielt gestört kippt nach 16 Punkten zu «Streifen», zufällig nach 48 zu «nichts»; die Seite
  bleibt beim Zeichnen stehen; Leeren, Störung weg, Bild mitnehmen gehen; Rechenzeit Handy 4 ms, vierfach gedrosselt 16 ms, breit
  10 ms. Bildschirmfotos in allen drei Kleidern. Nicht geprüft: ein echtes Telefon, echte Handzeichnungen.
- Die Texte des Werkzeugs sind ein Vorschlag von Claude. Möglich als nächster Schritt: ein Regler für die Schwelle (je tiefer,
  desto eher sieht sie etwas im Rauschen).

## Neunzehnte Fassung (13.12.2026): Werkzeug «Von Hand zu Hand» (im Konzept «Wandern»)

- Christian: «weiter mit dem Werkzeug Wandern». Neuer Abschnitt `#wandern` nach Station 9, in der Schiene «Wn», Szene 15. Damit sind alle
  sechs Werkzeuge des Konzepts gebaut: Spur, Webstuhl, Wachstum, Was sieht die Maschine?, Von Hand zu Hand, Abweichung.
- Der Titel heisst «Von Hand zu Hand» (de main en main), weil Station 9 schon «Wandern» heisst (Entscheid von Claude, offen).
- Ein Motiv wird von Halt zu Halt kopiert, immer von der letzten Kopie; zwölf Halte in Schlangenlinie, der rote Faden verbindet sie.
  Drei Arten, je ein Knopf: «Von Hand» (die Linie verwackelt in weichen Wellen, Ecken runden sich, das Ganze dreht und dehnt sich um
  ein Weniges), «Gedruckt» (seitenverkehrt), «Gewebt» (die Linie muss auf ein Raster von 0.2, Stufen statt Schrägen). Die Reise zum
  nächsten Halt wird als Verwandlung gezeichnet (jede Kopie hat gleich viele Punkte je Strich wie die vorige).
- Es wandert die Kachel vom Anfang der Seite; «Spur holen» nimmt stattdessen die Striche aus dem Werkzeug Spur (höchstens acht).
  «Von vorn» beginnt mit demselben Motiv neu. Nach zwölf Halten sind die drei Knöpfe gesperrt.
- Was das Werkzeug nicht behauptet: Die drei Arten sind Regeln dieser Seite, stark vereinfacht; sie stehen für keine Werkstatt und
  keinen Ort. Im Konzept standen «Paisley, Wax Print» als Beispiele; dazu ist nichts Neues gelesen, darum nennt das Werkzeug sie nicht.
  Der Bezug zur Seite ist Blair bei Station 9 (was mit der Nadel entstand, kommt vom Webstuhl) und das Punktpapier bei Station 4.
- Geprüft im unsichtbaren Browser (`wand.js PORT`): Start, Reise, zwölf Halte, Sperre, Von vorn, Spur holen, Bild mitnehmen;
  Rechenzeit Handy 4–5 ms, vierfach gedrosselt 18 ms, breit 8 ms; alle sieben Sprünge über die Schiene landen bei 0. Die Tests der
  anderen Werkzeuge und der Stationen laufen weiter. Bildschirmfotos in allen drei Kleidern. Nicht geprüft: ein echtes Telefon.
- Die Texte des Werkzeugs sind ein Vorschlag von Claude.

## Zwanzigste Fassung (13.12.2026): nur noch dunkel und hell

- Christian zur offenen Frage, welches Kleid die Seite bekommt: «Gut, dann der Reihe nach: dunkel/hell». Das Kleid «Reel» ist nicht
  mehr wählbar. Die Seite trägt Nachtblau oder Flieder wie ornament.cloud.
- Schalter und Verhalten wie im Neubau (aus `origin/main` gelesen, `b/thema.js` und `b/b.css`): Dunkel ist der Standard, unabhängig
  vom Gerät; ein runder Knopf oben links wechselt; die Wahl bleibt unter demselben Schlüssel `ornament-thema` im Browser. Das
  Kleid wird schon im Kopf gesetzt, damit nichts aufblitzt; `theme-color` geht mit.
- Die Regeln des Reel-Kleids stehen noch im Stylesheet, weil hell und dunkel sie überschreiben. Beim Bau der richtigen Seite fallen
  sie weg, ebenso die drei Schriften der Reels (Bodoni, Barlow, Hanken); geladen werden sie schon jetzt nicht mehr.
- Die Namen der mitgenommenen Bilder enden jetzt immer auf `-dunkel` oder `-hell`.
- Geprüft (`thema.js PORT`): Start dunkel, Tipp macht hell, nach dem Neuladen bleibt hell, Tipp zurück; Bildschirmfotos von Anfang,
  Markt, Webstuhl und Welt in beiden; die übrigen Tests laufen weiter (ihr Kleidwechsel geht jetzt über den Schalter).
- Offen bleiben: Abnahme der Texte, Schalter für die drei Lesarten, Regler für die Schwelle der Maschine.

## Einundzwanzigste Fassung (13.12.2026): Schalter für die drei Lesarten

- Christian: «weiter mit dem Schalter für die drei Lesarten». Grundlage: sein Entscheid vom 13.12.2026 («ja, unbedingt, auch mit allen
  implikationen: Drei Lesarten, die sich nicht decken», `docs/muster.md` Abschnitt 7) und der Satz im Konzept: Die Lesarten sind die
  Frage an jeder Station; ein Schalter am Rand wechselt sie.
- Drei Orte, ein Schalter: am Rand oben links (immer da), am Anfang der Seite (mit je einer Zeile zu Geste, Code, Form) und an jeder
  der neun Stationen vor der Schlussfrage. Jeder Knopf schaltet alle. Die Wahl wird nicht gespeichert; die Seite beginnt mit «Form».
- **Das Bild folgt** (`licht.js`, `LK.lesart`): Form = wie gezeichnet. Geste = jede Linie schwankt langsam wie von Hand gezogen und
  leuchtet länger nach. Code = jeder Punkt fällt auf den Knoten eines Rasters. Das gilt für alle Szenen und Werkzeuge, auch für
  «Bild mitnehmen» (der Dateiname trägt die Lesart).
- **Der Text folgt:** an jeder Station ein Absatz je Lesart, 27 kurze Absätze, alle von Claude (Quelle der Texte:
  `lesarten.json`). Sie deuten nur, was an der Station schon steht, und führen keine neuen Tatsachen ein. Die drei Absätze liegen
  übereinander und nehmen den Platz des längsten ein, damit die Seite beim Umschalten nicht springt (gemessen: Lage unverändert).
- Die drei Zeilen am Anfang («Spur des Körpers, Rhythmus», «lesbar nur für Eingeweihte», «ein Spiel von Wiederholung und Abweichung»)
  stehen so in Christians Nachricht vom 13.12.2026; er hat dort Claudes Vorschlag aus den Notizen übernommen und bestätigt.
- Geprüft (`lesart.js PORT`, `le2.js PORT`): alle elf Schalter gehen gemeinsam, je Station ist genau ein Absatz sichtbar, kein
  Sprung beim Wechsel; Rechenzeit Handy 5–9 ms in allen drei Lesarten, vierfach gedrosselt 26–41 ms auf Stufe 3; Bildschirmfotos
  dunkel, hell und breit. Nicht geprüft: ein echtes Telefon.
- Offen: Abnahme aller Texte (jetzt auch der 27 Absätze), Regler für die Schwelle der Maschine.

## Dreiundzwanzigste Fassung (13.12.2026): die Probe wird die Seite `/muster/`

- Christian: «ja, als Pull Request vorbereiten». Die Probe liegt jetzt als eigenständige Seite im Ordner `muster/` der Website:
  `muster/index.html` (Quelle, von Hand gepflegt), `licht.js`, `szenen.js`, `schrift/` (Instrument Sans, Newsreader), `bilder/`
  (31 Sammlungsstücke als WebP, lange Kante höchstens 1000, zusammen 2.8 MB), `og-muster.jpg` (Vorschaukarte 1200 × 630).
  `seite.html`, `licht.js` und `szenen.js` sind aus diesem Ordner dorthin gezogen; hier bleiben das Protokoll und die Prüfskripte.
- Sichtbarkeit: `direktlink` (Vorgabe des Skills `neue-seite` im Zweifel; die Texte sind nicht abgenommen): `noindex`, kein canonical,
  nicht in der Sitemap, nirgends verlinkt. Register `src/register.json` (Eintrag `muster`, mit «wartet»), Cockpit neu gebaut.
- Kopf: Titel, Beschreibung, Vorschaukarte, Besuchszählung, Symbol wie im Neubau. Oben führt «ornament.cloud» zur Startseite.
- Entfernt: die Schriftregeln der Reels (Bodoni, Barlow, Hanken; im Browser nachgesehen: geladen wurden nur Instrument Sans und
  Newsreader kursiv) und die Schnittstelle der Vorschau für «Bild mitnehmen» (jetzt ein gewöhnlicher Download).
- Tests: `tests/muster.test.mjs` (Kopf, Bilder mit Massen, Schiene und Szenen, 25 Halte, drei Lesarten, die Maschine);
  Ausnahme in `tests/navigation.test.mjs` (eigene Oberfläche). `docs/muster/reel23/index.html` heisst jetzt `seite.html`, weil der
  Sitemap-Test sie für eine Seite hielt. `npm test`: 668 von 668.
- Die Prüfskripte hier laufen gegen einen Server im Ordner `muster/` (`python3 -m http.server PORT`), aus einem Arbeitsordner mit
  Unterordner `bilder/`; die Meldung «404» kommt dann nur von der Besuchszählung, die an der Wurzel der Website liegt.
- Die Erzeuger in `docs/muster/stuecke/` (`welt_bauen.py`, `stationen_bauen.py`, `bildmasse.py`) schrieben in die Vorschau; für die
  Seite im Repo müssten ihre Pfade angepasst werden. Sie bleiben als Beleg, wie die Blöcke der Stücke entstanden sind.
- Nicht gemacht: englische oder chinesische Fassung (die Seite steht für sich, nicht im Neubau); kein Eintrag im Menü.

## Vierundzwanzigste Fassung (13.12.2026): 360 × 640

- Nach dem Zusammenführen mit `main` gilt die Regel vom 9.12.2026: Christians Handy ist 360 px breit, auch in 360 × 640 prüfen.
  Befund (`schmal.js PORT`, Server an der Wurzel des Repos): keine Überbreite, aber die Schiene mit sechzehn Einträgen reichte bis
  442 px und damit 110 px unter das Bild (333 px) in den Text. Jetzt misst sich die Höhe je Eintrag an der Schirmhöhe
  (`min(27px, 2.95vh)`); die Schiene endet bei 328 px.
- Auf niedrigen Schirmen (bis 720 px Höhe) sind die Werkzeuge enger gesetzt (kleinerer Titel, engere Knöpfe). Ganz auf einen Schirm
  passen in 360 × 640 nur «Von Hand zu Hand» und «Abweichung»; bei Spur, Webstuhl und Wachstum fehlen 70 bis 80 px, bei «Was sieht die
  Maschine?» 145 px. Dort scrollt man ein Stück; das Bild bleibt stehen.
- Geprüft: Bildschirmfotos von Anfang, allen sechs Werkzeugen und einem Sammlungsstück in 360 × 640, dunkel, dazu die Maschine hell;
  die übrigen Prüfungen (Sprünge, Webstuhl, Regler) laufen weiter.

## Fünfundzwanzigste Fassung (13.12.2026): live und verlinkt

- Christian: «live». PR 1038 ist gemergt, die Seite steht unter `ornament.cloud/muster/`.
- Christian danach: «gerne dann noch auf der ornament.cloud seite bei der theorie zuunterst linken». Die Seite «Theorie» des Neubaus
  führt die Musterseite jetzt als vierten und letzten Eintrag (`MUSTER` in `src/b/inhalt.mjs`, englisch in `inhalt.en.mjs`, chinesisch
  vorbereitet in `inhalt.zh.mjs`; eine chinesische Theorie-Seite gibt es nicht). Zeichen: das Raster. Register: `verlinkt`. Weiter noindex.

## Sechsundzwanzigste Fassung (13.12.2026): nur dunkel, Zitate oben weg

- Christian nach dem Live-Gang: «Bitte zurzeit nur die dunkle Version. Zitate von Christian Strickler oben weg».
- Nur dunkel: Der Schalter oben links ist entfernt, eine im Browser gespeicherte Wahl (`ornament-thema`) wird nicht mehr gelesen. Das helle
  Kleid bleibt in `KLEIDER` und im Stylesheet; `kleiden('hell')` im Skript der Seite holt es zurück. Der Schalter der Lesarten sitzt jetzt
  ganz oben links.
- Zitate: entfernt sind die drei oben, «Drei Lesarten, die sich nicht decken» am Anfang und die zwei in Station 1 («ja, und vielleicht
  geht es eben auch zurück auf die geste...», «Muster als Geste: Spur des Körpers, Rhythmus.»). **Geblieben** ist sein Satz in Station 6
  (biographische Erzählform), weil er nicht «oben» steht; Christian ist gefragt, ob auch er weg soll.
- Die drei Zeilen zu Geste, Code und Form am Anfang stehen weiter da, jetzt ohne Namen.
- Die Prüfskripte, die mit `button.thema` nach hell wechseln (`thema.js`, die Hell-Läufe in `web.js`, `wachs.js`, `sicht.js`, `wand.js`,
  `kl2.js`, `le2.js`), passen nicht mehr, solange es den Schalter nicht gibt. Neu: `nurdunkel.js PORT` (Server an der Wurzel des Repos).
- Geprüft in 360 × 640: Kleid dunkel auch mit gespeicherter Wahl «hell», kein Schalter, ein Zitat von Christian (Station 6), keine Fehler.

## Siebenundzwanzigste Fassung (13.12.2026): Bilder aus dem Smithsonian ohne Link

- Christian: «Die Links zum Smithsonian beim tippen auf die Bilder bitte rausnehmen». Die elf Bilder aus der Smithsonian Institution
  (Cooper Hewitt, National Museum of African Art, NMAAHC) sind kein Link mehr. Der Verweis auf das Museum in der Bildzeile darunter
  bleibt, ebenso die Einträge in den Quellen.
- Auf die Nachfrage zu den übrigen Museen: «Ja bitte die direktlinks zu den museen weg». Auch die zwanzig Bilder aus dem Metropolitan
  Museum und aus Cleveland sind kein Link mehr. Die Verweise in den 31 Bildzeilen und in den Quellen stehen noch; Christian ist gefragt,
  ob er auch sie meint.
- Christian liest Station 5 und fragt: «Welche Ebene kennt welche 17 Arten?». Der Satz war unklar. Neu (Vorschlag von Claude): «Ein Muster,
  das sich auf einer Fläche in zwei Richtungen wiederholt, hat eine von genau siebzehn Bauarten. Mehr Möglichkeiten, Verschieben, Drehen
  und Spiegeln zu verbinden, gibt es nicht. Das ist ein Satz der Mathematik. Das Werkzeug Spur zeigt vier der siebzehn.» Die vier sind
  die Regeln des Werkzeugs: nur verschieben (p1), spiegeln an zwei Achsen (pmm), Vierteldrehungen (p4), alles (p4m). Weiter aus dem
  Gedächtnis, ohne gelesene Quelle; das steht auf der Seite.
- Auf seinem Bildschirmfoto (Browser von Facebook) lagen die letzten Einträge der Schiene über dem Text: Die Höhe je Eintrag ist jetzt
  `min(27px, 2.7vh)` statt 2.95vh.
- Christian auf die Nachfrage: «ja, auch die Links unter den Bildern weg». Die 31 Bildzeilen nennen Museum und Inventarnummer jetzt
  ohne Link. Verweise auf die Museen stehen nur noch in den aufklappbaren Quellen (je Stück für die elf aus dem Smithsonian; für die
  zwanzig aus dem Metropolitan Museum und aus Cleveland nur die Sammelzeile bei Station 9, die Adressen stehen in
  `docs/muster/stuecke/auswahl.json`).
- Christian zu seinem Zitat in Station 6: «Bitte grammatikalisch korrigieren und verdoppelung von profilen weg». Vorher (wörtlich, so in
  `docs/muster.md` Abschnitt 1): «Also gerade diese Biographische Erzählform, die in Zeiten von Profile, Portfolios und Kompentenzprofilen
  einerseits überholt scheint, andererseits sich immer noch sehr fest in unseren allen Köpfen und Kommunikationen eingenistet hat...».
  Jetzt: «Also gerade diese biographische Erzählform, die in Zeiten von Profilen und Portfolios einerseits überholt scheint, sich
  andererseits immer noch sehr fest in unser aller Köpfen und Kommunikationen eingenistet hat …». Geblieben ist «Profilen», weil die
  Schlussfrage der Station vom Profil spricht; weggefallen ist «Kompetenzprofilen». Die Quellenzeile sagt, dass der Satz bereinigt ist.

## Achtundzwanzigste Fassung (13.12.2026): Christian liest, Sätze werden klarer

- Station 9, Christian: «Die reihe behauptet nicht, dass eins vom anderen weiss... (komischer satz)». Neu (Vorschlag von Claude): «Eine
  Verwandtschaft ist damit nicht behauptet. Die Stücke stehen nebeneinander, weil sie alle dieselbe Aufgabe lösen: eine Fläche zu ordnen.»
  «Verwandtschaft» ist das Wort, das die Station weiter unten für Riegl braucht.

## Abnahme (13.12.2026)

- Christian, nach dem Lesen der live geschalteten Seite: «Texte sind soweit geprüft». Damit sind die Texte der Musterseite abgenommen,
  mit den Änderungen, die er beim Lesen verlangt hat (Zitate oben weg, Satz zu den siebzehn Bauarten, sein Satz in Station 6 bereinigt,
  Satz zur Reihe in Station 9). Wer sie geschrieben hat, bleibt vermerkt: Claude; geprüft hat Christian.
- Offen: ob die Seite öffentlich wird (ohne noindex, in der Sitemap).
