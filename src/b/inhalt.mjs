// Inhalte des Neubaus unter /b/ (Entwurf vom 20. Oktober 2026, siehe docs/superpowers/specs/2026-10-20-b-neubau-design.md).
// Alles Eigene steht hier: Verzeichnis der Apps, Raster, Angebote und Produkte sowie die Texte dazu. Die Zettel, ORNA und ORMA
// kommen unverändert aus ihren Quellen (src/data/, src/doppelspalt/, src/orma/) und stehen nicht hier.
// Leistungen und Hintergrund nach den Angaben von Christian vom 20. Oktober 2026; Preise und Setting fehlen noch.

export const SEITE = {
  name: "ornament.cloud",
  adresse: "https://ornament.cloud/",
  claim: "Beobachtung ist Anlass für Veränderung in der Realität.",
  // Einstieg über das Angebot (20. Oktober 2026, Wunsch: «landing-page: ich denke, es sollte die ‹Angebote›-Seite sein, damit der Einstieg in die Website klarer ist»;
  // Entscheid: /b/ beginnt mit den vier Leistungen, Feld, Apps und Zettel folgen). Bis dahin: «Theorie, die man anfassen kann.»
  // Seit 13. November 2026 «Künstler zuerst» (Entscheid von Christian): der Einstieg beginnt wieder mit «Theorie, die man anfassen kann.» und drei Türen
  // (Hören und Sehen, Spielen und Denken, Beauftragen); die vier Leistungen stehen als eigener Abschnitt «Beauftragen» weiter unten.
  // Vom 20. Oktober bis 13. November 2026: titel «Gestalten, vermitteln, kuratieren.», die vier Leistungen zuoberst.
  // Seit 8. Dezember 2026 «auf den Punkt» (Christian: «zentral für mein Angebot: Webdesign, Vermittlung, Kuration»; die Startseite gehe «immer noch zu sehr
  // um alles oder nichts»): der Titel nennt die drei Leistungen, die Startseite hat fünf Abschnitte (Leistungen, Theorie, Werkzeuge, Werke, Kontakt).
  // Kein «eigene Theorie», und die Vermittlung wird nicht aus der Theorie abgeleitet (Christian am selben Tag).
  // Titel «Design» statt «Webdesign» und ohne Absatz darunter (8. Dezember 2026, Christian: «Aus Webdesign: Design», «das ausgeschriebene intro weglassen,
  // und dafür das logo auf der titelseite sichtbar machen»); lead steht nur noch hier, die Startseite zeigt ihn nicht
  titel: "Design, Vermittlung, Kuration.",
  lead: "Christian Strickler gestaltet Websites, vermittelt Kunst und kuratiert Ausstellungen. Daneben entstehen Werkzeuge, Werke und eine Theorie der Kunst.",
  claimAlt: "Theorie, die man anfassen kann.",
  beschreibung: "Christian Strickler: Webdesign, Kunstvermittlung und Kuration zwischen Zürich, Basel und Aarau. Dazu eine Theorie der Kunst, Werkzeuge im Browser und Werke.",
  person: { name: "Christian Strickler", ort: "zwischen Zürich, Basel und Aarau", strasse: "Rheingasse 8b", plz: "CH-5466 Kaiserstuhl", mail: "info@ornament.cloud", telefon: "+41 79 666 42 15", instagram: "stricklerchristian" },   // Telefon und Instagram seit 8.12.2026 (Christian: «Bei kontakt füge ich dann auch noch Telefon und insta dazu»); leer = keine Zeile
  sprache: "de-CH",
};

/** Der Dialog auf der Startseite: Was bringst du mit? Jede Wahl führt auf einen Weg aus drei Stationen. */
export const DIALOG = {
  frage: "Was bringst du mit?",
  wahlen: [
    { id: "bild", wort: "ein Bild", satz: "Ein Bild will sich bewegen.", weg: [["b/apps/phorma-ii/", "PHORMA II: ein Netz findet die Formen deines Fotos"], ["b/apps/the-fictory/", "The Fictory: das Bild zerfällt und setzt sich neu zusammen"], ["b/angebot/produkte/", "Ein Bild wird ein Werk: Auftragsarbeiten und Prints"]] },
    { id: "frage", wort: "eine Frage", satz: "Eine Frage sucht ein Gegenüber.", weg: [["b/apps/orna/", "ORNA: eine Drehung, eine Begegnung, eine offene Frage"], ["b/zettel/", "Der Zettelkasten: 49 Zettel, die aneinander anschliessen"], ["b/angebot/vermittlung/", "Ein Gespräch, das die Frage ernst nimmt"]] },
    { id: "auftrag", wort: "einen Auftrag", satz: "Etwas soll gebaut werden.", weg: [["b/angebot/webdesign/", "Websites und Apps: schnell, eigenständig, ohne Dienste von aussen"], ["b/angebot/produkte/", "Ein Werk für einen bestimmten Ort"], ["b/angebot/", "Alle vier Leistungen und der Weg zum Briefing"]] },
    { id: "begriff", wort: "einen Begriff", satz: "Ein Begriff will geprüft werden.", weg: [["b/zettel/", "Im Feld nachsehen: 49 Begriffe von der Brücke bis zur Zukunft"], ["b/raster/", "Vier Prüfraster für Theorien, Texte und Körper"], ["b/apps/orma/", "ORMA: zu zweit antworten, aufdecken, weiterdenken"]] },
    { id: "gruppe", wort: "eine Gruppe", satz: "Eine Klasse, ein Team, ein Haus.", weg: [["b/angebot/vermittlung/", "Vermittlung und Beratung: Seminare, Projekte, Ateliers in Institutionen"], ["b/apps/omna-color/", "OMNA COLOR: 180 Gestaltungsübungen aus zwei Farbrädern"], ["b/angebot/kuration/", "Ein Haus will ausstellen: kuratorische Projekte"]] },
  ],
};

/** Zum Zeigen, zuoberst im Abschnitt «Sehen und Hören» der Startseite (13. November 2026, Christian: «Das Dritte Rad und OMNA COLOR scheinen mir
 *  gelungene Bereiche zum zeigen. Grundsätzlich würd ich nicht mit der Musik beginnen, visuelles scheint mir zugänglicher»). Bilder: tools/b-schaubilder.mjs. */
// Zuoberst seit 13. November 2026 ein Film aus «Animations» (von Christian am selben Tag geschickt: «ornament-animation-mischung-durchlauf-4x5», 12 s als
// Schlaufe, 1080 × 1350); hier 720 × 900 ohne Ton (b/bilder/schau/animations.mp4 und .jpg, mit ffmpeg aus dem Original, crf 28). Die Seite «Animations»
// selbst bleibt ohne Beispielbilder (Wunsch vom 4. November 2026); der Film steht nur hier.
export const ZEIGEN_FILM = { slug: "animations", name: "Animations", kurz: "Ein Bild, 24 Effekte, bis zu drei Ebenen. Am Mischpult entsteht daraus eine Animation wie diese: eine Mischung, zwölf Sekunden als Schlaufe.",
  ziel: "/animations/", weiter: "Öffnen", film: "b/bilder/schau/animations.mp4", bild: "b/bilder/schau/animations.jpg", mass: [720, 900],
  bildAlt: "Animations: eine helle, faserige Gestalt aus feinen Linien mit farbigen Rändern, die sich auf schwarzem Grund langsam windet" };
