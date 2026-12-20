# Gemietete Grafikkarte (Runpod)

Seit 28. November 2026. Christian: «Ok lass uns mal etwas GPU mieten für dieses Projekt, zum Ausprobieren.»

- **Zugang:** Der Runpod-Schlüssel liegt als Netzwerk-Geheimnis in der Cloud-Umgebung (Host `mcp.runpod.io`); der Proxy setzt
  ihn ein. Er steht nie im Repo und nie im Chat. Die Skripte hier sprechen den Runpod-MCP-Server direkt über HTTPS an.
- **Ablauf:** Pod mieten (RTX 4090, Community, rund 0,34 Dollar pro Stunde; `create-pod`), die Pod-ID in `pod.id` schreiben
  (nicht einchecken) oder als `POD=` setzen, Dateien mit `hoch.py` hinauf, Befehle über `exec-pod` (`rpmod.ex`), Ergebnisse mit
  `runter.py` zurück. **Danach den Pod sofort löschen** (`delete-pod`), sonst läuft die Rechnung weiter.
- Auf dem Pod: `nvidia/cuda:12.4.1-base-ubuntu22.04`, `NVIDIA_DRIVER_CAPABILITIES=all` (OptiX), Blender 4.2.3 LTS von
  download.blender.org, Stoffe direkt von Poly Haven.

## Werke

- `kugeln.py`: Spiegelkugeln auf Stein (Blender Cycles, OptiX). Fünf Kugeln rollen auf einer Acht über den gravierten Hauptsatz,
  in der Rotunde (HDRI). 900 Bilder, 4:5, 30 s, rund 1,6 s pro Bild auf der RTX 4090 (192 Proben, OptiX-Entrauschung).
  Gravur: `gravur.mjs` (Marcellus, Keilschnitt) → `gravur.png`. Film: `film.sh`.
- `kugel.py`: eine grosse Spiegelkugel um den Hauptsatz (zweite Fassung; Christian: «lesen kann man es so nicht. Eine grosse
  Kugel», «Mit Logo unten»). Keilschnitt rot gefasst (Rubrizierung), Signet und Name gross darunter (`gravur.mjs … 1.5 1.5`).
- `furchen.py`: Fahrt durch die Furchen, echte Geometrie. Der Hauptsatz als Keilschnitt (Tiefe aus dem Abstand zum Strichrand,
  `keil.py`) in Marmor, darunter das Signet als Steinmetzzeichen; Cycles unterteilt beim Rechnen (adaptive Unterteilung).
- `meisseln.py`: Kerbschnitt in Marmor. Wolfszahn-Fries aus dreiseitigen Pyramiden, je zwei Schläge, Splitter; darüber läuft
  die Inschrift 7/1 (`inschrift.mjs`). Das Band ist ein dichtes Netz (1,4 mm), dessen Höhe jedes Bild gesetzt wird.
- `granit.py`: schwarzer, polierter Granit mit Zettel 3/4 und Signet in Blattgold (`tafel.mjs`), die Rotunde spiegelt sich.

- `garn.py`: Baustein für Garn (Zwirn aus Einzelfäden, Faserrichtung, Flaum aus Haarkurven), für Khipu, Webstuhl und Draht.
- `khipu.py`: Khipu der Theorie (53 Schnüre, 134 Nebenschnüre, Knoten in der Zählweise der Inka, Hauptschnur als Signet). Zweite
  Fassung 58 s: Flug an einer Schnur hinab, langsames Lesen von drei Schnüren, Spirale nach oben zum Zeichen. `--spur` schreibt die
  Bildorte der Schnüre; `beschriften.py` legt damit die Lesehilfe über den Film. Daten: `zettel.mjs` → `daten/zettel.json`.
  `--fassung schatten` (29.11.2026, Christian: «Khipu-Schatten»): dasselbe Khipu im hellen Raum, 42 s. Ein Sonnenlicht (gleichlaufende
  Strahlen, Winkel 0,06 Grad) wandert von 70 Grad Neigung nach senkrecht: der Schatten geht als Aufriss von der Wand auf den Boden und
  wird dort zum Signet. Sonne statt Strahler, weil nur gleichlaufende Strahlen den Grundriss in wahrer Grösse geben. Die Lichtdecke
  wirft keinen Schatten (`visible_shadow = False`), das Wandlicht wächst mit dem Sonnenstand (senkrecht trifft die Sonne die Wand nicht).
  Nah an einer schwingenden Schnur Blende 13: bei Blende 4 ist die Schärfe 5 mm tief, die Schnur war unscharf.
  Aufruf: `EXTRA='--fassung schatten' TEILE=3 sh film2.sh khipu.py khipu2 1260 160`.
  Gerechnet am 29.11.2026 in rund 50 Minuten (160 Proben, RTX 4090 SECURE, 0.81 Dollar samt Proben und dem defekten Pod).
