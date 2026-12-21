# Muster – Notizen für später (ab 13.12.2026)

Aus der Arbeit an Reel 23 «Was ein Muster festhält» (Spektakel-Fassung). Noch nichts davon ist gebaut.
Ziel: eine «Musterseite» für ornament.cloud, inhaltlich und visuell Schritt für Schritt vertieft.
Getrennt nach Stimmen (Skill `begriffsarbeit`): **Christian** wörtlich, **Quellen** mit Stelle oder «prüfen», **Claude** als Vorschlag.

## Regeln für die Arbeit an der Seite

Bis 21.12.2026 in der `CLAUDE.md` an der Wurzel; Text unverändert.

- **Musterseite (seit 13.12.2026):** `muster/index.html` ist die Quelle und wird von Hand gepflegt (kein Erzeuger); Lichtbild in `muster/licht.js`, Szenen und
  Werkzeuge in `muster/szenen.js` (bei Änderung `?v=` erhöhen). `muster/licht.js` bindet auch `/prozesse/` ein (17.12.2026): dort die Marke mitziehen. Zitate nur, wenn die Stelle gelesen ist; Christians Sätze, fremde Quellen und Claudes
  Texte getrennt (`docs/muster.md`, Protokoll `docs/muster/probe/LIESMICH.md`). Test: `tests/muster.test.mjs`; Browser-Prüfungen in `docs/muster/probe/*.js`.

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

Code der Spektakel-Fassung in `docs/muster/reel23/` (die Seite heisst dort `seite.html`, nicht `index.html`, damit der Sitemap-Test sie nicht für eine Seite der Website hält; Lichtkern nach Christians `lichtkern.js` / `lg-x.js`; ohne Ton, Schriften, Zeiten).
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
  Alfred Gell, *Art and Agency* (1998); Luhmann, *Die Kunst der Gesellschaft* (1995), zum Ornament und zu Charakter/Geschichte (Abschnitt 4); Esther Mahlangu und
  Emily Kame Kngwarreye als Malerinnen (Reel 23). Was schon im Repo steht: `docs/skizzen.md` (Rapport, Rhythmus, Motiv),
  `docs/gotische-linie.md`.

## 4. Motiv und Charakter (Begriffsarbeit, offen)

**Quelle gefunden** (13.12.2026, Christian hat das PDF geschickt): Niklas Luhmann, *Die Kunst der Gesellschaft*, Frankfurt am Main:
Suhrkamp 1995 (stw 1303, 1997; gleiche Seitenzählung). Drei Stellen, wörtlich:

**a) Kap. 3 «Medium und Form», S. 196–198: Charakter und Geschichte als «inneres Ornament».** Unmittelbar nach dem Satz
«Wenn man Kunstwerke als Kunstwerke auf ihr Formenspiel hin beobachten will, muß man nach ihrem Ornament fragen.» (S. 196):

> «Indem das Ornament sich als Verzierung ins Äußerliche verliert, entsteht es im Inneren neu. Ähnlich kann in der Dichtung
> Wortklang und Rhythmik mehr und mehr durch Wortbedeutungen ersetzt werden […]. Zum Beispiel hat eine Erzählung die
> Möglichkeit und nutzt sie, durch Bezeichnung einer Handlung zwei Unterscheidungen zugleich zu bedienen: den Handelnden zu
> charakterisieren und die Geschichte voranzutreiben.» (S. 196 f.)

> «Der moderne Individuen-Roman entsteht durch eine intensivere Nutzung dieser Möglichkeiten. Die »flachen« Helden werden
> »runde« Helden, ihre Motive werden erkennbar, die Durchhaltestärke von Motiven (typisch solche, die der Verfasser selbst
> präferiert, etwa das Profitmotiv eines Robinson Crusoe oder einer Moll Flanders) wird vorgeführt, aber zugleich kann die
> Geschichte auch Anlaß werden zur Veränderung des Charakters, zum Lernen, zur Bekehrung, zur Reue, und in dieser Form ihr
> Resultat dann dem Leser als zu übernehmende Attitüde empfehlen. In dieser Entwicklung kann die Bindung an eine moralische
> Leitlinie aufgegeben und der Leser mit Lebensmodellen und Lebenserfahrungen konfrontiert werden, die seine eigenen sein
> könnten.» (S. 197) – «flach/rund» nach E. M. Forster, *Aspects of the Novel* (1927), Fn. 47.

