# ornament.cloud – Regeln für Claude

Die Website von Christian Strickler (Künstler, ornament.cloud): reines HTML, CSS
und JavaScript, ohne Build-System für die ganze Seite und ohne CDN. Ausführliche
Beschreibung aller Seiten in `README.md` (Verzeichnis) und `docs/readme/` (Alpha, PHORMA II und III, Animationen, Neubau; seit 8.12.2026 geteilt,
weil die README 239 KB gross war: nur die Datei lesen, die zur Aufgabe gehört). Diese Datei hält nur fest, was jede
Sitzung wissen muss, damit dieselben Fehler nicht zweimal passieren.

**Neue Lehre? Eintragen** (kurz, mit dem Grund), statt sie nur im Chat zu nennen: hier, wenn sie jede Sitzung betrifft, sonst beim Bereich
(`tools/world/CLAUDE.md`, `alpha/composer/CLAUDE.md`, `docs/regeln/`, `docs/muster.md` oder der passende Skill). Aufgeteilt am 21.12.2026, weil die Datei 17 KB gross war.

## Sprache und Zusammenarbeit

- Deutsch, Schweizer Rechtschreibung (ss, nie ß) – in Texten, Kommentaren, Commits, PRs.
- Christian arbeitet fast nur am Handy (Android, Chrome). Antworten kurz; jede
  Abschlussmeldung endet mit «So nutzt du es» (Adresse, wo tippen).
- Vorschlag zuerst, Code erst nach seinem OK, wenn er eine Richtung offen lässt.
- Ruhig und fein gestalten, nicht grell; keine «KI-typische» Schrift oder Farbe.

## Veröffentlichen

- **Jeder Push auf `main` geht sofort live** (`.github/workflows/hostpoint.yml`,
  rsync auf Hostpoint). Mergen nur nach Christians ausdrücklichem «live» oder OK.
- Was nicht auf den Server gehört, steht in `tools/hostpoint/ausschluss.txt`
  (u. a. `src/`, `tools/`, `tests/`, `docs/`, `.claude/`, diese Datei).
  Neue Werkzeug- oder Doku-Dateien ausserhalb dieser Ordner dort eintragen.
- ornament.cloud ist aus der Cloud-Sitzung nicht erreichbar; live prüfen heisst
  den Workflow-Lauf ansehen.
- Farben, Schriften oder Texte der Website nie aus dem Arbeitszweig abschreiben, sondern aus `origin/main` (`git fetch origin main`, dann
  `git show origin/main:b/b.css`): Am 13.12.2026 baute eine Probe den Neubau mit Weiss und Schwarz nach, obwohl live seit 8.12. Flieder und
  Nachtblau gelten; der Zweig war fünf Tage alt.
- Die Adresse einer neuen Seite erst nennen, wenn der Hostpoint-Lauf durch ist. Am 13.12.2026 zeigte Facebook für `/muster/` zuerst keine Karte,
  obwohl Karte und Angaben stimmten: vermutlich las Facebook die Adresse in der Minute zwischen Merge und Hochladen und merkte sich das leere Ergebnis.
  Abhilfe: im Sharing Debugger (`developers.facebook.com/tools/debug/?q=<Adresse>`) «Erneut scrapen»; danach erschien die Karte.
- Vor jeder Meldung «bereit» den Merge-Status des PRs prüfen (`mergeable_state`).
  Mehrere Threads arbeiten parallel; Christian mergt teils selbst sofort, also
  vor neuen Commits nachsehen, ob der PR schon gemergt ist.

## Quellen statt Ausgaben ändern

- **Gamma:** Quelle ist `tools/gamma/index.src.html`. `gamma/index.html` wird mit
  `python3 tools/gamma/build.py [vorschau.html]` erzeugt. Nie nur
  `gamma/index.html` ändern – der nächste Build überschreibt es.
- Erzeugte Seiten (Zettelkasten, Alpha-Texte, Art, Neubau `/b/`, Social Media,
  App-Abschriften) kommen aus `tools/build-*.{mjs,ts}`; dort ändern, dann neu bauen.
- Das Menü kommt aus `kopfleiste.js` / `tools/kopfleiste.mjs`, nicht von Hand in
  die Seiten schreiben.
- Unter Windows laufen `tools/build-*.ts` über `npm run` stumm durch, ohne etwas zu
  schreiben (der Vergleich `import.meta.url === file://…` greift dort nicht). Direkt
  aufrufen: `node --experimental-strip-types -e "import {build} from './tools/build-zu-seiner-zeit.ts'; build()" --input-type=module`.
- **Neubau an der Wurzel (seit 16.11.2026):** Dateien liegen in `b/`, die Seiten heissen aber
  `/`, `/en/`, `/angebot/…` (`praefix` in `src/b/ui.mjs`, `ordner` für Dateien). `.htaccess` liefert
  die Bereiche aus `b/` aus und leitet `/b/…`-Seiten per 301 um. Neuer Bereich unter `b/` → in die
  Liste in `.htaccess` eintragen (`tests/wurzel.test.mjs`). Seitenlinks nie mit `/b/` schreiben;
  Bilder, Skripte, Vorschaukarten bleiben unter `/b/`.
