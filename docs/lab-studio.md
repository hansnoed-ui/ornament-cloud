# Ornament Cloud LAB Studio

Das Studio liegt unter `alpha/lab/studio/` und nutzt die bestehende private Anmeldung. Die Werkstatt unter `alpha/lab/` kann weiterhin eigenständig benutzt werden. Die sechs Beispielstudien sind bearbeitbare Vorschläge. Das Studio erzeugt keine ORNA-Paarungen.

## Karten und Varianten

1. Unter «Neuer Eintrag» Titel und Projekt eintragen. Das Projektfeld nimmt auch neue Namen an. Typ, Werkzeuge und Status gelten für die ganze Karte.
2. Ausgangsmaterial, technische Notizen, Links, nächste Schritte und Fragen gehören zur gewählten Variante. «Variante» legt eine Kopie an.
3. Im Vergleich zwei Varianten wählen. Die Entscheidung mit Begründung bleibt beim gewählten Eintrag. Bei einer gemeinsamen Entscheidung wird sie unter A abgelegt. Das Protokoll nennt beide Varianten und die damaligen Revisionen. Die gewählte Variante kann auf Wunsch die Vorschau der Karte übernehmen.
4. Markdown exportiert Notizen, Dateinamen, Links und Entscheidungen eines Eintrags oder der gefilterten Auswahl. Medien und Archive separat sichern.

## Die Ablage wählen

- **Hostpoint** ist beim ersten Besuch auf ornament.cloud voreingestellt. Alle Personen mit demselben privaten Zugang sehen und bearbeiten denselben Bestand. «Neu laden» holt den aktuellen Stand. Bei konkurrierenden Änderungen bleibt der neuere Serverstand erhalten. Vor dem Neuladen eigene ungespeicherte Notizen separat sichern.
- **Dieses Gerät** öffnet die bisherige IndexedDB im jeweiligen Browserprofil. Sie bleibt beim Abmelden erhalten, ist beim Löschen der Websitedaten aber verloren. Nur auf dem eigenen Gerät nutzen.
- **Bisherige Arbeit übernehmen**. Im bisherigen Browser «Dieses Gerät» wählen. Karte öffnen, «Auf Hostpoint kopieren» wählen und bestätigen. Alle Varianten, Anhänge und Entscheidungen werden kopiert. Zurück geht es mit «Auf Gerät kopieren». Die Kopie hat eigene Kennungen. Änderungen und Löschungen gelten jeweils nur in der aktuellen Ablage.

Der Browser merkt sich die Wahl. Es gibt keine automatische Übertragung zwischen den Ablagen oder zur früheren ChatGPT-Site. Bei fehlendem Zugang oder einem Verbindungsfehler wechselt das Studio die Ablage nur auf Wunsch.

## In der Werkstatt weiterarbeiten

Eine Karte öffnen, Variante wählen und bei mehreren Anhängen das gewünschte Material auswählen. Ein vorhandenes LAB-Archiv ist vorausgewählt. «In Werkstatt öffnen» startet einen zweiten Tab mit dem Archiv oder dem gewählten Bild, Ton oder Video. Ohne geeignetes Material gibt es «Leere Werkstatt öffnen». Beide Tabs geöffnet lassen.

In der Werkstatt «Als Variante ins Studio» drücken und zum Studio-Tab wechseln. Dort Namen und Notizen prüfen und «Variante speichern» wählen. Der Entwurf enthält das LAB-Archiv und bei einem aktiven Bild auch eine PNG-Vorschau. Die Ausgangsvariante bleibt erhalten. Videos werden wie beim regulären Werkstattimport in Standbilder und gegebenenfalls Ton zerlegt.

Wenn der Browser neue Tabs blockiert oder die Werkstatt separat geöffnet wurde, geht es auch über «Projekt speichern». Die Datei `.ornalab.zip` im Studio bei «Medien und LAB-Projekte» hinzufügen. Das Studio prüft das Archiv und zeigt Projekttitel, Formatversion sowie die Anzahl der Schritte, Ergebnisse und Entscheidungen. Das unveränderte Archiv lässt sich wieder herunterladen.

## Betrieb

- `privat/tor.php` schützt die Studio-Oberfläche. `privat/lab-studio.php` prüft den privaten Zugang für jede Anfrage und die Herkunft bei jedem Schreibvorgang. Die Arbeitsdaten liegen in `~/ornament-geheim/lab-studio/` ausserhalb von Webroot und Deploy-Verzeichnis. Der Webserver benötigt Schreibrechte dort und PHP ab 8.1. Für eine vollständige Sicherung diesen Ordner samt Unterordnern sichern. Keine Arbeitsdaten ins öffentliche Repository übernehmen.
- Jede Karte hat eine JSON-Datei mit Revisionsnummer. Änderungen laufen unter einer Schreibsperre. Anhänge werden vor dem Austausch der JSON-Datei geprüft. Ein Löschvermerk verhindert die Rückkehr gelöschter Beispiele und das Überschreiben durch alte Tabs. Nicht mehr verwendete Anhänge der Karte werden entfernt.
- `hostpoint.js` überträgt Anhänge in Stücken von 1 MiB, maximal 512 MiB pro Datei. Die Kartendaten ohne Anhänge sind auf 2 MiB begrenzt. Die Liste unterstützter Medientypen steht in `TYPEN_STUDIO`. Angebrochene Uploads werden bei einem erfolgreichen Speichervorgang nach 24 Stunden aufgeräumt. Bei grossen Projekten begrenzen auch Gerätespeicher und freier Speicherplatz auf dem Hosting die nutzbare Grösse.
- `speicher.js` bleibt für IndexedDB zuständig. `studio-bruecke.js` verbindet ausschliesslich die beiden beteiligten Fenster über einen Nachrichtenkanal mit Prüfung von Herkunft und Fenster. `werkstatt.js` liest das reguläre Projektformat über `kern/archiv.js`. Arbeitsdaten kommen weder in die URL noch in öffentliche Seiten.

## Prüfen

- `npm start` für die statische, lokale Variante ohne PHP-Zugangsschutz
- `node --test tests/lab-studio.test.mjs tests/lab-studio-php.test.mjs` für Fachlogik und den temporären PHP-Testserver
- `node --test --test-concurrency=1 tests/lab-studio*.e2e.mjs` für die Browserprüfungen mit Playwright und Chromium, optional mit `CHROMIUM_PATH`. Der Test mit zwei Browserprofilen benötigt PHP ab 8.1 und nutzt einen separaten temporären Ordner.
- `npm test` für die Prüfungen des ganzen Repositorys