> Romane, die «keinerlei Rückschlüsse auf den Charakter und die Motive des Helden zulassen», beginnen mit Flauberts
> «L'education sentimentale» (1869). – «Das innere Ornament dient der Selbstbeschreibung des Kunstwerks» (S. 198).

**b) Kap. 2 «Die Beobachtung erster und die Beobachtung zweiter Ordnung», S. 142–145: Motive, Motivverdacht, Roman.**

> «Die moderne Gesellschaft aber benötigt für soziale Verhältnisse Motive, und der Bedarf für Orientierung an Motiven erzeugt
> Motivverdacht. Entsprechend geht die Führung in der Entwicklung von Latenzbeobachtungen auf das Theater und die Literatur und
> speziell auf den Roman über.» (S. 142) Die erfundenen Figuren müssen «normale, aus dem Leben gegriffene Individuen» sein;
> das Interesse verschiebt sich auf «komplexe Motivstrukturen, die verschieden gesehen werden je nachdem, ob es sich um
> Selbstbeobachtung oder um Fremdbeobachtung handelt.» (S. 142) Fussnote S. 144 f.: Wenn latente Motive kulturell
> selbstverständlich geworden sind, «kann [man] jetzt wieder mit Charakteren arbeiten, deren Motive keine Rolle mehr spielen.»

**c) Kap. 6 «Evolution», S. 357 f.: Spannung «wie ein Ornament».** Im Roman sind «Handlungen und für Handlungen Motive
erforderlich», die Erzählung bewegt sich «wie in Schlangenlinien», wie ein Labyrinth. «Wenn Spannung (wie ein Ornament) die
Einheit des Kunstwerks garantiert, kann das Charakteristische der Personen durch Individualität ersetzt werden, ohne daß
Wiedererkennbarkeit verloren ginge.» (S. 358) Dazu S. 195, Fn. 41: «Redundanz» sei «ein schönes, geradezu ornamentales Wort
[…] – die Wiederkehr einer Welle (unda).»

**d) Sprache und Motive (Christian, 13.12.2026: «wir haben bei luhmann auch die sache mit der sprache, die motive benötigt...»).**
In der *Kunst der Gesellschaft* steht nur die Nachbarschaft dazu, wörtlich:
> «Auch Kunst entzieht sich, aber auf andere Weise als indirekte Kommunikation, der strikten Anwendung des Ja/Nein-Code der
> verbalen Kommunikation.» (S. 36) – Die Dichtung legt Unterscheidungen in die Worte, die nicht ausformuliert werden, «weil
> solche Verbalisierung des Wortsinns eine Ablehnungsfähigkeit erzeugen würde, die die Kunst gerade vermeiden möchte.» (S. 200)

Die These selbst (Sprache macht jede Mitteilung annehmbar oder ablehnbar; darum braucht es Motive für die Annahme, und
dafür entstehen die symbolisch generalisierten Kommunikationsmedien wie Liebe, Geld, Wahrheit, Macht) steht sinngemäss in
*Die Gesellschaft der Gesellschaft* (1997), Kap. 2 (Sprache, Ja/Nein-Codierung; Erfolgsmedien), und in *Soziale Systeme*
(1984), Kap. 4. Stellen noch nicht nachgeschlagen: erst zitieren, wenn sie da sind.
Gefunden in Niklas Luhmann / Peter Fuchs, *Reden und Schweigen*, Frankfurt am Main: Suhrkamp 1989 (stw 848). Laut Vorwort
schrieb Luhmann «Reden und Schweigen», «Geheimnis, Zeit und Ewigkeit» und «Kommunikationssperren in der Unternehmensberatung»,
Peter Fuchs alle anderen Aufsätze. Wörtlich:

> Luhmann, «Reden und Schweigen»: «jede Kommunikation [wagt] einen Einsatz (enjeu) […], etwas aufs Spiel setzt, etwas riskiert,
> nämlich: abgelehnt zu werden.» (S. 17) – «Jede Kommunikation erzeugt also, indem sie sich selbst bestimmt, eine Bifurkation,
> verzweigt also die möglichen Anschlüsse in: Annahme oder Ablehnung. […] Es wird keine Kommunikation zugelassen, die weder
> angenommen noch abgelehnt werden möchte.» Beispiel: «So kann man die Frage, »Liebst Du mich?« oft nicht beantworten, sie aber
> auch nicht durch Schweigen beantworten, weshalb es sich dann empfiehlt, sie gar nicht erst zu stellen.» (S. 18)

