# Ornament Cloud LAB Studio

## Im Studio arbeiten

Das Studio liegt unter `alpha/lab/studio/`. Die normale Werkstatt bleibt unter `alpha/lab/`. Der Stand im Entwicklungszweig ist unabhängig von der früheren ChatGPT-Site.

1. Mit «Neuer Eintrag» Titel und Projekt eintragen. Das Projektfeld nimmt auch neue Namen an. Typ, Werkzeuge und Status gelten für die ganze Karte.
2. Das Ausgangsmaterial, die technischen Notizen, Links, nächsten Schritte und Fragen gehören zur gewählten Variante. «Variante» erstellt eine unabhängige Kopie.
3. In der Werkstatt «Projekt speichern» wählen. Die Datei mit der Endung `.ornalab.zip` im Studio bei «Medien und LAB-Projekte» hinzufügen. Das Studio zeigt nach der Prüfung den Projekttitel, die Formatversion und die Anzahl der Schritte, Ergebnisse und Entscheidungen. Das unveränderte Archiv kann man herunterladen und über «Projekt öffnen» in der Werkstatt weiterbearbeiten.
4. Im Vergleich zwei Varianten wählen. Die Entscheidung mit Begründung bleibt beim gewählten Eintrag. Bei einer gemeinsamen Entscheidung wird sie unter A abgelegt. Das Protokoll verweist auf beide Varianten und deren damalige Revision. Die gewählte Variante kann auf Wunsch die Vorschau der Karte übernehmen.
5. Markdown exportiert die Notizen, Dateinamen, Links und Entscheidungen eines Eintrags oder der gefilterten Auswahl. Für eine Sicherung der Medien die Originaldateien behalten.

## Speicher und Zugang

Die Anwendung ist statisch. Keine Laufzeitabhängigkeiten von React, Cloudflare oder einem CDN. Sie verwendet die bisherige Gestaltung und sechs bearbeitbare Beispielstudien. Die Studien sind Vorschläge. ORNA-Paarungen werden hier weder hinterlegt noch erzeugt.

Die Website schützt den Ordner über die bestehende Anmeldung (`.htaccess`, `privat/tor.php`). Keine öffentliche Navigation, keine Sitemap, kein Zähler. Das öffentliche Git-Repository enthält den Programmcode und Beispielbilder, keine persönlichen Arbeitsdaten. Lokal mit `npm start` testet man ausschliesslich die statische Anwendung ohne den PHP-Zugangsschutz.

**Etappe 1 speichert nur im aktuellen Browserprofil.** IndexedDB legt die Daten unter dem Ursprung der Website ab. Ein Logout löscht diesen Speicher nicht. Er ist nicht nach Anmeldungen getrennt. Nur auf dem eigenen Gerät verwenden. Beim Entfernen der Websitedaten können alle Einträge verloren gehen. Kein automatischer Datenaustausch mit der ChatGPT-Site, kein Hochladen an Hostpoint. Das Markdown ist keine vollständige Datensicherung.

## Schnittstellen

- `studio.js` verwaltet die Oberfläche. `studien.js` liefert Ausgangsdaten nur beim ersten Anlegen der Datenbank. `zeichen.js` enthält lokale SVG-Symbole samt Lizenzen.
- `modell.js` fasst Filter, Varianten, Entscheidungsbezug und Export zusammen. Eine Revision zählt Änderungen an einer ganzen Karte. Gleichzeitiges Überschreiben wird abgewiesen.
- `speicher.js` bietet `liste()` und `speichern(eintrag, entfernen)`. Ein Anhang enthält Name, Art und eine Datei oder eine lokale Beispiel-URL. Erst bei der Anzeige entstehen kurzlebige Blob-URLs.
- `werkstatt.js` liest über den vorhandenen Archivleser aus `alpha/lab/kern/archiv.js`. Die Projekt-ID bleibt der Bezug zum Original. Die Werkstatt bestimmt allein das Format, das Studio verändert weder Knoten noch Medien.

Für die nächste Etappe zuerst einen expliziten Export und Import mit Anhängen und Konfliktprüfung vorsehen. Für eine spätere Serverablage die Speicherimplementierung austauschen, Zugriff pro Anfrage prüfen und Arbeitsdateien ausserhalb von Webroot und Deploy-Verzeichnis halten. Erst danach den direkten Austausch mit der Werkstatt ergänzen.

## Prüfen

- `node --test tests/lab-studio.test.mjs tests/register.test.mjs tests/privat-php.test.mjs`
- `node tests/lab-studio.e2e.mjs` mit Playwright und Chromium, optional mit `CHROMIUM_PATH`
- `npm test` vor der Übernahme. Die PHP-Tests brauchen PHP mit curl und ZipArchive.