// «Denken» (13. November 2026, Christian: den Zettelkasten «ins Atelier … eventuell sogar in Zusammenhang mit dem Facebook-Hypertext»; Vorschlag von
// Claude: ein Block «Denken» zuoberst im Atelier mit beiden, Zettel aus dem Hauptmenü, auf der Startseite ein kurzer Abschnitt statt des Felds; «so bauen»).
export const DENKEN = [   // der Hypertext ist seit 8. Dezember 2026 privat (privat/, Christian: «privat»)
  { slug: "zettelkasten", name: "Zettelkasten", kurz: "49 Zettel in sieben Zyklen: Operation, Kunst, Gesellschaft, künstliche Kommunikation. Jeder mit Leitsatz, Text und vier Verweisen; Fäden zeigen, wer dieselben Personen nennt.", ziel: "zettel/", bild: "b/bilder/schau/zettelkasten.jpg", bildAlt: "Der Zettelkasten: Titel und Einleitung, darunter das Feld der 49 Zettel mit ihren Namen", weiter: "Zum Zettelkasten" },
];
// ornament.world steht zuoberst bei den Werkzeugen (9. Dezember 2026, Christian: «Bitte die world-seite zuoberst bei den werkzeugen»).
// Die Seite selbst bleibt noindex und ausserhalb der Sitemap (Register: verlinkt).
export const WELT = { slug: "world", name: "ornament.world", kurz: "Ein Lexikon in Bewegung: 162 Namen in neun Bereichen, jeder Eintrag beginnt mit einem bewegten Bild.",
  ziel: "/world/", neuesFenster: true, bild: "world/og-world.jpg", mass: [1200, 630], ganz: true, bildAlt: "ornament.world: links der Titel, rechts ein Fächer aus neun farbigen Blättern mit 162 Punkten", weiter: "Öffnen" };
// Die Musterseite steht zuunterst auf der Seite «Theorie» (13. Dezember 2026, Christian: «gerne dann noch auf der ornament.cloud seite bei der theorie
// zuunterst linken»). Die Seite selbst bleibt noindex und ausserhalb der Sitemap (Register: verlinkt); ihre Texte sind noch nicht abgenommen.
export const MUSTER = { slug: "muster", name: "Muster", kurz: "Das Wort heisst: zeigen. Eine Wanderung in neun Stationen vom Probestück des Händlers bis zur Rasterfahndung, mit sechs Werkzeugen zum Zeichnen, Weben und Stören.",
  ziel: "/muster/", neuesFenster: true, bild: "muster/og-muster.jpg", mass: [1200, 630], ganz: true, bildAlt: "Muster, le motif: links der Titel, rechts eine Fläche aus Rauten, Sternen und Kreisen in Lichtpunkten auf Nachtblau", weiter: "Öffnen" };
// Die Werkzeuge (8. Dezember 2026, Christian: «von den Anwendungen finde ich die Animations, The Deleuzian Scheme, den Composer, das Dritte Rad … sehr wichtig
// (in der Präsentation und zum Weiterentwickeln)»): Animations steht als Film davor (ZEIGEN_FILM), die anderen als Standbilder (tools/b-schaubilder.mjs).
export const WERKZEUGE = [
  { slug: "deleuze-start", name: "The Deleuzian Scheme", kurz: "Acht Begriffe von Deleuze als Verfahren: ein Kristall, dessen Facetten das eigene Bild durch je einen Begriff zeigen.",
    ziel: "/alpha/deleuze/start/", neuesFenster: true, bild: "b/bilder/schau/deleuze.jpg", bildAlt: "The Deleuzian Scheme: links ein Achteck aus acht Bildfacetten, rechts die acht Begriffe in grosser Schrift", weiter: "Öffnen" },
  { slug: "composer", name: "Composer", kurz: "Spuren erzeugen, schneiden und mischen: Synthesizer, Perkussion, Naturklänge und eigene Plugins.",
    ziel: "/alpha/composer/", neuesFenster: true, bild: "b/bilder/schau/composer.jpg", bildAlt: "ORNAMENT COMPOSER: Leiste mit Tempo und Schlaufe, darunter die Felder zum Erzeugen von Spuren", weiter: "Öffnen" },
  { slug: "drittes-rad", name: "Das Dritte Rad", kurz: "Zeit, Form und Farbe drehen gegeneinander. Jede Drehung zieht einen Zettel, eine Begegnung und eine Übung.",
    ziel: "/beta/drittes-rad/?sprache=de", neuesFenster: true, bild: "b/bilder/schau/drittes-rad.jpg", bildAlt: "Das Dritte Rad: drei Ringe auf gelbem Grund, aussen Zeichen, in der Mitte ein Farbrad", weiter: "Öffnen" },
  // Das Lab gehört dazu (8. Dezember 2026, Christian: «dass das Lab auch noch dazu gehört»); die Lab-Seiten selbst bleiben noindex
  { slug: "lab", name: "Ornament Lab", kurz: "Ein Bild wird Material, Operationen verändern es, der Verlauf bleibt erhalten.",
    ziel: "/beta/lab/", neuesFenster: true, bild: "beta/lab/og-lab.jpg", mass: [1200, 630], ganz: true, bildAlt: "ORNAMENT LAB: fünf Fassungen eines gemalten Gesichts auf rotem Grund, darunter der Satz «Ein Bild wird Material.»", weiter: "Öffnen" },
];
// Die Theorie der Kunst (Probeseite alpha/theorie/, vier Sprachen) als Stück auf der Seite «Theorie»
export const THEORIE = { slug: "theorie", name: "Theorie der Kunst", kurz: "Ein Kerntext, neun Bereiche und 60 verknüpfte Zettel, als Ornament in der Mitte. Probeseite: Sie wächst und verändert sich.",
  ziel: "/alpha/theorie/", neuesFenster: true, bild: "alpha/theorie/og-theorie.png", mass: [1200, 630], ganz: true, bildAlt: "Theorie der Kunst: links Titel und Leitsatz, rechts der Körper der Theorie aus feinen Linien", weiter: "Zur Theorie der Kunst" };
export const ZEIGEN = [
  { slug: "drittes-rad", name: "Das Dritte Rad", kurz: "Zeit, Form und Farbe drehen gegeneinander. Jede Drehung zieht einen Zettel, eine Begegnung aus ORNA und eine Übung aus OMNA COLOR.",
    ziel: "/beta/drittes-rad/?sprache=de", neuesFenster: true, bild: "b/bilder/schau/drittes-rad.jpg", bildAlt: "Das Dritte Rad: drei Ringe auf gelbem Grund, aussen Zeichen, in der Mitte ein Farbrad", weiter: "Drehen" },
  { slug: "omna-color", name: "OMNA COLOR", kurz: "Zwei Farbräder drehen gegeneinander. Was sie zeigen, wird eine Gestaltungsübung: 180 gibt es.",
    ziel: "apps/omna-color/", bild: "b/bilder/schau/omna-color.jpg", bildAlt: "OMNA COLOR: zwei ineinanderliegende Farbräder mit sieben Feldern auf schwarzem Grund", weiter: "Zur App" },
];