> Luhmann, «Geheimnis, Zeit und Ewigkeit»: «Nur im moralischen Diskurs der Welt kann man den Motiven (auch den eigenen) nicht
> trauen […]. Das Weltgeheimnis zieht sich in die Unerkennbarkeit und die Unkommunizierbarkeit der Motivation zurück.» (S. 123)
> – «Wer seine Aufrichtigkeit kommunizieren will, handelt kontraproduktiv.» (S. 128)

> Fuchs, «Vom schweigenden Aufflug ins Abstrakte» (Lyrik): Kunstwerke, die die geläufige Realität kontingent setzen, stimmen
> «die Motivation zur Übernahme ihrer Selektivität außerordentlich» herab; darauf antwortet ein Code (schön/hässlich), der
> «über Annahme/Ablehnung von Selektionsleistungen mitentscheiden» hilft. (S. 152 f.) – Das ist die Medientheorie
> (Sprache → Ablehnbarkeit → Motive zur Annahme), auf die Kunst angewandt, aber von Fuchs, nicht von Luhmann.

Gefunden in Niklas Luhmann, «Die Autopoiesis des Bewußtseins», S. 402–446 (Zeitschrift nach Gedächtnis *Soziale Welt* 36, 1985,
prüfen; Vorabdruck eines Beitrags zur Tagung «Selbstthematisierung und Selbstzeugnis, Bekenntnis und Geständnis», Trier 1985).
Christian hat einen Scan geschickt; Text per Texterkennung, S. 404 und 434 gegen das Bild geprüft:

> «Erst auf der Ebene der Strukturmuster (zum Beispiel der Sprache) muß dann auch noch für Replikationsfähigkeit der Strukturen
> gesorgt werden, so daß man Gesten, Worte oder Bestandteile eines Rollenrepertoires immer dann und nur dann wiederholen kann,
> wenn es paßt.» (S. 404) – Sprache als *Strukturmuster*: ein Wort für die Musterseite.

> «Wenn das Bewußtsein Sprache annimmt, erfüllt sie die Funktion eines symbolischen Mediums, das, seinerseits rekursiv, die
> Transformation von Gedanken in Gedanken erleichtert.» (S. 421)

> Vom Helden zum Motiv: «Der Held scheitert am Motivverdacht.» (S. 433) – «Die Helden des bürgerlichen Romans werden nicht
> copiert, sie copieren selbst.» Dem Leser «wird es nahegelegt, hinter die Kulissen der Motive zu schauen und den Roman
> psychologisch zu lesen. Der Leser wird als Beobachter des Helden eingesetzt, er sieht mehr als der Held selbst […]. Was er
> copieren könnte, wäre höchstens die Ambivalenz der Motivlage.» (S. 434) – Danach «das Modell des zweiteiligen Selbst»
> (bewusst/unbewusst), das Psychiatrie und Psychoanalyse dem Roman «abgekauft» haben (S. 434).

> «Wie kann man an seine eigenen Motive glauben?» (S. 437)

Auch hier steht die These «Sprache braucht Motive» nicht wörtlich. Was dieser Text liefert: Sprache als Strukturmuster, das
Wiederholung erlaubt; der Roman als Schule der Motivbeobachtung; Motive, denen man selbst nicht trauen kann.

Damit bleibt die allgemeine Fassung der These (Sprache verdoppelt jede Aussage in Ja und Nein, darum braucht es Motive und
Erfolgsmedien) noch ohne wörtliche Luhmann-Stelle; in den drei vorliegenden Texten steht sie nicht. Kandidaten: *Die Gesellschaft der Gesellschaft* (1997), Kap. 2; *Soziale Systeme* (1984), Kap. 4.

Faden für die Seite (Vorschlag): Sprache erzeugt das Nein, Motive überbrücken es; das Muster (wie das Kunstwerk) hält den Blick,
ohne ein Ja oder Nein zu verlangen. Das schliesst an den Schluss von Reel 23 an («Ein Muster hält fest, ohne etwas zu behaupten»).