- `webstuhl.py`, `muster.py`: Schussrips, 64 Kettfäden, 392 Schüsse, Stufenmuster mit eingewobenem Satz von Zettel 3/2.
- `schlaufen.py`: Schlaufenkörper des Signets (zu Ruth Asawa, `docs/asawa.md`): ein Draht, Reihe um Reihe zu Maschen verhängt, die
  äussere Form geht unten in die innere über; heller Raum, der Schatten als zweites Werk.

- `schlaufen2.py`: zweite Fassung nach dem Besuch (29. November 2026): ein durchgehender Draht in Spirale, Schlaufen mit Streuung,
  Zunahmen und Abnahmen, dunkler Draht, schief gehängt; drei Wandschatten, drei überlagerte Bodenschatten auf weisser Platte, Lichtdecke.
  44 s, 1320 Bilder, in zwei Hälften gleichzeitig gerechnet (rund 0,5 Bilder pro Sekunde auf der RTX 4090, 128 Proben).

- **Runpod, günstige Maschine (29.11.2026):** Ein COMMUNITY-Pod (RTX 4090) zeigte die Karte in `nvidia-smi`, Blender brach aber mit
  «CUDA cuInit: Unknown error» ab und fand kein OptiX. Das liegt am Rechner des Vermieters: Pod löschen, neuen nehmen (SECURE lief).
  Vor dem Einrichten kurz prüfen, ob Blender die Karte sieht.

- **Kamerabahn prüfen (29.11.2026):** Die Fahrt läuft als Catmull-Rom-Kurve durch die Stützen und schwingt zwischen zwei tiefen
  Stützen unter sie hinaus, wenn die Nachbarn hoch liegen. In `schlaufen3` tauchte die Kamera so für gut eine Sekunde in die Platte:
  Bild schwarz. `qc.py pops` (ein Bild) und `freeze` (ab 1,5 s) sehen das nicht. Vor dem Film die Kamerahöhe über alle Bilder
  ausrechnen und nach dem Film die mittlere Helligkeit je Bild prüfen (ffmpeg `signalstats`, YAVG).

- `impasto.py` mit `pastos.py`: «Impasto» (30.11.2026, Christian zu «Papier wellt sich»: «noch nicht sehr interessant. Hier bitte eher
  Richtung Acryl / Ölfarbe, kräftiger, spektakulärere Kamera, mehr Kunst und Material»). Ein Bild entsteht in dicker Farbe auf grundierter
  Leinwand: Spachtelgründe, Pinselzüge um die Mitte, das Zeichen r = 0,45 + cos t als ein dicker roter Zug, weisse Tupfer. `pastos.py`
  rechnet die Farbe als Höhenfeld in numpy (Werkzeug schiebt, füllt, nimmt Farbe auf und gibt sie weiter; Bahnen je Borste, darum
  Schlieren), probierbar ohne Grafikkarte (`vorschau()`). Blender: Gitter 1200 × 1500 (0,25 mm), Ölglanz, Streiflicht, Spachtel und
  Pinsel mit 260 biegsamen Haaren, Kamera schräg vor dem Werkzeug, am Ende von oben. `TEILE=3 sh film2.sh impasto.py impasto 990 96`.
  Lehren: Stempel alle 0,3 mm und nur knapp hinter der Kante, sonst entstehen Perlen; Borstenrillen stetig über die Breite rechnen,
  sonst wird es Frottee; Kamera vor das Werkzeug, nicht dahinter (sonst steht der Griff im Bild); polierter Stahl spiegelt den dunklen
  Raum schwarz (Rauheit 0,3).
  Gerechnet am 30.11.2026 auf einer RTX 4090 SECURE in rund 40 Minuten samt Proben (96 Proben, 990 Bilder, 0.41 Dollar).
  Christian dazu: «Pinsel gefällt mir, ist aber zu schnell und hektisch und keine schöne Kamerafahrt. Spachtel kann weg.» Darum die
  zweite Fassung `--fassung pinsel` (jetzt Vorgabe; die erste mit `--fassung alle`): sechs langsame Pinselzüge von 2 bis 8,5 s mit
  Pausen, das Zeichen in 8,5 s; die Kamera folgt nicht mehr dem Werkzeug, sondern einer geplanten Bahn (je Zug zwei Stützen seitlich
  vor dem Zug, Catmull-Rom), nur der Blick folgt dem Pinsel weich. 38 s, `TEILE=3 sh film2.sh impasto.py pinsel 1152 96`.
  Gerechnet am 30.11.2026 in rund 30 Minuten samt Proben (0.40 Dollar).
  Christian: «mehr Züge, kürzere Pausen, matter (Acryl)», dann «Der ‹magische› Farbwechsel des Pinsels muss nicht gezeigt werden».
  Dritte Fassung `--fassung acryl` (jetzt Vorgabe): 13 Züge von oben nach unten, Pausen 0,8 s, matte Farbe (Rauheit 0,62, ohne Firnis);
  eine Kamerastütze je Zug (bei kurzen Pausen sonst hastig); zwischen den Zügen hebt sich der Pinsel 19 cm aus dem Bild und wechselt
  dort die Farbe, der Blick wartet beim nächsten Ansatz. 44 s, `TEILE=3 sh film2.sh impasto.py acryl 1317 96`.
  Keine RTX 4090 frei (weder COMMUNITY noch SECURE, auch keine L40S): gerechnet auf einer A40 SECURE (0.59 Dollar/h), rund 2,7 s je Bild;
  der ganze Film in gut einer Stunde, 0.57 Dollar samt Proben.