/** Die sieben Apps. Sie bleiben, wie sie sind; hier steht nur ihre Darstellung. */
// Bilder der Apps (seit 20. Oktober 2026, Wunsch: «alle stilvoll re-designt, nicht dieses farbige Durcheinander … alles stilisiert, zur Seite passend»):
// sieben gezeichnete Tafeln aus tools/b-app-bilder.mjs (SVG, hell und dunkel), je App ein Motiv aus ihrer Mechanik; vorher die Standbilder und Symbole der Apps.
export const APPS = [
  { slug: "the-fictory", name: "The Fictory", gattung: "Bild und Video", kurz: "Ein Bild zerfällt, ordnet sich neu und setzt sich wieder zusammen.",
    text: "Leg ein Bild auf die Werkbank: Es zerfällt in seine Teile, ordnet sich neu, hinterlässt Spuren und setzt sich am Ende neu zusammen. Eine Animation, sechs Standbilder und ein Video. Wer will, gibt eine Regel aus ORNA mit; sie bestimmt den Eingriff.",
    fuer: "Für alle, die sehen wollen, was ein Bild noch sein könnte.",
    url: "alpha/the-fictory/", app: "alpha/the-fictory/?installieren", bild: "b/bilder/apps/the-fictory.svg", bildDunkel: "b/bilder/apps/the-fictory-dunkel.svg", bildAlt: "The Fictory, gezeichnet: ein Raster von Kacheln, jede aus ihrer Herkunft gewandert und gedreht, mit Spuren und Fäden",
    beispiele: [
      // Seit 13. November 2026 zuerst der Film, den Christian an dem Tag geschickt hat (ein Bergfoto, 31 s ohne Ton, 810 × 1080); hier 540 × 720
      // (ffmpeg: scale=540:720:flags=lanczos, libx264 crf 30; in 720 × 960 wären es 7 MB). Der bisherige Film (ein Gemälde) bleibt als zweiter.
      { art: "video", datei: "assets/beispiele/the-fictory-berg.mp4", bild: "assets/beispiele/the-fictory-berg.jpg", mass: [540, 720], text: "Ein ganzer Lauf mit einem Bergfoto: Das Bild wird in Felder geteilt und zerfällt in seine Teile, die Teile wandern über Höhenlinien und drehen sich, und am Ende steht der Berg wieder da. Gerechnet aus der App, ohne Ton." },
      { art: "video", datei: "assets/beispiele/the-fictory.mp4", bild: "assets/beispiele/the-fictory.jpg", mass: [540, 720], text: "Ein ganzer Lauf mit einem Gemälde: Das Bild zerfällt in seine Teile, die Teile wandern als Spuren über Höhenlinien, Fäden verbinden sie, und am Ende setzt sich das Bild wieder zusammen. Gerechnet aus der App, ohne Ton." },
    ],
    bewegung: "So arbeitet The Fictory: Das Bild zerfällt in seine Teile, die Teile wandern, Fäden verbinden sie, und am Ende setzt sich das Bild wieder zusammen.",
    zeichen: "teile" },
  { slug: "phorma-i", name: "PHORMA I", gattung: "Bild und Video", kurz: "Ein Foto wird ein Film: Fragmente, Verwandlung oder Relief-Flug.",
    text: "Aus einem Foto wird ein Film: Es zerfällt in Linien, Formen und Farben, verwandelt sich in Funken, Glas, Scherben, Echo und Gebirge oder wird im Flug erkundet. Das Ergebnis ist ein Video im Hochformat für Social Media. Alles rechnet auf deinem Gerät; das Bild verlässt es nicht.",
    fuer: "Für alle, die aus einem Bild ein Reel machen wollen, ohne Schnittprogramm.",
    url: "alpha/bildfragmentieren/", app: "alpha/bildfragmentieren/?installieren", bild: "b/bilder/apps/phorma-i.svg", bildDunkel: "b/bilder/apps/phorma-i-dunkel.svg", bildAlt: "PHORMA I, gezeichnet: ein Kristall aus Scherben, Dreiecke über einer Scheibe, eine Scherbe in Blau",
    beispiele: [
      // Seit 13. November 2026 zuerst der Film, den Christian an dem Tag geschickt hat («phorma-i-2026-11-13-1143», 19 s ohne Ton, 1080 × 1350);
      // hier 720 × 900 (ffmpeg: scale=720:900:flags=lanczos, libx264 crf 30). Der bisherige Film (Verwandlung, Saturn) bleibt als zweiter.
      { art: "video", datei: "assets/beispiele/phorma-i-fragmente.mp4", bild: "assets/beispiele/phorma-i-fragmente.jpg", mass: [720, 900], text: "Der Ablauf «Fragmente» in vier Schritten: Linien zeichnen das Bild nach, Formen aus Dreiecken füllen es, die Farben kommen dazu, und am Ende setzen Scherben das Bild zusammen. Gerechnet aus der App, ohne Ton." },
      { art: "video", datei: "assets/beispiele/phorma-i.mp4", bild: "assets/beispiele/phorma-i.jpg", mass: [540, 676], text: "Der Ablauf «Verwandlung» mit einem Foto des Saturn: Funken strömen, verdichten sich zu einem Glaskörper, er zerspringt in Scherben, daraus wird ein Gebirge aus Höhenlinien im Streiflicht – und am Ende das Foto. Gerechnet aus der App, ohne Ton." },
    ],
    bewegung: "So arbeitet PHORMA I, in drei Abläufen: «Fragmente» montiert das Foto aus Linien, Formen und Farben; «Verwandlung» führt über Funken, Glaskörper, Scherben, Echo und Gebirge zum Foto; der «Relief-Flug» fliegt über die Formen, bis das Bild flach daliegt. Die Tafel zeigt die Scherben.",
    zeichen: "scherbe" },
  { slug: "phorma-ii", name: "PHORMA II", gattung: "Bild und Video", kurz: "Sechs Effekte für Foto und Video, von Physarum über die Wellenwanne zur Montage.",
    text: "Ein wachsendes Netz findet die Formen des Bilds, eine Lichtebene tastet die Tiefe ab, das Bild liegt unter bewegtem Wasser, weht als Seidentuch, läuft in Streifen aus oder zerfällt im Takt in Rechtecke. Jeder Effekt einzeln oder als Kette, aus Foto oder Video. Ein Video im Hochformat, gerechnet auf der eigenen Grafikkarte.",
    fuer: "Für Künstler:innen, Galerien und Museen, die ein Werk in Bewegung zeigen wollen.",
    url: "alpha/phorma-ii/", app: "alpha/phorma-ii/?installieren", bild: "b/bilder/apps/phorma-ii.svg", bildDunkel: "b/bilder/apps/phorma-ii-dunkel.svg", bildAlt: "PHORMA II, gezeichnet: ein Netz aus Adern, das aus fünf Keimen wächst und sich auf eine Form legt, dort in Blau",
    beispiele: [
      // Seit 13. November 2026 zuerst der Film, den Christian an dem Tag geschickt hat («phorma-ii-2026-11-13-1141», 24,3 s ohne Ton, 1080 × 1350);
      // hier 720 × 900 (ffmpeg: scale=720:900:flags=lanczos, libx264 crf 30; der Rasterdruck macht die Datei gross, 5,5 MB). Der bisherige Film bleibt als zweiter.
      { art: "video", datei: "assets/beispiele/phorma-ii-kette.mp4", bild: "assets/beispiele/phorma-ii-kette.jpg", mass: [720, 900], text: "Eine Kette in sechs Schritten: Keime wachsen zu einem Netz (Physarum), das Netz legt eine Form frei, sie wird zum Rasterdruck, dessen Platten verrutschen, und zerfällt am Ende in Rechtecke (Montage). Gerechnet aus der App, ohne Ton." },
      { art: "video", datei: "assets/beispiele/phorma-ii.mp4", bild: "assets/beispiele/phorma-ii.jpg", mass: [540, 676], text: "Eine Kette mit einem schillernden, gespiegelten Bild: ein wachsendes Netz legt sich auf die Formen (Physarum), das Bild weht als Seidentuch (Tuch) und zerfällt im Takt in Rechtecke (Montage) – bis zum Signet. Gerechnet aus der App, ohne Ton." },
    ],
    bewegung: "So arbeitet PHORMA II, in sechs Effekten, einzeln oder als Kette: ein wachsendes Netz findet seine Formen (Physarum), eine Lichtebene tastet die Tiefe ab (Tiefe), das Bild liegt unter ruhigem Wasser (Wellenwanne), das Foto weht als Seidentuch (Tuch), es wird zum Vierfarbendruck, dessen Platten verrutschen (Rasterdruck) oder es zerfällt im Takt in Rechtecke (Montage). Die Tafel zeigt eine einzige Linie, die eine Fläche füllt.",
    zeichen: "netz" },
  { slug: "phorma-iii", name: "PHORMA III", gattung: "Bild und Video", kurz: "Aus Klang wird Bild.",
    text: "Zu Musik oder einer Stimme entstehen Gewebe aus feinen Linien, ein Faden im Würfel aus Licht oder glänzende Perlen in einer Kugel aus Fäden; ein Video wird gescratcht und verfrickelt. Das Ergebnis ist ein Video mit Ton. Das Intro der bisherigen Website ist damit gerechnet.",
    fuer: "Für Musiker:innen, Sprecher:innen und alle, die zu einem Ton ein Bild brauchen.",
    url: "alpha/phorma-iii/", app: "alpha/phorma-iii/?installieren", bild: "b/bilder/apps/phorma-iii.svg", bildDunkel: "b/bilder/apps/phorma-iii-dunkel.svg", bildAlt: "PHORMA III, gezeichnet: drei Bänder aus feinen Linien wie zerknitterte Seide, eines in Blau",
    beispiele: [
      // Seit 13. November 2026 zuerst der Film, den Christian an dem Tag geschickt hat («phorma-iii-2026-11-09-2235», Würfel und Irrfahrt, 12,7 s mit Ton,
      // 1080 × 1350); hier 720 × 900 (ffmpeg aus dem Original: scale=720:900:flags=lanczos, libx264 crf 27, AAC 128 kbit/s). Das Gewebe bleibt als zweiter Film.
      // Die Kachel auf /b/apps/ zeigt weiter die Traube (Wunsch vom 30. Oktober 2026).
      { art: "video", datei: "assets/beispiele/phorma-iii-wuerfel.mp4", bild: "assets/beispiele/phorma-iii-wuerfel.jpg", mass: [720, 900], text: "Würfel und Irrfahrt zum Ton: Ein Würfel zeichnet seine Kanten, in ihm irrt ein leuchtender Faden. Mit den Einsätzen werden es drei Würfel, einmal kehrt das Bild ins Helle um. Gerechnet aus der App, mit Ton." },
      { art: "video", datei: "assets/beispiele/phorma-iii.mp4", bild: "assets/beispiele/phorma-iii.jpg", mass: [540, 676], text: "Das Gewebe zu einem Stück Musik: Flächen aus feinen Linien auf hellem Papier, bei jedem kräftigen Einsatz ein neues Bild, am Ende das Signet. Gerechnet aus der App, mit Ton." },
    ],
    bewegung: "So arbeitet PHORMA III, in fünf Effekten zum Ton: Flächen aus feinen Linien (Gewebe), ein Faden im Würfel aus Licht, wild oder ruhig (Irrfahrt, Lichtwürfel), Perlen in einer Kugel aus Fäden (Traube) oder das Video selbst, gescratcht und verfrickelt (Video). Jeder Schlag bewegt das Bild. Die Tafel zeigt das Gewebe.",
    zeichen: "faden" },
  { slug: "omna-color", name: "OMNA COLOR", gattung: "Gestaltung", kurz: "Zwei Farbräder, 180 Gestaltungsübungen.",
    text: "Zwei Farbräder mit sieben Themen drehen gegeneinander: Farbe, Linie, Form, Raum und Material, Zeit und Körper, Zufall, Symbol und Würdigung. Zeigen sie zwei Farben, verbindet die Übung beide Themen; zeigen sie dieselbe, bleibt es beim reinen Thema. Jede Übung nennt Material, Schritte, Dauer und eine Frage zum Schluss.",
    fuer: "Für Ateliers, Schulklassen, Workshops und für alle, die mit den Händen denken.",
    url: "alpha/omna-color/", app: "alpha/omna-color/?installieren", bild: "b/bilder/apps/omna-color.svg", bildDunkel: "b/bilder/apps/omna-color-dunkel.svg", bildAlt: "OMNA COLOR, gezeichnet: zwei Räder mit je sieben Feldern, aussen in sieben Farben, innen als Linie, gegeneinander gedreht",
    beispiele: { art: "omna", ids: ["001", "045", "170"] },
    bewegung: "So arbeitet OMNA COLOR: Zwei Räder drehen gegeneinander. Der Strich oben trifft zwei Felder, und aus den beiden wird eine Übung.",
    zeichen: "farbe" },
  { slug: "orna", name: "ORNA", werk: "Nebeneinander, Nacheinander", gattung: "Text und Theorie", kurz: "Eine Drehung, eine Begegnung, eine offene Frage.",
    text: "Zwei Ringe drehen gegeneinander: aussen zwanzig Künstler:innen, innen zwanzig Theoretiker:innen. Wo sie stehen bleiben, steht eine Konstellation aus dem kuratierten Bestand von 326: ein kurzer Text und eine Frage, die offen bleibt. Das Rad erzeugt keine Antworten, es erzeugt Konstellationen.",
    fuer: "Für alle, die mit einem Gedanken anfangen wollen und nicht mit einer Lösung.",
    url: "portfolio/nebeneinander-nacheinander/", app: "portfolio/nebeneinander-nacheinander/?installieren", feld: "portfolio/nebeneinander-nacheinander/feld/", bild: "b/bilder/apps/orna.svg", bildDunkel: "b/bilder/apps/orna-dunkel.svg", bildAlt: "ORNA, gezeichnet: zwei Ringe zu je zwanzig Feldern, gegeneinander gedreht; wo sie stehen bleiben, die Begegnung in Blau",
    beispiele: { art: "orna", ids: ["agnes-martin__niklas-luhmann", "sol-lewitt__george-spencer-brown", "mona-hatoum__hannah-arendt"] },
    bewegung: "So arbeitet ORNA: Zwei Ringe drehen gegeneinander und laufen aus. Wo sie stehen bleiben, treffen sich zwei Zeichen – eine Konstellation.",
    zeichen: "rad" },
  { slug: "orma", name: "ORMA", werk: "Nebeneinander, Nacheinander", gattung: "Text und Theorie", kurz: "Zehn Minuten zu zweit. Zwei Sichtweisen. Ein neuer Gedanke.",
    text: "Ein Kunst- und Denkspiel für zwei Personen an einem Gerät: drehen, lesen, einen Auftrag wählen, getrennt antworten, aufdecken, weiterdenken. Allein spielst du «Re-Entry»: Bringt das Rad dieselbe Konstellation wieder, antwortest du noch einmal, ohne die erste Antwort zu sehen. Ohne Punkte, ohne Zeitdruck, ohne Bewertung.",
    fuer: "Für Paare, Freund:innen, Kolleg:innen, Seminare und für alle, die mit sich selbst ins Gespräch kommen wollen.",
    url: "alpha/orma/", app: "alpha/orma/?installieren", bild: "b/bilder/apps/orma.svg", bildDunkel: "b/bilder/apps/orma-dunkel.svg", bildAlt: "ORMA, gezeichnet: ein Kreis, in der Mitte geteilt, links Papier, rechts Tinte; zwei Personen an einem Tisch",
    beispiele: { art: "orma", id: "eva-hesse__susan-leigh-star" },
    bewegung: "So arbeitet ORMA: Zwei Personen, zwei Gedanken zu einer Konstellation; dann wechselt die Seite, und derselbe Gedanke wird von der anderen her gelesen – der Re-Entry.",
    zeichen: "orma" },
];