**Was Luhmann sagt und was Christian daraus macht** (Claude, Vorschlag):

- Bei Luhmann ist die Unterscheidung **Charakter / Geschichte**, verbunden durch Handlungen, die beide zugleich informieren.
  Die Motive gehören zum «runden» Helden. Und die Unterscheidung steht ausdrücklich im Abschnitt über das Ornament:
  Charakter und Geschichte sind das Ornament, das ins Innere des Werks wandert. Das stützt Christians Idee, Motiv/Charakter auf
  einer Musterseite zu verhandeln, stärker als erwartet.
- **Widerspruch, nicht glätten:** Christian schreibt «Charakter (fest) und Motiven (wechseln)». Bei Luhmann ist es fast umgekehrt:
  die Motive haben «Durchhaltestärke», und die Geschichte kann «Anlaß werden zur Veränderung des Charakters». Fest ist bei
  Luhmann eher die Wiedererkennbarkeit (Redundanz), wechselnd die Varietät. Für die Seite wäre das kein Fehler, sondern
  ein Fund: Christians Lesart ist die alltägliche (Biografie, Profil), Luhmanns die des Romans.
- Das französische *motif* passt dazu genau: Wiederkehr (Muster, Leitmotiv) und Beweggrund (Motiv) in einem Wort, so wie
  bei Luhmann die Handlung zugleich Charakter und Geschichte trägt.

Christians Frage «(Streifen und Wurzeln?)» – drei Lesarten, Vorschlag:

- **A. Streifen = Charakter, Wurzeln = Motive.** Die Bahnen sind fest und laufen durch das ganze Bild, die Wurzeln verzweigen sich
  und suchen. Kostet: Die Wurzeln sind bei Kngwarreye kein Wechsel, sondern das, was trägt (das Unsichtbare unter der Erde).
- **B. Streifen = Redundanz, Wurzeln = Varietät** (nach Luhmann S. 358): Wiedererkennbarkeit und Abweichung im selben Bild,
  wie Charakter und Geschichte. Kostet: verschiebt Christians Paar Motiv/Charakter auf Luhmanns allgemeineres Paar.
- **C. Das Profil als Muster ohne Charakter.** Heute wird nicht mehr ein Charakter mit Motiven beobachtet, sondern ein Profil
  aus Mustern (Klicks, Bewegungen, Kompetenzen), das keinen Kern behauptet. Die biografische Erzählung bleibt trotzdem im Kopf.
  Luhmanns Fussnote (S. 144 f.) und Flaubert (S. 197 f.) zeigen, dass der Roman das Ablösen schon kennt.

**Entscheid Christian, 13.12.2026:** «wir bleiben in dieser frage auf der linie von luuhmann»
Also: Charakter und Geschichte, durch Handlungen verbunden; Motive mit «Durchhaltestärke»; der Charakter kann sich in der
Geschichte verändern (S. 197). Christians frühere Formel «Charakter (fest), Motive (wechseln)» gilt nicht mehr für die Seite.

Folge für die Bilder (Claude, Vorschlag): A fällt weg, weil es «Charakter = fest» ins Bild setzt. B passt zu Luhmann
(Redundanz und Varietät, S. 358). C bleibt als Leitfrage: Was wird aus Charakter und Geschichte, wenn Profile, Portfolios und
Kompetenzprofile nur noch Muster zeigen?

## 5. Nächste Schritte (wenn Christian sagt)

1. Luhmann-Stellen (oben) im Wiki `hansnoed-ui/wissen` nachführen; Forster, Flaubert, Hogarth («the art of varying») als Fäden.
2. Konzept der Musterseite als Claude Doc: Stationen von den Anfängen bis KI, je ein Bild aus dem Lichtkern.
3. Eine Probeszene für Web: Kachelfläche an den Scroll gebunden, 390 px und dunkel geprüft.

## 6. Werkzeug für später: Direct3D-V3 (Bild → 3D-Körper)