- `papier.py`: «Papier wellt sich» (30.11.2026, Christian: «Richtung Papier und Flüssigfarbe, Web und Video»). Tropfen fallen auf
  Aquarellpapier im Streiflicht; Farbe, Wasser und Wellung rechnet der Browser (`src/videos/src/nass/karten.mjs`, derselbe Kern wie das
  Startbild der Maltherapie), Blender legt sie je Bild auf ein Blatt mit 400 × 500 Punkten, das sich wellt, wo es nass war, und glänzt,
  solange es nass ist. Karten nach `/w/papier` hochladen, dann `TEILE=3 EXTRA='--karten /w/papier' sh film2.sh papier.py papierfilm 600 96`.
  Lehren aus den Proben: die Kamera 25 bis 45 cm vom Blatt und Blende 9 bis 11 (bei 7 cm und Blende 4 war alles unscharf); die Wellen
  dürfen das Papier nie unter die Tischplatte drücken (sonst scheint der Tisch als dunkle Ellipse durch); bei flachem Blick spiegelt
  Wasser stark (Fresnel), ein helles Gegenlicht legt dann einen milchigen Schleier über die Farbe: Umgebung dunkel halten.
  Die Karten: 600 Bilder in rund 7,5 Minuten im Container; hochgeladen als ein Tar (57 MB) in 2,5 Minuten.
  Gerechnet am 30.11.2026 auf einer RTX 4090 COMMUNITY (0.34 Dollar pro Stunde) in rund 20 Minuten, 96 Proben, 0.16 Dollar samt Proben.

- `schlaufen3.py`: fünf Körper, deren Schatten sich überlagern (Christian: «Mehrere Körper», «gerne mit Verengungen und Erweiterungen»).
  Eine Familie aus dem eigenen Zeichen: das Signet und vier Säulen mit Bäuchen und Hälsen, jede endet in der Schlaufe r = a + cos t mit
  anderem a. Zwei Strahler an der Decke, zehn Grundrisse auf der weissen Platte. 42 s, 1260 Bilder, `TEILE=3 sh film2.sh …`.
  Erste Fassung am 29.11.2026: 112 Proben, rund 75 Minuten (RTX 4090, 1.22 Dollar). Christian: «Schatten stärker, Sekunde 25 ist schwarz».
  Zweite Fassung: zwei Strahler statt drei (1900 und 1000 W), Fluter und Auflicht per Light Linking von der Platte ausgeschlossen
  (`light_linking.receiver_collection`, Eintrag auf `EXCLUDE`): die Wand bleibt hell, die Schatten werden nicht gefüllt.
  Dritte Fassung (Christian: «mehr Zoom und Kameraflug durch die Objekte durch»): Brennweiten 24–70 statt 26–35, die Kamera fliegt
  durch die Maschen in alle fünf Körper hinein und hinaus. `frei(t)` weicht auf der Bahn aus, wenn die Kamera in einem Bild näher als
  4 mm an einem Draht stünde. Im Körper Blende 11–13, sonst verschwimmt die nahe Masche. Der Blick bleibt beim Anflug auf dem Körper,
  bis die Kamera in ihm ist: wandert das Ziel vorher weiter, schwenkt das Bild über die leere Wand.
  Gerechnet in rund 80 Minuten (112 Proben, 1.50 Dollar samt Proben). Schwach: um Sekunde 34 ist das Bild fast leer (Platte und Wand).
  Christian zur dritten Fassung: «Sehr schön, danke» (29.11.2026).