/** Die vier Prüfraster (Masterprompts). Prompt und Papier liegen weiter unter alpha/. Seit 20. Oktober 2026 mit gezeichneter Tafel (tools/b-app-bilder.mjs),
 *  einem Satz zur Bewegung und einem Satz zum Ergebnis («Die Prüfraster müssen re-designt werden … analog zu den App-Beiträgen»). */
export const RASTER = [
  { slug: "nebeneinander-nacheinander", name: "Nebeneinander und Nacheinander", kurz: "Verräumlichung und Verzeitlichung als Achsen.",
    text: "Ordnet Theorien, Kunstpraxen und andere Ansätze danach, wie sie Verräumlichung und Verzeitlichung ins Verhältnis setzen. Vier Felder: Ereignis, Doppelspalt, Stilles Operieren, Ordnung. Das Raster ist die Grundlage von ORNA und ORMA.",
    achsen: { x: "Verräumlichung", y: "Verzeitlichung" }, felder: [["Ereignis", "Doppelspalt"], ["Stilles Operieren", "Ordnung"]], betont: [0, 1],
    seite: "alpha/pruefraster/", pdf: "alpha/pruefraster-nebeneinander-nacheinander.pdf", prompt: "alpha/pruefraster-anwendungsprompt-3.2.0.md", fassung: "Anwendungsprompt 3.2.0", stand: "fertig",
    anwendung: "Eine Theorie, eine Kunstpraxis, ein Manifest oder eine eigene Arbeitsweise. Der Prompt fragt nach den Unterscheidungen, mit denen der Ansatz Raum und Zeit erzeugt, und setzt ihn ins Feld.",
    bild: "b/bilder/raster/nebeneinander-nacheinander.svg", bildDunkel: "b/bilder/raster/nebeneinander-nacheinander-dunkel.svg", bildAlt: "Nebeneinander und Nacheinander, gezeichnet: zwei Achsen, vier Felder; ein Punkt wandert durch das Feld und bleibt in einem Feld stehen",
    bewegung: "So arbeitet das Raster: Ein Ansatz wird an zwei Achsen gemessen, Verräumlichung und Verzeitlichung, und landet in einem der vier Felder.", ergebnis: "eine Einordnung ins Feld entlang der acht Prüffragen, kurz oder ausführlich, mit den Unterscheidungen, die den Ansatz tragen." },
  { slug: "verteilapparat", name: "Der Verteilapparat des Körpers", kurz: "Wessen Körperereignis kommt wie weit?",
    text: "Ein Prüfinstrument dafür, wessen Körperereignis wie weit kommt, unter welcher Beschreibung, wer sie berichtigen kann und was daraus materiell folgt. Sieben Schwellen, Stimme gegen Messung, vier Felder: Ausgeliefertsein, Verhandelbare Teilhabe, Verschwinden, Privilegierte Opazität.",
    achsen: { x: "Selbstbeschreibung", y: "Fremderfassung" }, felder: [["Ausgeliefertsein", "Verhandelbare Teilhabe"], ["Verschwinden", "Privilegierte Opazität"]], betont: [0, 0],
    seite: "alpha/verteilapparat/", pdf: "alpha/verteilapparat-des-koerpers.pdf", prompt: "alpha/verteilapparat-anwendungsprompt-2.1.0.txt", fassung: "Anwendungsprompt 2.1.0", stand: "fertig",
    anwendung: "Ein Fall aus Medizin, Pflege, Schule, Sport, Behörde oder Kunst, in dem ein Körper etwas meldet. Der Prompt verfolgt die Meldung über die Schwellen und zeigt, wo sie verschwindet oder sich durchsetzt.",
    bild: "b/bilder/raster/verteilapparat.svg", bildDunkel: "b/bilder/raster/verteilapparat-dunkel.svg", bildAlt: "Der Verteilapparat des Körpers, gezeichnet: sieben Schwellen; eine Meldung läuft hindurch, an einigen Schwellen bleibt eine Spur zurück",
    bewegung: "So arbeitet das Raster: Eine Meldung des Körpers geht über sieben Schwellen; an jeder kann sie weiterkommen, verändert werden oder verschwinden.", ergebnis: "den Weg der Meldung über die sieben Schwellen, wo sie verschwindet oder sich durchsetzt, und das Feld, in dem sie landet." },
  { slug: "gesellschaftskonzepte", name: "Prüfraster für Gesellschaftskonzepte", kurz: "Einheit, Operation, Vermittlung.",
    text: "Ein voraussetzungsarmer Vorfilter für Ansätze, die eine Gesellschaftsdiagnose beanspruchen: Was gilt als Einheit der Gesellschaft, welche Operation hält sie am Laufen, und wie wird zwischen beidem vermittelt? In Arbeit, Fassung 0.4.",
    seite: "alpha/gesellschaftskonzepte/", pdf: "alpha/pruefraster-gesellschaftskonzepte-0.4.pdf", prompt: "alpha/gesellschaftskonzepte-anwendungsprompt-0.4.0.md", fassung: "Anwendungsprompt 0.4.0", stand: "in Arbeit",
    anwendung: "Ein Buch, ein Essay, ein Programm, das sagt, wie die Gesellschaft ist oder sein soll. Der Prompt prüft, ob die drei Fragen beantwortet sind, bevor er weiterliest.",
    bild: "b/bilder/raster/gesellschaftskonzepte.svg", bildDunkel: "b/bilder/raster/gesellschaftskonzepte-dunkel.svg", bildAlt: "Prüfraster für Gesellschaftskonzepte, gezeichnet: drei Kreise im Dreieck, verbunden; ein Lauf prüft sie der Reihe nach",
    bewegung: "So arbeitet das Raster: Drei Fragen der Reihe nach, Einheit, Operation, Vermittlung; erst wenn alle drei beantwortet sind, lohnt das Weiterlesen.", ergebnis: "ob Einheit, Operation und Vermittlung benannt sind, wo der Ansatz schweigt und ob er als Gesellschaftsdiagnose weiterzulesen ist." },
  { slug: "journalistische-texte", name: "Prüfraster journalistischer Texte", kurz: "Ereignis, Kontext, Übergang, Gegenprobe, Systembezüge.",
    text: "Wie macht ein journalistischer Text aus ausgewähltem Material eine Aussage, welche Unterscheidungen tragen diese Aussage, und was könnte ihre Geltung begrenzen oder verändern? Zwölf Verfahren der Gegenprobe und ein ausfüllbares Fallblatt. In Arbeit, Fassung 0.4.",
    seite: "alpha/journalistische-texte/", pdf: null, prompt: "alpha/journalistische-texte-anwendungsprompt-0.4.0.md", raster: "alpha/pruefraster-journalistische-texte-0.4.md", fassung: "Anwendungsprompt 0.4.0", stand: "in Arbeit",
    anwendung: "Ein Artikel, eine Reportage, ein Kommentar. Der Prompt liest ihn entlang von Ereignis, Kontext und Übergang und macht die Gegenprobe.",
    bild: "b/bilder/raster/journalistische-texte.svg", bildDunkel: "b/bilder/raster/journalistische-texte-dunkel.svg", bildAlt: "Prüfraster journalistischer Texte, gezeichnet: ein Text aus Zeilen; eine Marke geht die Zeilen durch, eine Zeile wird gegengeprüft",
    bewegung: "So arbeitet das Raster: Es sucht im Text das Ereignis, markiert den Kontext, folgt dem Übergang zur Aussage und macht die Gegenprobe.", ergebnis: "Ereignis, Kontext und Übergang des Textes, die zwölf Verfahren der Gegenprobe und das ausgefüllte Fallblatt." },
];