Christian, 13.12.2026: Probe «beim nächsten reel». Geprüft auf huggingface.co (Comfy-Org/Direct3D-v3, Original wushuang98/Direct3D-V3):
- DreamTech, Nanjing University u. a., SIGGRAPH Asia 2026; Code und Gewichte seit 19.11.2026. Aus einem Foto ein Gittermodell (GLB), noch ohne Textur.
- Lizenz MIT. Aber: der Bildkodierer DINOv3 hat eine eigene Meta-Lizenz (vor Gebrauch lesen), und die Vorstufe mit Qwen-Image-2.1-Turbo
  (Standard in Demo und CLI) ist nur für nicht-kommerzielle Forschung erlaubt: mit `--no-enhance` oder Lotus-2 arbeiten. Die Empfehlung im
  README, Normalkarten mit ChatGPT zu machen, fällt weg (Fotos nicht an fremde Dienste ohne Christians OK).
- Linux, CUDA 13, Gewichte je Stufe 1,4–3 GB (512, 1024, 1536); Speicher über `--max-tokens` regelbar. Läuft auch als ComfyUI-Knoten.
- Einsatz (Vorschlag): Körper in Punkte und Kanten zerlegen und im Lichtkern zeichnen, Kamera fährt um einen echten Gegenstand. Runpod nur mit OK,
  ein Foto, rund eine halbe Stunde, Pod danach löschen.
- Christian, 13.12.2026: «und du musst mich dann führen im nächsten reel mit meinem foto». Also beim nächsten Reel von selbst ansprechen und
  Schritt für Schritt anleiten: welches Foto (ein Gegenstand, ruhiger Hintergrund, gutes Licht, keine Personen), hochladen, OK für den Pod,
  dann zeige ich das Gittermodell als Probebild, bevor es ins Reel geht.

## 7. Fremder Text: «Das Ornament als Palimpsest» (von Christian aus X, 13.12.2026)

Christian hat Fotos eines Textes geschickt, der auf X als Kommentar stand; Verfasser und Quelle unbekannt («ohne verweis»). Abschrift
nach den Fotos, wörtlich (Schreibweise des Originals):

> «Ornamente sind nicht. Sie werden gemacht. Was gemacht wird, hat eine Absicht, eine Adresse, einen Kontext. Ornament und Muster sind
> keine neutralen Phänomene der Oberfläche, sondern Handlungen – Eingriffe in Materie, die eine Information tragen, auch wenn diese
> Information mit der Zeit verblasst, überlagert oder vergessen wird. Dieser Text entwickelt die These, dass das Ornament als Palimpsest
> vorhergehender Zeichensysteme zu verstehen ist, dass in seinem Ursprung zur ältesten Form visuell codierter Information gehört – einer
> Information, die der Schrift um zehntausende Jahre vorausgeht.»

> «Ornamente können abstrakte Formen enthalten, etwa traditionelle Clan-Muster oder Stammeszeichen, um die Zugehörigkeit des Trägers zu
> verdeutlichen – eine Funktion, die zeigt, dass das scheinbar Dekorative ursprünglich Träger konkreter sozialer Information war. Was heute
> als ästhetisches Motiv erscheint, war gestern ein Code. Das Ornament ist insofern immer auch ein Palimpsest […]»

> «Der »Unku« mit seinen »Tokapu« ist damit ein komprimiertes Modell für die Kernthese dieses Textes: Das Ornament ist nicht. Es wird
> gemacht – von Spezialisten, für bestimmte Träger, mit klaren Adressaten und präziser Funktion. Es codiert Information, die für diejenigen,
> die den Code kennen, unmittelbar lesbar ist, und die für alle anderen als »bloße Verzierung« erscheint. Der Unterschied zwischen Lesen und
> Nicht-Lesen-Können ist hier buchstäblich ein Unterschied in sozialem Wissen – und damit in sozialer Macht.»

(Unku: Tunika der Inka; Tokapu: die kleinen geometrischen Quadratfelder darauf, deren Lesbarkeit als Zeichen umstritten ist – Fakten prüfen.)

**Wo der Text steht** (Claude, Vorschlag):
- **Nah an der Musterseite:** «Was heute als ästhetisches Motiv erscheint, war gestern ein Code» trifft Christians Linie Muster → Code →
  Überwachung/KI genau, und der Satz über Lesen-Können als soziale Macht passt zu Biometrie und Profilen heute.