- **Chinesisch:** `/zh/` gibt es nur für wenige Seiten (`ZH_SEITEN` in `tools/build-b.mjs`). Wer Zettel oder Leistungen ändert, zieht zh nach: Skill `sprachen-nachziehen`.
- **ornament.world:** `world/` und `world/en/` sind erzeugt (`python3 tools/world/bau.py`), nie von Hand ändern. Regeln in `tools/world/CLAUDE.md`:
  vor jeder Arbeit an `world/`, `src/world/` oder `tools/world/` lesen.
- **Startseite:** `/` ist der Neubau. `/start/` leitet per 301 auf `/`; die Brillant-Seite liegt unter `/alpha/brillant/` (noindex, erste Webdesign-Referenz).
- SEO: Gibt es eine Seite im Neubau und ältere Fassungen, zeigt das canonical der alten auf
  den Neubau, und die alte fällt aus der Sitemap (16. November 2026: Strophen).
- **Register:** `src/register.json` führt jede Arbeit mit Tür und Status. Wer eine Seite
  öffnet, sperrt, verlinkt oder neu anlegt, trägt es dort nach (`tests/register.test.mjs`).
- **Musik:** `"oeffentlich"` in `listen/<slug>/ep.json` steuert `/b/hoeren/`, Startseite und
  Sitemap; die Hörseite selbst (kanonisch oder `noindex`) von Hand passend setzen.
- **Werke** (Kaufen, Erfassen, Zertifikat): zuerst `docs/regeln/werke.md` lesen. Muster (`WERKE_MUSTER=1`) nie committen. «Werke» bleibt auf der Website
  unverlinkt (`WERKE_SICHTBAR = false` in `tools/build-b.mjs`), bis Christian es ausdrücklich anders sagt.
- **Privater Bereich (seit 8.12.2026):** `/privat/` (Seite aus `tools/build-b.mjs`, PHP in `privat/`) mit dem Passwort der Stimme,
  Cookie 30 Tage. Was privat ist, nie als Datei ins öffentliche Repo, sondern aus ornament-studio (Artefakt) nach `~/ornament-geheim/`;
  Seiten im öffentlichen Repo nur über `privat/tor.php` sperren (`.htaccess`, z. B. der Hypertext `alpha/kunst/`). Test: `tests/privat-php.test.mjs`.
- **Musterseite:** `muster/index.html` ist die Quelle, von Hand gepflegt. Regeln in `docs/muster.md`, Abschnitt «Regeln für die Arbeit an der Seite»;
  `muster/licht.js` bindet auch `/prozesse/` ein.
- Vorschaukarten gezielt rechnen (`tools/b-kacheln.mjs de hoeren`), nie alle: ein Lauf ohne
  Namen ändert rund 250 PNG ohne sichtbaren Unterschied (13.11.2026).

## Skills für wiederkehrende Arbeit

- Neue Seite, App oder Unterseite → Skill `neue-seite` (Register, noindex/Sitemap, Zählung, Karte, Test-Ausnahmen). Am 7.12.2026 waren 18 Tests rot,
  weil das bei neuen Seiten liegen blieb.
- Deutscher Text im Neubau geändert → Skill `sprachen-nachziehen` (EN, ZH, Zettel, Fotos, Karten).
- Wöchentlicher Rundgang → Skill `wochenpflege` (findet und berichtet, merged nie).
- Film auf gemieteter Grafikkarte (Runpod, Blender) → Skill `gpu-film`: nur mit Christians OK für diesen Lauf, Pod danach sofort löschen, Kosten notieren.
- Reel von Anfang bis Ende (Text, Stimme, Bild) in einem Thread → Skill `reel`: zwei Haltepunkte (Text ok, Stimme ok). Die Tonspur kommt vom Workflow «Stimme»;
  das Bild folgt dem Skill `reel-aus-eigener-stimme`. Stilvoll, keine Piktogramme, kein Cartoon.
- Sprechtexte: Titel und Absätze enden immer mit Punkt, danach braucht es eine Pause (Grund im Skill `reel`).
- Text für die geklonte Stimme → Skill `stimme` (Aussprache, `[en: …]`, Standard-Mix); den Lauf startet Christian, Vorlagen und Aufnahmen nie in dieses Repo.
- Begriffe, Thesen, Theorietexte → Skill `begriffsarbeit`: echte Alternativen statt Umformulierungen; Christians Sätze, fremde Quellen und Claudes Vorschläge getrennt.
- Jeder PR läuft durch den Workflow «Tests» (`npm test`). Rot heisst: nicht mergen.

## Versionsmarken