/** Die vier Leistungen (Wunsch vom 20. Oktober 2026: das Geschäft sind Webdesign, Vermittlung und Beratung, kuratorische Projekte und der
 *  Verkauf von Produkten; Soziale Arbeit, Maltherapie und die Stationen sind der Hintergrund dazu, siehe UEBER).
 *  Jeder Eintrag hat einen Gestaltungsdialog: drei Fragen mit Wahlen, aus denen ein Briefing entsteht. */
export const ANGEBOTE = [
  { slug: "webdesign", name: "Webdesign", kurz: "Websites und Apps: schnell, eigenständig, ohne Dienste von aussen.",
    text: "Eine Website, die in unter einer Sekunde da ist und nichts von Dritten lädt: keine Cookies, keine Werbung, keine Tracker, Schriften und Skripte auf dem eigenen Server. Dazu Apps, die im Browser laufen, sich auf den Startbildschirm legen lassen und ohne Netz weiterarbeiten. Gestaltet und gebaut aus einer Hand, vom ersten Gespräch bis zur Veröffentlichung, mit allem, was Suchmaschinen und Teilen brauchen. Diese Seite hier ist das Beispiel, die sieben Apps sind es auch.",
    fuer: "Für Künstler:innen, Praxen, Vereine, Galerien, Museen, Schulen und kleine Unternehmen, die eine Adresse brauchen, die bleibt, oder ein Werkzeug, das nicht in einem App-Store wohnt.",
    ablauf: ["Ein Gespräch über das, was die Seite oder die App tun soll, und für wen.", "Ein Entwurf im Browser, zum Anfassen, nicht als Bild; bei Apps ein lauffähiger Prototyp innert Tagen.", "Bau, Texte, Bilder, Veröffentlichung auf der eigenen Adresse; danach bleibt alles in deiner Hand."],
    // Zum Anschauen (13. November 2026, Christian: «Erst principessa als website referenz und gamma»). Am 20. Oktober 2026 war der Abschnitt
    // herausgenommen worden, bis Referenzen von Christian kommen; das sind sie. Bilder: tools/b-schaubilder.mjs.
    // Kaiserbühne seit 13. November 2026 (Christian: «nimm zu den referenzen website auch noch kaiserbuehne.ch auf, die habe ich auch gemacht»). Das Bild
    // ist ein Bildschirmfoto der Seite, das Christian am selben Tag geschickt hat (b/bilder/schau/kaiserbuehne.jpg; die Seite ist aus der Cloud-Sitzung nicht erreichbar).
    schau: [
      // Reihenfolge seit 8. Dezember 2026 nachmittags (Christian: «kaiserbühne, pricipesse, brillante ideen, supervisionen, gamma etc»); die ersten zwei stehen auch auf /angebot/
      { name: "Kaiserbühne", von: "Website eines Theaters", jahr: "2026", url: "https://kaiserbuehne.ch/", adresse: "kaiserbuehne.ch", bild: "b/bilder/schau/kaiserbuehne.jpg", mass: [1165, 728],
        bildAlt: "Website der Kaiserbühne: der Spielplan der Saison 2026/27 als farbige Kacheln mit den Titeln der Stücke, darüber die Kopfzeile mit Aktuell, Tickets, Spielplan, Über uns und Vermietung",
        text: "Die Website der Kaiserbühne mit dem Spielplan als farbigen Kacheln." },
      { name: "Principesse", von: "für Katharina Strickler", jahr: "2026", url: "https://principesse.ch/", adresse: "principesse.ch", bild: "b/bilder/schau/principesse.jpg", film: "b/bilder/schau/principesse.mp4",
        bildAlt: "Principesse im Film: drei gezeichnete Prinzessinnen mit Kronen und ein Hund mit Krone schweben als Figuren im Raum vor einem Nachthimmel mit Mond und Sternen",
        text: "Ein One-Pager, der mit einem kleinen Film beginnt: Die Principessa löst sich aus ihrem gezeichneten Bild, springt heraus und fliegt beim Scrollen durch die Seite. Am Ende eine Bestellkarte mit Auswahl und Vorschau." },
      // Brillante Ideen zuoberst seit 22. November 2026 (Christian: «mach wieder die Beta Seite zur Einstiegsseite und präsentiere Brillant zuoberst
      // bei den webdesign referenzen»); bis dahin war die Seite die Startseite von ornament.cloud. Bild: tools/b-schaubilder.mjs brillant
      { name: "Brillante Ideen", von: "Einstiegsseite mit Brillant", jahr: "2026", url: "/alpha/brillant/?lang=de", adresse: "ornament.cloud/alpha/brillant", bild: "b/bilder/schau/brillant.jpg",
        bildAlt: "Brillante Ideen: auf nachtblauem Grund der Schriftzug «Brillante Ideen.», der i-Punkt ist ein funkelnder Diamant, von dem feine Strahlen in Spektralfarben ausgehen",
        text: "Eine Einstiegsseite, auf der ein Brillant der i-Punkt ist. In Ruhe dreht er sich langsam und wirft feine Spektralstrahlen; wer ihn antippt und dreht, blättert durch Websites, Apps, Anwendungen, Produkte und Vermittlung, jedes mit einem Beispiel. In vier Sprachen." },
      // Supervisionen und Das Dritte Rad seit 13. November 2026 (Christian: «nimm zu den website referenzen noch dazu: Das Dritte Rad (Website als
      // Anwendung) und die Supervisionen Website (www.oberer-turm.ch)»); das Bild von Supervisionen ist sein Bildschirmfoto vom selben Tag.
      { name: "Supervisionen", von: "Website einer Ausstellung", jahr: "2026", url: "https://www.oberer-turm.ch/", adresse: "oberer-turm.ch", bild: "b/bilder/schau/supervisionen-web.jpg", mass: [1158, 742],
        bildAlt: "Website der Ausstellung «Supervisionen»: gelbes Kopfband mit dem Titel und «Werkdialog», darunter die Einladung zu einer Vernissage mit dem Bild einer liegenden Figur",
        text: "Die Website zur Ausstellung im Oberen Turm Kaiserstuhl: Programm, Vernissagen, Rückblicke und der Turm als Ausstellungsraum. Schlicht gebaut, damit sie über sechs Monate schnell nachgeführt werden kann." },
      { name: "ornament.cloud, Fassung Gamma", von: "eigene Seite", jahr: "2026", url: "/gamma/", adresse: "ornament.cloud/gamma", bild: "b/bilder/schau/gamma.jpg",   // ohne den Film von November: er zeigt noch die alten Bereiche
        bildAlt: "Gamma: die Seite als farbiges Band im dunklen Raum, mit den Bereichen Websites, Vermittlung, Kuration, Werkzeuge, Theorie und Werke",
        text: "Das ganze Angebot als Raum: sechs Bereiche auf einem Band, durch das man scrollt, auf Wunsch auch flach zum Lesen. Sie zeigt, wie weit sich eine Website von der üblichen Form entfernen kann." },
      // Spektralmenü seit 22. November 2026 (Christian: «Ich möchte dass du die seite als referenzseite für webdesign auf ornament.cloud verlinkst»),
      // zuoberst seit demselben Tag («Kannst du die referenz zuoberst platzieren?»)
      { name: "Spektralmenü", von: "Einstiegsseite mit Prisma", jahr: "2026", url: "/references/webdesign/colorpicker/", adresse: "ornament.cloud/references/webdesign/colorpicker", bild: "b/bilder/schau/spektralmenue.jpg",
        bildAlt: "Spektralmenü: ein weisser Strahl fällt auf ein Glasprisma und fächert sich zum Spektrum auf, ein Farbring um das Prisma wählt die Farbe, unten steht gross der gewählte Menüpunkt",
        text: "Eine Einstiegsseite fast ohne Text: Wer den Ring um das Prisma dreht, legt eine andere Spektralfarbe auf den Schirm, und mit jeder Farbe einen anderen Menüpunkt. Die Brechung ist gerechnet, nicht gezeichnet." },
      // Prints an zweiter Stelle seit 22. November 2026 (Christian: «neben der 2. Stelle der webdesign-referenzen»)
      { name: "Prints", von: "Einstiegsseite für Prints", jahr: "2026", url: "/references/webdesign/prints/", adresse: "ornament.cloud/references/webdesign/prints", bild: "b/bilder/schau/prints.jpg",
        bildAlt: "Prints: ein Druckbogen mit einem Frauenkopf im Vierfarbenraster aus Punkten in Gelb, Magenta, Cyan und Schwarz, mit Schnittmarken, Passerkreuzen und Farbkontrollstreifen",
        text: "Eine Einstiegsseite für Prints: Das erste Motiv entsteht als Vierfarbenraster, Platte um Platte. Darunter acht Motive, jedes mit Lupe und Ansicht an der Wand." },
      { name: "Das Dritte Rad", von: "Website als Anwendung", jahr: "2026", url: "/beta/drittes-rad/?sprache=de", adresse: "ornament.cloud/beta/drittes-rad", bild: "b/bilder/schau/drittes-rad.jpg", film: "b/bilder/schau/drittes-rad.mp4",
        bildAlt: "Das Dritte Rad im Film: das Zeichen des Rads baut sich langsam auf, ein Farbenkreis dreht über die ganze Fläche, dann erscheint die Anwendung mit den drei Ringen",
        text: "Eine Website, die man bedient statt liest: Drei Ringe drehen gegeneinander, jede Drehung zieht einen Zettel, eine Begegnung und eine Gestaltungsübung. Läuft im Browser, ohne Installation." },
      { name: "Multiverse", von: "Website als Arbeitsfläche", jahr: "2026", url: "/multiverse/", adresse: "ornament.cloud/multiverse", bild: "b/bilder/schau/multiverse.jpg",
        bildAlt: "Multiverse: vier Anwendungen nebeneinander in Spalten, ORNA, PHORMA III, Das Dritte Rad und The Fictory, darüber eine Leiste zum Ein- und Ausschalten",
        text: "Neun Anwendungen, übersichtlich zum Ein- und Ausblenden nebeneinander. Diese Art, eine Website zu gestalten, ist bei den Kund:innen zurzeit besonders beliebt." },

    ],
    dialog: [
      { frage: "Was soll entstehen?", wahlen: ["eine Website", "eine App", "beides", "weiss ich noch nicht"] },
      { frage: "Was gibt es schon?", wahlen: ["nichts", "eine alte Seite", "Texte und Bilder", "ein Logo und Farben"] },
      { frage: "Wie gross?", wahlen: ["eine Seite oder ein Werkzeug", "fünf bis zehn Seiten", "mit Shop oder Datenbank", "offen"] },
    ] },
  // Fünfte Leistung seit 13. November 2026 (Christian: «Nimm noch etwas zum Thema Fotographie: Angebote/Werke»). Der Text ist von Claude nach den
  // geschickten Bildern geschrieben (Bühne, Raum, Landschaft) und knapp gehalten: was genau angeboten wird, zu welchem Preis und für wen, bestätigt Christian.
  // Produkte an zweiter Stelle, nach Webdesign, seit 22. November 2026 (Christian: zuerst «da vor den Fotografien», dann
  // «Nimm die produkte im Angebot an 2. Stelle nach Webdesign»);
  // auf der Startseite und /angebot/ führt «Produkte» zuerst auf die Prints-Seite (references/webdesign/prints/?von=angebot).
  { slug: "produkte", name: "Produkte", kurz: "Werke, Prints, Editionen und Auftragsarbeiten, klassisch und digital.",
    text: "Werke auf Papier und Leinwand, Prints in kleinen Auflagen, Installationen mit Bild, Bewegung und Ton, Arbeiten für Räume und Bildschirme. Dazu Editionen aus dem Zettelkasten: das Buch, das Kartenset, das Poster und die Notizbücher, gedruckt auf Bestellung. Bestellt wird per Mail, bezahlt per QR-Rechnung oder TWINT; Versand in der Schweiz inbegriffen. Auftragsarbeiten für Häuser, Firmen und Private nach Gespräch.",
    fuer: "Für Sammler:innen, Architekt:innen, Firmen, Gemeinden, Häuser und für alle, die ein Werk oder ein Buch für einen bestimmten Ort suchen.",
    ablauf: ["Aussuchen auf der Seite «Werke» oder ein Gespräch über den Ort und das, was er braucht.", "Bestellung per Mail, Bestätigung mit Rechnung; bei Auftragsarbeiten ein Entwurf als Skizze oder bewegte Vorschau.", "Versand versichert, oder Werk, Montage und Übergabe mit Zertifikat."],
    dialog: [
      { frage: "Was?", wahlen: ["ein Print oder Original", "ein Buch, Karten, ein Poster", "eine Auftragsarbeit", "etwas für einen Bildschirm"] },
      { frage: "Für welchen Ort?", wahlen: ["eine Wohnung", "ein Büro oder Empfang", "einen öffentlichen Raum", "ein Geschenk"] },
      { frage: "Wie viele?", wahlen: ["eines", "eine kleine Reihe", "eine Auflage", "offen"] },
    ] },
  { slug: "vermittlung", name: "Vermittlung und Beratung", kurz: "Seminare, Workshops, Projekte mit Schulen und Teams; Beratung für Institutionen.",
    text: "Halbe Tage, ganze Tage, Projektwochen oder Reihen: Beobachten zweiter Ordnung, Systemtheorie ohne Hürden, Kunst als Werkzeug für Gruppen. Dazu Beratung für Wohnheime, Werkstätten, Stiftungen und Schulen, die Kunst zu einem Teil ihrer Arbeit machen wollen: ein Atelier aufbauen, Werke von Klient:innen zeigen, Maltherapie als Angebot einrichten. Der Hintergrund dafür sind 25 Jahre Soziale Arbeit in Institutionen und die Ausbildung in Maltherapie.",
    fuer: "Für Schulen, Museen, Unternehmen, Verwaltungen, Praxisteams, Weiterbildungen und für Institutionen mit Menschen, die mehr können, als man ihnen zutraut.",
    ablauf: ["Ein Gespräch über die Gruppe oder das Haus und die Frage, die mitkommt.", "Ein Vorschlag mit Ablauf, Dauer, Material und Preis.", "Der Tag, die Woche oder die Begleitung über ein Jahr; zum Schluss eine Präsentation im Haus oder im Netz."],
    dialog: [
      { frage: "Wer?", wahlen: ["eine Schulklasse", "ein Team aus einem Betrieb", "ein Wohnheim, eine Werkstatt, eine Stiftung", "ein offener Kurs"] },
      { frage: "Was?", wahlen: ["ein Seminar oder Workshop", "eine Projektwoche", "ein Atelier aufbauen", "Beratung zu Kunst im Haus"] },
      { frage: "Wie lange?", wahlen: ["zwei Stunden", "ein halber oder ganzer Tag", "eine Reihe", "ein Jahr"] },
    ] },
  { slug: "kuration", name: "Kuratorische Projekte", kurz: "Ausstellungen denken, ordnen, hängen.",
    text: "Vom Konzept bis zur Finissage: Werke auswählen, Räume lesen, Texte schreiben, mit Künstler:innen und Hausherren verhandeln, die Hängung bauen, die Vermittlung mitdenken. Zuletzt «Supervisionen», sechs Monate im Oberen Turm Kaiserstuhl mit neun Künstler:innen, für Pro Kaiserstuhl und die Gemeinde Zurzach (2026), davor ein Jahr lang Werke von Klient:innen im Behmen in Aarau, für das BKS Aargau und die Stiftung FARO (2024).",
    fuer: "Für Gemeinden, Kunsträume, Galerien, Stiftungen, Firmen mit Räumen und Künstler:innen, die eine Ausstellung nicht allein stemmen wollen.",
    ablauf: ["Ein Rundgang durch den Raum, mit dem Thema im Kopf.", "Konzept, Auswahl und Ablauf als Papier, Budget und Termine dazu.", "Aufbau, Eröffnung, Begleitprogramm, Abbau."],
    // Website von «Supervisionen» seit 13. November 2026 genannt (Christian: «inklusive website www.oberer-turm.ch»)
    referenzen: [["2026", "«Supervisionen», Oberer Turm, Kaiserstuhl: sechs Monate, neun Künstler:innen; für Pro Kaiserstuhl, Gemeinde Zurzach. Ausstellung und Website.", "https://www.oberer-turm.ch/", "oberer-turm.ch"], ["2024", "Ausstellung mit Werken von Klient:innen, Behmen, Aarau: ein Jahr; für das BKS Aargau und die Stiftung FARO"]],
    // Bildschirmfoto vom Handy, von Christian am 13. November 2026 geschickt («Supervisionen website smartphone»)
    schau: [{ name: "Supervisionen", von: "Website der Ausstellung", jahr: "2026", url: "https://www.oberer-turm.ch/", adresse: "oberer-turm.ch", bild: "b/bilder/schau/supervisionen.jpg", bildAlt: "Die Website der Ausstellung «Supervisionen» auf dem Handy: gelbes Kopfband, der Titel «Der Obere Turm als Ausstellungsraum» und ein Foto des Turms über den Dächern von Kaiserstuhl", text: "Die Website zur Ausstellung: Programm, Vernissagen und der Turm als Ausstellungsraum. Auch sie stammt von Christian Strickler." }],
    // Ansichten aus «Supervisionen» (fotos, fotosTitel) standen vom 13. November bis 10. Dezember 2026 hier; Christian: «Ansichten bitte weg». Die Website bleibt unter «Zum Anschauen».
    dialog: [
      { frage: "Welcher Raum?", wahlen: ["ein Haus mit Geschichte", "ein White Cube", "ein öffentlicher Ort", "ein Büro oder Betrieb"] },
      { frage: "Wer stellt aus?", wahlen: ["eine Person", "eine Gruppe", "eine Sammlung", "offen"] },
      { frage: "Wann?", wahlen: ["in drei Monaten", "in einem Jahr", "nächstes Jahr", "offen"] },
    ] },
  { slug: "fotografie", name: "Fotografie", kurz: "Foto-Aufträge aller Art, vom Porträt bis zur Landschaft.",
    text: "Foto-Aufträge aller Art: Menschen, Anlässe, Räume, Orte, Produkte, Werke, Bühne und Landschaft. In Farbe oder Schwarzweiss, für Website, Presse und Druck. Die Bühnenbilder hier sind für die Kaiserbühne entstanden.",
    fuer: "Für Firmen, Häuser, Vereine, Theater, Künstler:innen und Private: für alle, die gute Bilder brauchen.",
    ablauf: ["Ein Gespräch über das, was fotografiert werden soll, wo und wofür.", "Die Aufnahme, dort, wo es stattfindet: bei dir, am Anlass, drinnen oder draussen.", "Eine Auswahl bearbeiteter Bilder, in den Grössen, die du brauchst."],
    fotos: "buehne", ohneJev: true,   // noch nicht in der jev-Tabelle (tools/build-b-jev.mjs)
    dialog: [
      { frage: "Was?", wahlen: ["eine Probe oder Aufführung", "eine Ausstellung", "ein Raum oder ein Haus", "etwas anderes"] },
      { frage: "Wofür?", wahlen: ["Website", "Presse", "Druck", "Archiv"] },
      { frage: "Wie viel?", wahlen: ["ein Termin", "ein Tag", "eine Reihe", "offen"] },
    ] },

];