- **Widerspruch zu Luhmann, nicht glätten:** Der Text macht das Ornament zum Zeichen (Code, Information, Adresse). Luhmann führt es als
  Formenspiel, das die Einheit des Werks trägt und der Selbstbeschreibung des Kunstwerks dient (S. 196–198), nicht als verschlüsselte
  Botschaft. Und Reel 23 endet: «Ein Muster hält fest, ohne etwas zu behaupten.» Der Text sagt: Es behauptete einmal etwas, man kann es
  nur nicht mehr lesen.
- **Mögliche Brücke:** Das Palimpsest als Bild für den Weg der Moderne – vom Code (Zugehörigkeit, Clan) über das ästhetische Motiv zurück
  zum Code (Profil, Muster in Daten). Ob das Ornament dabei je «nur» Form war, bleibt die offene Frage der Seite.

**Christian dazu, 13.12.2026:** «ja, und vielleicht geht es eben auch zurück auf die geste...»

Fäden zur Geste (Claude, Vorschlag; Quellen prüfen):
- Schon in den Notizen: Luhmann nennt Sprache ein Strukturmuster, mit dem man «Gesten, Worte oder Bestandteile eines Rollenrepertoires»
  wiederholen kann, «wenn es paßt» (Autopoiesis des Bewußtseins, S. 404). Der X-Text spricht von «Handlungen – Eingriffe in Materie».
- Reel 23 zeigt Gesten, nicht Zeichen: Mahlangus Pinsel aus Hühnerfedern, die Streifen, die Frauen sich bei Zeremonien auf Brust und
  Schultern malen, Kngwarreyes breite Bahnen. Das Muster als Spur einer wiederholten Bewegung des Körpers.
- Damit gäbe es drei Lesarten, die sich nicht decken: Muster als **Geste** (Spur des Körpers, Rhythmus), als **Code** (X-Text: lesbar für
  Eingeweihte), als **Form** (Luhmann: Formenspiel, Redundanz und Varietät). Die Musterseite könnte sie nebeneinander führen, statt eine
  zu wählen.
- Mögliche Quellen: André Leroi-Gourhan, *Le geste et la parole* (1964/65; dt. *Hand und Wort*), Rhythmus und frühe Zeichen;
  Vilém Flusser, *Gesten* (1991). Beide noch nicht nachgeschlagen.

**Entscheid Christian, 13.12.2026:** «ja, unbedingt, auch mit allen implikationen: Drei Lesarten, die sich nicht decken» (Geste, Code, Form).
Die drei Lesarten tragen die Musterseite.

Implikationen, erste Fassung (Claude, Vorschlag):

| | Geste | Code | Form |
|---|---|---|---|
| Wer macht das Muster | ein Körper, der eine Bewegung wiederholt | Spezialisten, für Träger und Adressaten | das Werk selbst (Luhmann: Formen, die aneinander anschliessen) |
| Wer liest es | niemand muss lesen; man folgt mit | die Eingeweihten; alle anderen sehen «bloße Verzierung» | ein Beobachter, der Wiederholung und Abweichung unterscheidet |
| Zeit | Rhythmus, Takt, Atem | Überlieferung; der Code verblasst (Palimpsest) | Redundanz und Varietät im selben Moment |
| Macht | gering: jede Hand kann es | hoch: Lesen-Können ist soziales Wissen | verschoben: Geschmack, Kunstsystem, Urteil schön/hässlich |
| Heute | Handschrift, Wischen, Gang als biometrische Spur | Profile, Biometrie, Überwachung, Sicherheitsmuster | Generative Gestaltung, KI, die Muster rechnet ohne zu «meinen» |
| Was fehlt ihr | Bedeutung | Freiheit (alles wird Botschaft) | Körper und Geschichte |
| Reel 23 | Pinsel, Körperstreifen, Bahnen | Ndebele-Wand als Zugehörigkeit | p4m-Fläche, Torusknoten, «hält fest, ohne etwas zu behaupten» |

Spannungen, die stehen bleiben sollen: (1) Die Geste wird zum Code, sobald jemand sie liest (Biometrie liest den Gang). (2) Der Code wird
zur Form, sobald niemand ihn mehr lesen kann (Palimpsest). (3) Die Form wird zur Geste, wenn sie gemacht werden muss (Mahlangu malt, KI
rechnet: ist das noch eine Geste?). Die Seite könnte diesen Kreis zeigen, ohne ihn zu schliessen.
Bild (Vorschlag): drei Lichtfelder aus dem Lichtkern, die ineinander übergehen – Spur (Pinsel, Linie mit Tempo), Raster (lesbare
Quadratfelder wie Tokapu, die sich verschliessen), Fläche (p4m, Wiederholung mit Abweichung).

