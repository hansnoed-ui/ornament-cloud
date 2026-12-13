# Muster – Notizen für später (ab 13.12.2026)

Aus der Arbeit an Reel 23 «Was ein Muster festhält» (Spektakel-Fassung). Noch nichts davon ist gebaut.
Ziel: eine «Musterseite» für ornament.cloud, inhaltlich und visuell Schritt für Schritt vertieft.
Getrennt nach Stimmen (Skill `begriffsarbeit`): **Christian** wörtlich, **Quellen** mit Stelle oder «prüfen», **Claude** als Vorschlag.

## 1. Christian (wörtlich, 13.12.2026)

> «mir gefällt dieses reel ausnehmend gut. […] was mir auch ausnehmend gut gefällt ist die animation. daran sollten wir arbeiten,
> das eignet sich auf für webdesign etc. aber zuerst: reel in englisch, italienisch, französisch»

> «Also wegen dieser Muster Sache (auch hier: Notizen für später): ich finde diese Auseinandersetzung folgerichtig für ganz
> ornament.cloud und ich möchte das inhaltlich und visuell schritt für schritt stark vertiefen. dazu habe ich verschiedene
> Assoziationen. Von den Animationen gefallen mir hier im reel vor allem die letzten beiden (streifen und wurzeln, Muster am
> Schluss) und der Anfang, muster in der fläche (diese drei nur als startpunkt für weitere vertiefungen). Zum Muster, inhaltlich:
> Es gibt ja das Musterbeispiel, Stoffmuster, die Musterung, psychologische und physiologische Mustererkennung etc, das heisst für
> mich: das Muster hat sicher eine lange Kulturgeschichte, spielt wohl bei der Industrialisierung und der Textilmaschinen Industrie
> etc eine grosse Rolle und ist erneut wieder sehr aktuell, was Überwachung, aber auch Sicherheit etc anbelangt. Zusätzlich
> interessant: wie KI mit Mustern arbeitet, was dabei Muster sind etc. Meine Idee wäre, für ornament.cloud eine "Musterseite" zu
> entwickeln. Von den Anfange der Kultur bis zur heutigen und zukünftigen Zeit. Was sind Muster, wer hat über Muster geschrieben
> oder nachgedacht, in welche Bereiche ist das Muster im Laufe der Geschichte gewandert? Ganz spannend ist für mich auf das
> französische Motiv: theoretische zb gefasst von Niklas Luhmann mit der Unterscheidung von Motiv und Charakter (Streifen und
> Wurzeln?), mit welcher die moderne Gesellschaft anhand von Romanfiguren eine Beobachtungsschema erlernte, in welche eine Figur
> aufgrund von einem Charakter (fest) und Motiven (wechseln) eine Art Lebensreise durchlebt. Also gerade diese Biographische
> Erzählform, die in Zeiten von Profile, Portfolios und Kompentenzprofilen einerseits überholt scheint, andererseits sich immer
> noch sehr fest in unseren allen Köpfen und Kommunikationen eingenistet hat...»

## 2. Bild: drei Startpunkte aus Reel 23

Code der Spektakel-Fassung in `docs/muster/reel23/` (Lichtkern nach Christians `lichtkern.js` / `lg-x.js`; ohne Ton, Schriften, Zeiten).
Die Szenen stehen in `reel.js` als `[gewicht(t), kamera(t), zeichnen(t, w)]`.

| Christian nennt | Szene in `reel.js` | Was sie macht |
|---|---|---|
| Anfang, «muster in der fläche» | 1+2, `p4m`-Kacheln | Raute, achtstrahliger Stern, Kreise (Symmetriegruppe p4m), Kamera streift flach darüber; die Fläche faltet sich zur Wendel |
| «streifen und wurzeln» | 5–7, Kngwarreye | Staub aus Licht, sechs breite Bahnen aus je neun Linien, Wurzeln, die sich verzweigen |
| «Muster am Schluss» | 8 + Schluss, Torusknoten (3,7) | ein roter Kopf läuft die Linie entlang, die Farbe wechselt je Runde; am Ende dieselbe Stelle |

Vorschlag für Web: dieselben Szenen als Leinwand hinter Text, an den Scroll gebunden statt an die Stimme (die Zeit `t` kommt vom
Scroll), mit 2D-Fassung bei verlorenem WebGL (Regel in `CLAUDE.md`). Der Lichtkern ist reines Canvas 2D, braucht also kein WebGL.

## 3. Wortfeld und Bereiche (Christians Liste, von Claude geordnet: Vorschlag)

- **Wort:** Musterbeispiel (Vorbild, Norm), Stoffmuster (Rapport, Probe), Musterung (Prüfung, Auslese, Militär), Mustererkennung
  (Wahrnehmung, Gestalt). Im Deutschen getrennt: *Muster* und *Motiv*. Im Französischen ein Wort: *le motif* ist das Muster auf
  dem Stoff, das Motiv in der Musik und der Beweggrund einer Handlung. (Im Reel steht «le motif» schon unter MUSTER.)