## Aus Christians Bild (16. Dezember 2026)

Christians Ölbild (grüner Grund, Gefäss in Rot und Blau, weisse Blüte) als Vorlage. Das Foto liegt nicht im Repo; die Skripte
erwarten es als `/w/quelle.jpg` auf dem Pod (`--quelle`). Gemeinsame Grundlage:

- `pinsel.py`: die Pinselsimulation, 4913 Striche in fünf Lagen, Reihenfolge `FOLGE`, `setzen()` malt in `FARBE`/`HOEHE`.
- `koerper.py`: jeder Strich als geschlossener Körper aus Ölfarbe (Bandquerschnitt, auf die schon gesetzte Farbe gelegt), reines numpy;
  rund 1,7 Millionen Punkte.
- `einrichten-malen.sh` (Blender 4.2.3, ffmpeg, scipy und Pillow für Blenders Python; Blender notfalls von einem Spiegel) und
  `neupod.py` (mietet, richtet ein, prüft OptiX, lädt hoch, löscht unbrauchbare Pods).

Werke, alle 1080 × 1350, 30 Bilder/s, mit ruhiger Musik (Christian: «Musik dazu, ruhig und tragend»), −14 LUFS:

- `farbgebirge.py`: das Bild wächst Strich um Strich als Relief, eine einzige Kamerafahrt in der Spirale hinab zur Blüte und senkrecht
  hinauf, bis das ganze Bild daliegt. 46 s. Christian: «Mit Runpod feiner, ohne Himmel. Ab Sekunde 30 sinnvoll, vorher ein
  unübersichtliches Rumkurven. Bitte keine Schnitte, sondern Kamerafahrt», danach «Am Schluss höher aufsteigen, ganzes Bild zeigen»:
  Bilder 1051–1380 neu gerechnet und an die alten Bilder 1–1050 gesetzt (RTX 4090, rund 0.30 Dollar).
- `strichkoerper.py`: «Striche als Körper», 46 s. Das Bild hebt sich als Säule, die Kamera fliegt hindurch, die Striche sinken zurück.
  RTX 3090, 96 Proben, rund 0.27 Dollar. Christian: «Gefällt mir, aber ich finde erneut nur die letzten 15 Sekunden interessant.»
- `farbregen.py`: «Farbregen», 16 s. Die Striche fallen in der Reihenfolge des Malens auf die Leinwand und federn nach.
  Christian: «15 sekunden reichen wenn immer nur der selbe effekt läuft». RTX 3090, rund 25 Minuten, 0.09 Dollar;
  Schlussbild 3240 × 4050 mit 1024 Proben dazu 0.10 Dollar.
- `kirchenfenster.py`: das Schlussbild als Kirchenfenster (Christian: «Oder grad als Kirchenfenster?»), drei Ansichten 2160 × 2700,
  512 Proben. Das Bild liegt gemalt auf der Scheibe, die Striche sind fast klares Glas darauf; Sonne durch Dunst, Abbild auf dem
  Steinboden. Rund 0.40 Dollar samt zwei unbrauchbaren Pods.
- `kirchenfilm.py`: zwei Filme durchs Kirchenfenster, je 16 s, 64 Proben. «Dem Licht nach» (`--modus licht`): von ganz nah im
  Glasrelief rückwärts durch die Lichtbahnen bis zum Bild am Boden, 6 bis 42 s je Bild (die Nahaufnahme am Glas ist teuer).
  «Sonne wandert» (`--modus sonne --belichtung 1.1`): die Kamera fast still, die Sonne zieht weiter, rund 3,5 s je Bild.
  Zwei RTX 4090 parallel, rund 1.10 Dollar samt zwei unbrauchbaren Pods. Christian: «Schöne Filme, die sind wirklich toll!»
- `kathedrale.py`: «Kathedrale», 20 s (Christian: «Wir können gerne noch ein spektakuläreres Versuchen, mit mehr Raum und Licht»).
  Kirchenschiff 14 × 40 m mit Tonnengewölbe, zehn Fenster mit den Ständen des Bildes (12 bis 92 Prozent der Striche) als Textur mit
  Farbhöhe als Beule, im Chor das fertige Bild 6,6 × 9,2 m mit den Strichkörpern als Glasrelief. Sonne von Süden, Dunst 0.018.
  64 Proben, rund 3 s je Bild auf einer RTX 4090 SECURE (0.89 Dollar pro Stunde; im Community-Bereich startete am Abend keine
  brauchbare Karte). Rund 1.50 Dollar, davon gut 0.60 für unbrauchbare Pods.