/** Produkte der Werkstatt (Print on Demand). Die Dateien erzeugt tools/build-b-pod.mjs; die Angaben sind für Amazon KDP vorbereitet. */
export const PRODUKTE = [
  { slug: "zu-seiner-zeit-buch", name: "Zettelkasten", untertitel: "49 Zettel zu Operation, Kunst, Gesellschaft und künstlicher Kommunikation", art: "Taschenbuch, 6 × 9 Zoll (15,24 × 22,86 cm), Innenteil schwarzweiss",
    datei: "pod/zu-seiner-zeit-buch-innen.pdf", cover: "pod/zu-seiner-zeit-buch-cover.pdf",
    beschreibung: "Sieben Zyklen, sieben Strophen je Zyklus: 49 Zettel von der Brücke bis zur Zukunft. Jeder Zettel hat einen Leitsatz, einen Text von rund hundert Wörtern und vier Verweise in Soziologie, Philosophie, Kunst und Literatur. Ein Zettelkasten zum Lesen in jeder Reihenfolge.",
    schlagworte: ["Systemtheorie", "Zettelkasten", "Kunsttheorie", "Soziologie", "Künstliche Kommunikation", "Plattform", "Beobachtung"],
    kategorien: ["Sachbuch › Soziologie › Theorie", "Kunst › Kunsttheorie"], preis: "CHF 19.90 / EUR 18.90 (Vorschlag)" },
  { slug: "zu-seiner-zeit-karten", name: "Zettelkasten – 49 Karten", untertitel: "Ein Zettelkasten als Kartenset", art: "49 Karten A6, Vorderseite Leitsatz, Rückseite Text; als PDF zum Druck",
    datei: "pod/zu-seiner-zeit-karten.pdf",
    beschreibung: "Die 49 Leitsätze als Karten: ziehen, legen, verbinden. Auf der Rückseite der ganze Zettel. Für Seminare, Ateliers und den Schreibtisch.",
    schlagworte: ["Kartenset", "Impulskarten", "Seminar", "Systemtheorie", "Kunst", "Coaching", "Zettelkasten"],
    kategorien: ["Spiele und Karten"], preis: "CHF 29.– (Vorschlag)" },
  { slug: "das-feld-poster", name: "Das Feld", untertitel: "Die 49 Zettel als Ornament, A2", art: "Poster A2 (420 × 594 mm), schwarz auf weiss, als PDF zum Druck",
    datei: "pod/das-feld-a2.pdf",
    beschreibung: "Sieben mal sieben: alle 49 Titel und Leitsätze auf einem Blatt, als Feld. Zum Aufhängen im Atelier, im Büro, im Seminarraum.",
    schlagworte: ["Poster", "Typografie", "Systemtheorie", "Zettelkasten", "Ornament", "Kunstdruck", "Beobachtung"],
    kategorien: ["Wandbilder und Poster"], preis: "CHF 39.– (Vorschlag)" },
  { slug: "notizbuecher", name: "Sieben Notizbücher", untertitel: "Ein Umschlag je Zyklus", art: "Notizbuch 6 × 9 Zoll, 120 Seiten liniert; Umschläge als PDF (KDP-Vorlage mit Rücken 0,3 Zoll)",
    datei: "pod/notizbuch-umschlaege.pdf",
    beschreibung: "Sieben Notizbücher, eines je Zyklus: Operation, Rekursion, Adresse, Koppelung, Kunst, Plattform, Zukunft. Auf dem Umschlag der Name des Zyklus, sein Satz und das Ornament seiner sieben Zettel.",
    schlagworte: ["Notizbuch", "Journal", "Systemtheorie", "Kunst", "Ornament", "Geschenk", "Zettelkasten"],
    kategorien: ["Schreibwaren"], preis: "CHF 12.90 je Buch (Vorschlag)" },
];