- **Anfänge:** eingeritzte Rautenmuster auf Ocker aus der Blombos-Höhle, Südafrika, rund 75 000 Jahre (Alter und Lesart prüfen).
- **Textil und Industrie:** Jacquard-Webstuhl mit Lochkarten (1804, prüfen); Ada Lovelace 1843 in ihren Notizen zur Analytical
  Engine sinngemäss: die Maschine webe algebraische Muster, wie der Jacquard-Webstuhl Blumen und Blätter webe (Stelle prüfen).
  Damit führt eine Linie vom Stoffmuster zum Programm.
- **Überwachung und Sicherheit:** Biometrie (Fingerabdruck, Gesicht, Gang), Bewegungsmuster, Verhaltensprofile; auf der anderen
  Seite Sicherheitsmuster, die schützen: Guillochen auf Banknoten, Wasserzeichen, Tarnmuster.
- **KI:** Mustererkennung als alter Name des Fachs; ein Netz lernt Muster aus Beispielen (Musterbeispiel im wörtlichen Sinn).
  Offene Frage für die Seite: Ist das, was ein Netz «erkennt», ein Muster im Sinn des Ornaments (Wiederholung mit Abweichung)
  oder nur eine Häufung?
- **Wer über Muster nachgedacht hat** (Auswahl, alle Stellen prüfen): Owen Jones, *The Grammar of Ornament* (1856);
  Alois Riegl, *Stilfragen* (1893); Anni Albers, *On Weaving* (1965); Christopher Alexander, *A Pattern Language* (1977);
  Gregory Bateson, «the pattern which connects», *Mind and Nature* (1979); Ernst Gombrich, *The Sense of Order* (1979);
  Alfred Gell, *Art and Agency* (1998); Luhmann, *Die Kunst der Gesellschaft* (1995), zum Ornament; Esther Mahlangu und
  Emily Kame Kngwarreye als Malerinnen (Reel 23). Was schon im Repo steht: `docs/skizzen.md` (Rapport, Rhythmus, Motiv),
  `docs/gotische-linie.md`.

## 4. Motiv und Charakter (Begriffsarbeit, offen)

**Quelle zu finden:** Christian schreibt die Unterscheidung Motiv/Charakter Luhmann zu (Roman, Beobachtung von Figuren,
Lebenslauf). Stelle noch nicht gefunden. Kandidaten zum Nachsehen: *Die Realität der Massenmedien* (1996), Kapitel
Unterhaltung (Roman, Beobachtung zweiter Ordnung, Motivverdacht); *Gesellschaftsstruktur und Semantik*, Band 3, «Individuum,
Individualität, Individualismus»; Aufsätze zum Lebenslauf. Erst zitieren, wenn die Stelle da ist; sonst «sinngemäss».

Christians Frage «(Streifen und Wurzeln?)» – drei Lesarten, Vorschlag:

- **A. Streifen = Charakter, Wurzeln = Motive.** Die Bahnen sind fest und laufen durch das ganze Bild, die Wurzeln verzweigen sich
  und suchen. Kostet: Die Wurzeln sind bei Kngwarreye kein Wechsel, sondern das, was trägt (das Unsichtbare unter der Erde).
- **B. Umgekehrt: Wurzeln = Charakter, Streifen = Motive.** Was hält, liegt unten und ist unsichtbar; was man sieht, sind wechselnde
  Bahnen an der Oberfläche. Kostet: widerspricht dem Bild im Reel, wo die Bahnen ruhig liegen und die Wurzeln wachsen.
- **C. Das Profil als Muster ohne Charakter.** Heute wird nicht mehr ein fester Charakter mit wechselnden Motiven beobachtet,
  sondern ein Profil aus Mustern (Klicks, Bewegungen, Kompetenzen), das keinen Kern behauptet. Die biografische Erzählung bleibt
  trotzdem im Kopf. Kostet: verlässt das Bild Streifen/Wurzeln und braucht ein eigenes (etwa der Feed im Reel).

Empfehlung: C als Leitfrage der Seite, A als Bild dafür, wie die Moderne gelernt hat zu beobachten. Grund: C trägt Christians
Satz über Profile und Portfolios, A gibt die Szene dazu, die er schon mag. Der Widerspruch zwischen A und Kngwarreyes Wurzeln
bleibt als offene Frage stehen, statt geglättet zu werden.

## 5. Nächste Schritte (wenn Christian sagt)

1. Stelle bei Luhmann suchen (Wiki `hansnoed-ui/wissen` zuerst).
2. Konzept der Musterseite als Claude Doc: Stationen von den Anfängen bis KI, je ein Bild aus dem Lichtkern.
3. Eine Probeszene für Web: Kachelfläche an den Scroll gebunden, 390 px und dunkel geprüft.