- `bleiglas.py` und `gotik.py`: «Gotische Halle», 20 s (Christian: «Toll wäre, die Kathedrale noch realistischer darzustellen und das Bild
  ähnlicher an echte Kirchenfenster anzupassen», gewählt «Blei + Schwarzlot»). `bleiglas.py` rechnet ohne Blender die Fenster: Glasstücke
  (felzenszwalb, grosse Flächen per Voronoi geteilt), Farben zu mittelalterlichen Glasfarben gezogen, Bleiruten, Schwarzlot auf den
  Strichkanten, Schlieren und Blasen, Rand und Rosette im Spitzbogen. `gotik.py` baut eine Hallenkirche mit Bündelpfeilern und
  Kreuzrippengewölbe, Steine von Poly Haven (CC0, im Pod geholt: sandstone_blocks_04, monastery_stone_floor). 64 Proben, rund 3 s je Bild,
  RTX 4090 SECURE, rund 50 Minuten samt Proben: rund 0.80 Dollar.
  Schlussbild 3240 × 4050 mit 768 Proben (`--zeiten 20 --png`, rund 3 Minuten): rund 0.35 Dollar, fast alles Einrichten
  (Blender-Download am Morgen gut 15 Minuten).
- `kapelle.py`: «Betonkapelle», 20 s (Christian: «etwas ähnliches machen mit diesen Glas/Lichteffekten aber mit anderen bildern und in
  einer andere Szenerie», gewählt «Betonkapelle» und «Deine Prints»). Halle aus Sichtbeton, Südwand 1,8 m dick mit acht Fenstern
  verschiedener Grösse, nach innen weit abgeschrägt; in jedem ein Print aus `b/bilder/fotografie/print-*-1600.jpg` als bemaltes Glas.
  Tiefe Morgensonne (22°) legt die Bilder durch den Dunst auf den Boden; Lichtschlitz in der Ostwand. Beton von Poly Haven
  (concrete_wall_008, concrete_slab_wall, concrete_floor_worn_001). 64 Proben, rund 2 s je Bild, RTX 4090 SECURE; dazu ein Standbild
  3240 × 4050 mit 512 Proben (`--zeiten 11.8 --png`). Rund 35 Minuten samt Proben: rund 0.52 Dollar.
  Christian zur ersten Fassung: «Der Lichtschein ist viel zu hell, man sieht kein einziges Bild.» Zweite Fassung: Dunst 0.007 statt
  0.02 (Anisotropie 0.2), Sonne 26 statt 40, Durchblick durchs Glas 0.2, Fenster 1,6-mal grösser in zwei Reihen, Kamera nah an
  Fenstern und Bildern am Boden, Boden matter (Rauheit 0.6). Standbild `--zeiten 5.5`. Rund 40 Minuten: rund 0.60 Dollar
  (zusammen rund 1.10 Dollar). Lehre: Dichter Dunst im Gegenlicht macht Lichtschächte, aber er überstrahlt die Bilder; wer die Bilder
  zeigen will, nimmt wenig Dunst und grosse Fenster.
  Christian zur zweiten Fassung: «die zweite fassung ist besser. immer noch zu hell. und gerne würde ich einzelne bilder etwas
  besser sehen (das gründe, die gesichter)». Dritte Fassung: Belichtung 1.5 statt 2.2, Dunst 0.006, Durchblick 0.15, Gamma der
  Durchsicht 1.3; die Kamera steht frontal vor Kopf in Blau, Küste, Grün und Kopf in Pink. Die Sonnenscheibe ist durchs Glas
  unsichtbar (`visible_transmission = False`). Standbild `--zeiten 13` (Kopf in Pink). Rund 45 Minuten: rund 0.67 Dollar (zusammen rund 1.80 Dollar). Lehre: Sieht die Kamera die Sonne durch
  einen hellen Print, brennt er aus; die Sonne nur fürs Licht zeigen. Probe ohne `--prints` und `--stein` gibt weisse Wände.
  Christian zur dritten Fassung: «Ich hatte die Bilder gerne noch etwas dunkler, va das erste. Was ist das für ein grosser eckiger
  schatten am Boden?» Vierte Fassung: Durchblick 0.03 und je Fenster gedämpft (`DAEMPF`, Kopf in Blau 0.05), Glas glatt (Rauheit 0).
  Lehren: Der dunkle Keil am Boden kam vom Dunstwürfel, dessen Unterseite genau auf dem Boden lag (z = 0); jetzt reicht er darunter.
  Gefunden mit `--ohne <Namensanfang>` (blendet Objekte aus). Bei rauem Glas (0.05) sieht die Kamera den Himmel über die Lichtabtastung
  mit voller Farbe, die Dämpfung des Durchblicks greift kaum; erst glattes Glas und ein Durchblick um 0.01 machen weisse Prints dunkel.
  Rund 80 Minuten samt Fehlersuche: rund 1.20 Dollar (Kapelle zusammen rund 3.00 Dollar).