- Browser behalten Dateien zehn Minuten. Wer ein Modul, Skript oder Stylesheet
  ändert, erhöht dessen `?v=` in allen einbindenden Seiten (Details in `README.md`,
  Abschnitt «Versionsmarke»).
- **ORNAMENT LAB:** `LAB_VERSION` in `alpha/lab/kern/projekt.js`. Bei parallelen
  PRs vor dem Merge prüfen, ob die Nummer schon vergeben ist.

## Was nicht angefasst wird

- Die Apps (Zettelkasten, ORNA, PHORMA, The Fictory, Signet) werden vom Lab nur
  gelesen, nie verändert.
- Die Lab-Seiten bleiben `noindex` und ausserhalb der Sitemap.
- Die Prüfraster sind seit 13.11.2026 nicht öffentlich (`RASTER_OEFFENTLICH` in `tools/build-b.mjs`):
  nicht verlinken, nicht in die Sitemap, nicht auf Start- oder Übersichtsseiten nennen.
- Schlüssel und Tokens (jev, Hostpoint, Stimme) nur als GitHub-Secrets – nie ins
  Repo, ins Frontend oder in den Chat. jev nie live aus dem Container aufrufen.
- Testdateien wie `gamma/_test.html` nie committen.
- `google5f34a117d8e3442e.html` an der Wurzel nie löschen: Damit bestätigt Google die
  Inhaberschaft in der Search Console (16.11.2026); ohne sie geht der Zugang verloren.

## Prüfen vor dem Abschluss

- Unit-Tests: `node --test tests/<bereich>.test.mjs`
- Browser-Tests: `NODE_PATH=$(npm root -g) node tests/<bereich>.e2e.mjs`
  (`fictory.e2e.mjs` braucht `LANG=de_CH.UTF-8`, sonst läuft die Seite englisch).
- Nach Änderungen an Kopf, Menü oder neuen Seiten: `tests/struktur.test.mjs`,
  `tests/navigation.test.mjs`; nach Änderungen am Deploy: `tests/hostpoint.test.mjs`.
- Sichtbares mit Playwright als Bild prüfen, auch in Handybreite (390 px) und dunkel. Christians Handy ist nur 360 px breit
  (1080 px bei dreifacher Dichte): auch in 360 × 640 prüfen (9.12.2026, der Fächer von ornament.world stiess dort an den Rand).
- WebGL kann am Handy jederzeit verloren gehen (Speicher, Tab im Hintergrund): Chrome zeigt dann eine weisse Fläche mit
  traurigem Symbol. Liegt Schrift mit `mix-blend-mode: difference` darüber, wird sie unlesbar (Theorie-Probeseite, 26.11.2026).
  Auf `webglcontextlost` reagieren: `preventDefault()` und auf eine 2D-Fassung wechseln oder die Leinwand ausblenden.
- Nie die ganze Seite in einen eigenen festen Rollbereich legen (`position: fixed; overflow-y: auto` mit gesperrtem `html`/`body`):
  In der Claude-App am Handy liess sich die Musterseite-Probe so nicht scrollen, im Testbrowser mit Berührung aber schon (13.12.2026).
  Die Seite scrollt als Dokument; was fest stehen soll (Bühne, Bild), liegt als `position: fixed` mit `pointer-events: none` darüber.
- Eingebettete Seiten (`iframe`, etwa ein Bild von ornament.world) fangen am Handy das Wischen ab, die Seite scrollt dann nicht weiter
  (`/prozesse/`, 17.12.2026). Zum Anschauen `pointer-events: none` und einen Link zur Seite darunter; prüfen mit Berührung (CDP `Input.dispatchTouchEvent`).
- Bilder mit `loading="lazy"` brauchen Breite und Höhe (oder `aspect-ratio`): Sonst wächst die Seite beim Laden, und ein Sprung zu einem
  Anker landet daneben (Musterseite-Probe, 13.12.2026: Das Werkzeug lag nach dem Sprung 400 px unter dem Bildschirm).
- Keine deckenden festen Elemente über WebGL-Leinwand oder Bühne legen
  (Edge unter Windows schnitt sonst unten einen Streifen in Kopfhöhe ab; Kopf
  darum `rgba(0,0,0,.99)` statt `#000`).
- **Composer:** Regeln in `alpha/composer/CLAUDE.md` (Last je Spur, Prüfstand, vier Sprachen): vor jeder Arbeit am Composer lesen. Nach Änderungen an Klang
  oder Mischung muss der Check «Prüfstand» grün sein.
- Fotos aus der Dateiwahl in den Deleuze-Operatoren nur über `alpha/deleuze/gemeinsam/fotos.js` lesen (21.11.2026): `createImageBitmap`
  scheitert am Telefon an grossen Fotos (50–200 MP), das Bild-Element nicht; manche Dateiwähler geben keinen Typ mit.
- Shaderfarben in Three.js-Szenen sind linear, der OutputPass macht sRGB:
  gewünschte sRGB-Farben vorher umrechnen.