/** Über Christian Strickler. Nur, was belegt ist (Impressum, Termine, Video «Mensch, Niklas!»). */
export const UEBER = {
  text: [
    "Christian Strickler lebt und arbeitet zwischen Zürich, Basel und Aarau. Er macht Theorie zu Dingen, die man anfassen kann: einen Zettelkasten, ein Rad, das Künstler:innen und Theoretiker:innen zusammenbringt, Farbräder mit Übungen, Maschinen, die aus Fotos und Tönen Bilder machen, und Prüfraster, mit denen sich Theorien, Texte und Körperereignisse befragen lassen.",
    "Drei Leistungen: Webdesign, Vermittlung und Beratung, kuratorische Projekte. Er gestaltet und baut Websites und Apps, leitet Seminare und Projekte mit Schulen und Teams, berät Institutionen, die Kunst zu einem Teil ihrer Arbeit machen wollen und kuratiert Ausstellungen. Dazu fotografiert er Bühnen, Räume und Orte und verkauft Werke, Prints und Editionen.",
    "Alles auf dieser Seite läuft ohne Dienste von aussen: keine Cookies, keine Werbung, keine Tracker. Besuche werden ohne Cookies gezählt. Die Apps rechnen auf deinem Gerät; deine Bilder verlassen es nicht.",
  ],
  hintergrund: {
    titel: "Hintergrund",
    text: [
      "Seit 1998 arbeitet Christian Strickler in der Sozialen Arbeit, in Wohnheimen, Werkstätten und Stiftungen für Menschen mit Behinderung: Stiftung Wagerenhof, NOVEOS Zürcher Oberland, wohnstätten zwyssig, Stiftung Züriwerk, Stiftung Kind & Autismus, Stiftung FARO in Windisch. Dort hat er Ateliers mit aufgebaut, Werke von Klient:innen gezeigt und gelernt, wie Kunst in einem Haus wirkt, das nicht für Kunst gebaut ist.",
      "Dazu kommen das Studium der Germanistik an der Universität Zürich (1994–1998), die Fachhochschule für Soziale Arbeit St. Gallen (2011–2013) und die Ausbildung in Maltherapie am iac Zürich (2022–2025).",
      "Kuratorisch zuletzt: ein Jahr lang Werke von Klient:innen im Behmen in Aarau, für das BKS Aargau und die Stiftung FARO (2024), und «Supervisionen» im Oberen Turm Kaiserstuhl, sechs Monate, neun Künstler:innen, für Pro Kaiserstuhl und die Gemeinde Zurzach (2026).",
    ],
  },
  liste: { titel: "Wenn etwas fertig ist, schreibe ich", text: "Kein Rhythmus und keine Ankündigungen. Eine kurze Mail, wenn eine App, ein Werk oder ein Text so weit ist, dass man damit arbeiten kann.", mailto: "mailto:info@ornament.cloud?subject=Liste&body=Bitte%20nimm%20mich%20in%20die%20Liste%20auf." },
};

/** Stichworte für Suchmaschinen je Seite (Deutschschweiz zuerst). */
export const SEO = {
  start: "Christian Strickler Zürich Basel Aarau, Webdesign Aargau, App Design Schweiz, Kuration Ausstellung, Systemtheorie Zettelkasten, Kunst und Theorie",
};