- `zelle.py`: «Ein Bild, ein Raum», 18 s (Christian zur Betonkapelle: «Diese Richtung gefällt mir ausnehmend gut. Wir können wir
  weitergehen, mit einzelnen Bildern?», gewählt «Ein Bild ein Raum, Kopf in Pink», dazu «Und dann auch noch die Standbild Serie»).
  Zelle aus Sichtbeton 7 × 9 m mit einem Fenster (Fläche 2,4 × 2,4 m, Seiten nach dem Print), Bank steil abfallend. Die Sonne steigt
  von 5° auf 30°: das Bild gleitet die Rückwand hinunter und über den Boden zum Fenster. Kamera frontal vor dem Glas, dreht sich zum
  Bild an der Rückwand, folgt ihm über den Boden, am Schluss Glas und Abbild zugleich (Gier und Neigung statt Zielpunkt, damit die
  Drehung um 180° nicht durch die Kamera springt). Standbild-Serie: alle acht Prints bei `--zeiten 18 --linse 22`, 3240 × 4050.
  Material, Glas und Dunst aus `kapelle.py` (vierte Fassung); Sonnenscheibe 0.3° für ein schärferes Abbild, weniger Staub (1000).
  Film 540 Bilder mit 64 Proben, rund 1,6 s je Bild, dazu acht Standbilder mit 512 Proben; Probe, Film und Serie rund 46 Minuten
  (RTX 4090 SECURE): rund 0.69 Dollar.
  Lehren: Bänke im Bereich, wo die Bilder hinfallen, verdecken sie (Bilder landen um 2,5 × Fensterhöhe vom Fenster weg und bei
  Sonne aus Südosten rund 3 m westlich): Bänke nur im Osten. Staubkörner nahe der Linse werden bei Blende 8 zu grossen Flecken:
  im Umkreis von 1,5 m um die Kamera weggenommen.
- `galerie.py`: «Das Gesicht fügt sich», 20 s (Christian zu «Ein Bild, ein Raum»: «Sehr schöner Film. Nun gerne das gleiche Motive
  ausgeteilt auf 3-4 Glasscheiben in einer Galerie-Installation inklusive lichteffekte im Raum», gewählt «Das Gesicht fügt sich, ok»).
  Kopf in Pink in vier senkrechten Streifen auf vier frei gehängten Scheiben in verschiedener Tiefe, so gross, dass sie sich nur vom
  Punkt V aus zum ganzen Kopf fügen. Ein Projektor genau in V (mit unsichtbarer Blende) wirft das Gesicht schon ganz an die Rückwand;
  ein flacher Scheinwerfer von links wandert und blendet vor dem Schluss aus. Die Kamera geht um die Installation und endet in V.
  Lehren: Ein matter Anteil im Glas (bemaltes Glas, Diffuse) macht die Streifen je nach Tiefe ungleich hell; am Schluss wird das Glas
  darum klar (`--matt` sinkt auf 0), dann fügt sich das Gesicht nahtlos. Dunst nur 0.0015: mehr macht das gefügte Gesicht grau.
  Film 600 Bilder mit 64 Proben, rund 2,4 s je Bild, dazu zwei Standbilder (`--zeiten 12.5,20 --png`); samt Proben rund 54 Minuten:
  rund 0.80 Dollar.