## 8. Zwei weitere Wünsche (Christian, wörtlich, 13.12.2026)

«für die muster seite fehlt mir eine tiefgehende recherche zur herkunft, bedeutunggeschichte und vor allem zu ihrer aktuellen und
zukünftigen verwendung bei überwachungen, aber auch bei der entwicklung einer globalen kunst...»

«zusätzlich möchte ich natürlich auch spielerische und visuelle element, muster erzeugen, muster verändern, mit muster spielen»

### Recherche

Der Bericht liegt seit 13.12.2026 in `docs/muster/recherche.md` (rund 9600 Wörter; Wortgeschichte, Stationen, Mustererkennung,
Überwachung heute und künftig, globale Kunst). Jede Aussage trägt eine Marke: belegt (Quelle gelesen), Suche (nur Treffer gesehen),
Gedächtnis (prüfen). Im Volltext gelesen sind nur Grimm, Kluge, Skeat, Semper, Riegl, Owen Jones, Lovelace, Turing, Kracauer, Dresser;
drei Zitate daraus (Grimm «dirne», Jones «as savages», Kracauer «Tiller Girls») hat Claude am heruntergeladenen Text nachgeprüft.
Fast alles zu Überwachung, Recht und globaler Kunst stammt aus Suchtreffern und muss vor Gebrauch auf der Seite nachgelesen werden.
Nicht erreichbar waren u. a. dwds.de, cnrtl.fr, bundesverfassungsgericht.de, eur-lex.europa.eu, fedlex.admin.ch, hls-dhs-dss.ch, e-flux.com.

Nachprüfung (13.12.2026, nach Christians Freigabe von dwds.de, cnrtl.fr, bundesverfassungsgericht.de, fedlex.admin.ch, e-flux.com u. a.):
46 Aussagen an der Quelle gelesen, 29 bestätigt, 9 teilweise oder erstmals belegt, 5 berichtigt, 3 trotz Lektüre nicht belegt; alles in
Teil 8 des Berichts. Weiterhin nicht lesbar: EUR-Lex (KI-Verordnung), Historisches Lexikon der Schweiz, Etymonline (Bot-Prüfung der
Seiten, nicht umgangen). Neu belegt, je mit Fundort im Bericht:
- Das Bundesverfassungsgericht braucht 2023 selbst das Wort «Muster» und trennt «polizeiliche Suchmuster» (Rn. 93) von Mustern, die
  lernfähige Systeme selbst erzeugen (Rn. 100). Zur Rasterfahndung nach 2001 (Beschluss 2006): in Nordrhein-Westfalen 5 233 721
  Datensätze, und sie führte «in keinem Fall dazu, dass "Schläfer" aufgedeckt worden wären» (Rn. 10).
- Frz. *montre* trägt laut TLFi schon 1350 die Warenprobe und 1376 die Heerschau; der Grimm lässt das «kriegswort» erst im Deutschen
  entstehen. Widerspruch, bleibt stehen.
- «Motiv» wandert im Kreis: Pfeifer führt den Kunstsinn des deutschen Worts auf ital./frz. zurück, der TLFi führt frz. *motif* als
  Bildgegenstand (1824, Delacroix) auf das deutsche Wort zurück.
- Das Schweizer Designgesetz ersetzt 2002 «Muster und Modelle» durch «Design»; «Muster» bleibt dort nur als Warenprobe des Zolls.
- Berichtigt u. a.: «Raster» ist ein Druckerwort (lat. *rastrum*, Harke), kein Weberwort.

Drei Funde, die für die Seite tragen könnten (Befund aus dem Bericht, Deutung jeweils Vorschlag):
- Der Grimm (1885) kennt «Muster» als Probestück und Vorbild, nicht als Regelmässigkeit. Statistik und KI meinen das zweite. In der
  Überwachung fallen beide zusammen: Aus vielen wird ein Profil gezogen, an dem dann der Einzelne gemessen wird.
- «Mustern» ist von Anfang an das prüfende Ansehen, im Grimm ein Kriegswort. Die Rasterfahndung ist eine Musterung im alten Sinn.
- Owen Jones ordnet Ornament nach dem «progress in civilisation» und schreibt im selben Buch «we must even be as little children or as
  savages». Die Frage, ob das Muster eine gemeinsame Sprache oder eine koloniale Geste ist, steckt schon in der Quelle.

### Spielen (Vorschlag von Claude; seit 13.12.2026 sind alle sechs Werkzeuge in der Probe gebaut, siehe `docs/muster/probe/LIESMICH.md`)

Drei Verben aus Christians Satz, je mit einem Werkzeug. Jedes gehört zu einer der drei Lesarten aus Abschnitt 7.

| Verb | Werkzeug | Was man tut | Lesart |
|---|---|---|---|
| erzeugen | Spur | Mit dem Finger eine Linie ziehen; die Seite wiederholt sie nach einer der 17 Symmetriegruppen der Ebene (p4m aus Reel 23 als Start). | Geste |
| erzeugen | Webstuhl | Ein Lochkartenfeld antippen (Jacquard); darunter wächst der Stoff Reihe um Reihe. | Code |
| verändern | Abweichung | Ein Regler von 0 bis 1: wie stark jede Wiederholung von der vorigen abweicht. Bei 0 Tapete, bei 1 Rauschen. Dazwischen liegt das Ornament. | Form |
| verändern | Wachstum | Zwei Zahlen (Turing, Reaktion und Diffusion): Flecken werden Streifen werden Labyrinth. | Form |
| spielen | Was sieht die Maschine? | Ein eigenes Muster zeichnen und zusehen, worauf eine Mustererkennung anspringt; dann so lange stören, bis sie nichts mehr erkennt (Tarnmuster). | Code, Überwachung |
| spielen | Wandern | Ein Motiv von Ort zu Ort schicken (Paisley, Wax Print); bei jedem Halt verändert es sich ein wenig. | alle drei |

Offen: Welches der Werkzeuge kommt zuerst? Empfehlung von Claude: «Abweichung», weil es mit einem einzigen Regler die These der Seite
zeigt und aus der Fläche von Reel 23 gebaut werden kann.

## 9. Konzept (13.12.2026)

Christian: «konzept für die musterseite». Vorschlag von Claude als Claude Doc «Musterseite – Konzept (Vorschlag)»,
https://claude.ai/artifact/1E6z2AW4AaBRYLHsajLoph . Kern: Bauweg C «Wanderung» (zehn Stationen: Auftakt, Hand, Markt, Heer, Webstuhl,
Lehre, Roman, Maschine, Raster, Welt), die drei Lesarten als Schalter an jeder Station, sechs Werkzeuge, erste Etappe als private Probe
(Auftakt, Markt und Heer, Werkzeug «Abweichung»). Sechs Entscheide sind offen; nichts ist abgenommen, nichts gebaut.

Christian am 13.12.2026: «Probe bauen». Gebaut ist die erste Etappe als private Vorschau (https://claude.ai/artifact/ADATwsbciD6ApRkDCtu48m),
Quelle in `docs/muster/probe/`. Die sechs Entscheide aus dem Konzept hat Christian nicht einzeln beantwortet; die Probe folgt den
Empfehlungen (Weg C, Quellen aufklappbar, Werkzeug «Abweichung»). Die Texte der Probe sind ein Vorschlag von Claude.

Christian am 13.12.2026: «ja, als Pull Request vorbereiten». Die Probe ist als Seite `muster/` eingebaut (nur per Direktlink, noindex);
Stand und Einzelheiten in `docs/muster/probe/LIESMICH.md` (dreiundzwanzigste Fassung). Zu den Texten: «Die Texte lese ich intensiver
nach live, so bin ich halt...». Bis dahin bleiben sie ein Vorschlag von Claude.

Christian am 13.12.2026, nach dem Lesen der live geschalteten Seite: «Texte sind soweit geprüft». Die Texte sind damit abgenommen.

Alle Stellen Luhmanns zum Ornament (14.12.2026, Christian: «Bitte gib mir alle Stellen und eine differenzierte Einordnung»):
`docs/muster/luhmann-ornament.md`, als Lesefassung https://claude.ai/artifact/2RGycLmd8UXJnBo8FUfWKc . Die Einordnung dort ist ein Vorschlag von Claude.