- `farbauszug.py`: «Drei Farbauszüge», 20 s (Christian nach «Das Gesicht fügt sich»: «Ich möchte drei gleich grosse Scheiben mit
  verschiedenen Farbschichten des Bildes», gewählt der Vorschlag Farbauszug). Drei gleich grosse Scheiben (2 × 2 m) hintereinander
  auf einer Achse, je ein Auszug von Kopf in Pink: cyan (R,1,1), magenta (1,G,1), gelb (1,1,B); Licht durch alle drei ergibt genau das
  Bild. Paralleles Licht: Sonne mit 0.25° hinter einer grossen Blende mit quadratischem Loch (nur Schatten, für die Kamera unsichtbar);
  Wände und Decke werfen keinen Schatten, damit die Sonne von aussen hereinkommt. Das Licht kreist um die Achse und kommt auf ihr zur
  Ruhe: die versetzten Auszüge an der Wand (rot, grün, blau, wo zwei sich decken) decken sich zum Bild. Weil das Licht parallel ist,
  passen gleich grosse Scheiben genau aufeinander. Grundlicht 80 W, sonst bleibt die Galerie schwarz.
  Erste Fassung: Film 600 Bilder mit 64 Proben, rund 2,4 s je Bild, dazu zwei Standbilder (`--zeiten 9.5,20 --png`); samt zwei Proben rund 46 Minuten:
  rund 0.68 Dollar.
  Zweite Fassung (Christian: «am Ende gerne durch die drei Schichten sehen und nicht nur die Projektion. Und zuvor mehr
  überlagerungsspiel», gewählt «Gleiten ok»): Die Bilder sind so gross, dass sie sich von V aus decken (vorne 1,28 m, hinten 1,9 m auf
  gleich grossen Scheiben; ausserhalb klares Glas, Bild mit `CLIP` und Alpha). Die Scheiben gleiten bis 16 s gegeneinander, ein
  Scheinwerfer mit mitgeführter Blende wandert in Bögen und kommt in V an, wie die Kamera. Statt der Sonne also ein Punktlicht: nur so
  decken sich Durchblick und Wandbild vom selben Punkt aus.
  Lehren: Ein weisser matter Anteil (Diffuse in der Farbe des Auszugs) macht die Scheiben im Scheinwerfer milchig. Besser wie Druckfarbe:
  matt nur, wo Farbe liegt (cyan = 0, 1−R, 1−R), sonst nichts; dazu klein halten (0.07), sonst brennt AgX die Farbe weiss aus.
  Am Schluss sinkt der matte Anteil auf 0, damit der Durchblick klar ist. Dunst 0.0008: der Scheinwerfer in V hellt sonst den Blick grau auf.
  Film 600 Bilder mit 64 Proben, rund 3 s je Bild, Standbilder `--zeiten 6.5,20 --png`; samt vier Proben rund 65 Minuten: rund 0.96 Dollar.
  Dritte Fassung (Christian: «Jetzt noch ohne dunst und ein kontrastreicheres schlussbild, sonst top»): kein Dunst (der Würfel fällt
  weg), das Grundlicht dimmt ab 13 s auf einen Fünftel, die Blende sitzt enger ums Bild. Ohne Dunst rund 2 s je Bild; samt einer Probe
  rund 31 Minuten: rund 0.46 Dollar (Farbauszüge zusammen rund 2.10 Dollar).

Lehren:

- Glas aus vielen Lagen wird schwarz: 15 getönte Schichten übereinander schlucken fast alles Licht. Die Farbe gehört auf eine Fläche
  (Glasmalerei), die Körper darüber bleiben fast klar. Damit die Sonne farbig durchscheint statt als Kaustik, sehen Schattenstrahlen das
  Glas als getönte Durchsicht (Light Path «Is Shadow Ray» mischt Transparent BSDF hinein).
- Derselbe Film auf zwei Karten: Der OptiX-Entrauscher rechnet je nach Treiber leicht anders (Dunst 2 Stufen heller). Teile, die
  aneinanderstossen, auf einer Karte rechnen, oder an der Naht 30 Bilder auf beiden rechnen und eine Sekunde überblenden.
- Nach dem Einrichten prüfen, ob Blender OptiX sieht (`neupod.py`): Bei «CUDA cuInit: Unknown error» fehlt `OPTIX` als Entrauscher.
- `exec-pod` erlaubt höchstens 25 s: lange Läufe mit `nohup … &` starten und abfragen.
- Wieder passiert: `pkill -f kirchenfilm` über `exec-pod` beendete den eigenen Befehl. Muster nehmen, das nur im Zielprozess steht
  (`pkill -f "blender -b"`), oder per PID.
- Erste Probe der Kathedrale: Wer gegen die Sonne in den Dunst schaut, sieht nur Weiss (Vorwärtsstreuung): Anisotropie 0.35 statt 0.6,
  die Kamera schaut dann zur Schattenseite. Fast unbemalte Stände (unter 10 Prozent) lassen weisse Lichtbahnen durch.
- Ziegeltextur mit Objektkoordinaten x, y läuft auf senkrechten Wänden als Streifen: dort x + y waagrecht und z senkrecht nehmen.
- apt im Pod kann unvollständig bleiben («Some index files failed to download»), dann fehlen wget und Blender: `einrichten-malen.sh`
  versucht es bis zu fünfmal. Bei `neupod.py` wählt `CLOUD=SECURE` den teureren, verlässlicheren Bereich.
- Halbe Probenzahl (64 statt 128) ist nach der Entrauschung kaum zu sehen und halbiert die Zeit; erst ein Einzelbild vergleichen.
- Kirchenfenster wirken von innen blass, wenn der Himmel dahinter so hell ist, wie es der Raum als Licht braucht (AgX entsättigt
  Überstrahltes). Abhilfe in `gotik.py`: die Brechung (der Durchblick) bekommt die Glasfarbe satter und gedämpft (`--sicht`), der
  Schattenstrahl (das Licht in den Raum) die volle Farbe. Den Himmel über Light Path zu dämpfen half nicht: durchs Glas gebrochene
  Strahlen sind keine Kamerastrahlen mehr, und «Is Shadow Ray» gilt beim Auswerten des Lichts nicht.
- Kamera mit Ziel zwischen zwei Seiten (links Fenster, dann rechts Fenster) dreht beim Interpolieren nach oben: einen Zwischenschritt
  mit Blick nach vorn setzen. Sichtlinien zu den Fenstern zwischen den Pfeilern prüfen.
- Poly Haven: `api.polyhaven.com` ist aus dem Container gesperrt, im Pod erreichbar (ohne curl: wget). Manche Farbtexturen heissen
  `_diff_png_`; die Dateinamen aus `api.polyhaven.com/files/<name>` lesen.

## Lehren (28. November 2026)

- Ein Block unter einer gravierten Platte darf nicht bis knapp unter die Oberfläche reichen: seine Deckfläche füllt jede Kerbe wie
  ein flacher Boden. Erst wirkten Keilschnitt und Pyramiden darum flach.
- Wer ein Netz in Python verändert, ruft danach `update_tag()` und `view_layer.update()`, sonst rechnet Cycles mit dem alten Netz.
- Spiegelung braucht einen dunklen, glatten Stein und eine helle, gegliederte Umgebung (Rotunde); dann trägt sie auch bei steilerem Blick.
- Schatten eines Drahtgeflechts zeigen das Maschenbild nur, wenn der Strahler sehr klein ist (Radius 2 bis 4 mm bei 3 m Abstand);
  jedes weitere Licht auf derselben Fläche und jedes Auflicht macht alle Schatten blasser. Belichtung senken statt Lichter stärken.
- `h ** 1.5` mit numpy wird still zu NaN, wenn h knapp unter null fällt: vorher begrenzen (sonst rechnet Blender leere Bilder).
- Hohe Körper werfen ihre Schatten weit weg (Verschiebung = Abstand zum Strahler × Höhe / Resthöhe bis zur Decke): damit sich die
  Schatten auf der Platte treffen, die Strahler rund um die Mitte setzen und die Körper nicht zu hoch hängen.
- Eine einzige Wand reicht nicht: ausserhalb der Lichtkegel steht sie schwarz, der offene Raum dahinter auch. Abhilfe: Welt nur für die
  Kamera hell (Light Path), dazu ein schwaches, grosses Auflicht von vorn; zu stark, und alle Schatten verschwinden.
- Auf dem Pod nie `pkill -f "<muster>"` über `exec-pod`: der Befehl selbst enthält das Muster und beendet sich zuerst (Exit 143),
  die gemeinten Prozesse laufen weiter. Prozesse mit `ps -eo pid,lstart,args` suchen und per PID beenden.

## Christians Urteil (28. November 2026)

- Fahrt durch die Furchen: «gefällt mir».
- Granit: «kommt gut, Logo kleiner» (Signet von 0,13 auf 0,085 der Breite).
- Eine Kugel: «ist gut», soll aber über die Schrift rollen und sie spiegeln (liegende Acht, `kugel.py`).
- Meisseln (Kerbschnitt): «gefällt mir nicht, hier müsste wennschon eine Skulptur gemeisselt werden». Ruht.
- Webstuhl mit eingewobenem Satz (`webstuhl.py`): «Sieht gut aus der Webstuhl!»
- Khipu-Seite: «ist toll», «hübsch, scrollt gut»; Film erste Fassung: Texte «kommen zu schnell und sind so schlecht lesbar» → zweite Fassung.
- Skulptur (`skulptur.py`, Re-entry-Knoten als Spiegel aus dem Marmorblock, non finito): «gefällt mir noch nicht, das wirkt so nicht
  sehr interessant. Aber ich möchte das mal lassen.» Ruht.
