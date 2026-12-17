# ornament.cloud – Regeln für Claude

Die Website von Christian Strickler (Künstler, ornament.cloud): reines HTML, CSS
und JavaScript, ohne Build-System für die ganze Seite und ohne CDN. Ausführliche
Beschreibung aller Seiten in `README.md` (Verzeichnis) und `docs/readme/` (Alpha, PHORMA II und III, Animationen, Neubau; seit 8.12.2026 geteilt,
weil die README 239 KB gross war: nur die Datei lesen, die zur Aufgabe gehört). Diese Datei hält nur fest, was jede
Sitzung wissen muss, damit dieselben Fehler nicht zweimal passieren.

**Neue Lehre? Hier eintragen** (kurz, mit dem Grund), statt sie nur im Chat zu nennen.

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
- **Chinesisch (seit 7.12.2026):** `/zh/` (Dateien `b/zh/`) nur für Start, Über, Angebot, Sehen, Werke, Zettelkasten (`ZH_SEITEN` in
  `tools/build-b.mjs`); andere Links führen dort auf `/en/`. Texte in `src/b/inhalt.zh.mjs`, `UI.zh` in `src/b/ui.mjs`, Zettel in
  `src/data/zu-seiner-zeit.zh.json`, Fotos in `src/b/fotos.mjs` (ZH). Wer Zettel oder Leistungen ändert, zieht zh nach. Karten: `CJK_SCHRIFT=<Ordner> … b-kacheln.mjs zh`.
- **ornament.world (seit 9.12.2026):** `world/index.html` kommt aus `python3 tools/world/bau.py` (Vorlage `tools/world/vorlage.html`, Personen
  `src/world/personen.json`, Zettel-Titel aus `alpha/theorie/theorie.js`). Die Bilder entstehen im Projektordner `kunsttheorie/lexikon/bilder/` und
  kommen mit `--bilder <ordner>` ins Repo (Schriften lokal statt Google Fonts); `world/bilder/` nicht von Hand ändern. Pfade relativ halten (eigene Adresse geplant).
  Die langen Einträge liegen in `src/world/eintraege/bereich-N.json` (aus dem Projektordner mit `--eintraege <ordner>`); daraus entsteht `world/eintraege/bereich-N.js`,
  das die Seite je Bereich nachlädt. Keine Belege und keine internen Notizen in diese Dateien (`tests/world.test.mjs`).
  Englisch (`world/en/`) entsteht im selben Lauf: sichtbare Texte stehen in der Vorlage als `⟦deutsch¦english⟧`, Personen in `src/world/en/personen.json`,
  lange Einträge in `src/world/en/eintraege/` (aus dem Projektordner mit `--en <ordner>`), Bereichs- und Zettelnamen aus `alpha/theorie/en/daten.js`,
  Bildtexte je Bereich in `bilder/bereich-N/en.js` (Schalter `&l=en`). Wer deutschen Text der Seite, der Personen oder der Einträge ändert, zieht Englisch nach.
  Bühne mit Text (10.12.2026): am Handy legt die Navigation ihre Zeile «‹ n / 18 › Eintrag lesen» genau über die Blätterzeile der Bilderseite und blendet deren
  `nav` aus (Klasse `ow-b`), damit das Bild keine Höhe verliert; am Laptop steht der Eintrag neben dem Bild. Wer in den Bilderseiten `nav`, `.fuss`, die ids
  `zurueck`/`weiter` oder `LX.szenen` ändert, führt `.bleiste` in `tools/world/vorlage.html` nach (`tests/world.test.mjs` wacht darüber).
  Teilen (10.12.2026): je Person `world/p/<kurz>/` und `world/en/p/<kurz>/` (aus `bau.py`) mit Karte `world/karten/<kurz>.jpg` aus `tools/world/karten.mjs`;
  ein neues oder geändertes Bild braucht eine neue Karte (`node tools/world/karten.mjs <kurz>`, dann `bau.py`). Facebook merkt sich Karten je Adresse.
- **Startseite:** `/` ist der Neubau. Vom 21. bis 22.11.2026 stand dort die Brillant-Seite und der Neubau-Start hiess `/start/`;
  `/start/` leitet seither per 301 auf `/`, die Brillant-Seite liegt wieder unter `/alpha/brillant/` (noindex, erste Webdesign-Referenz).
- SEO: Gibt es eine Seite im Neubau und ältere Fassungen, zeigt das canonical der alten auf
  den Neubau, und die alte fällt aus der Sitemap (16. November 2026: Strophen).
- **Register:** `src/register.json` führt jede Arbeit mit Tür und Status. Wer eine Seite
  öffnet, sperrt, verlinkt oder neu anlegt, trägt es dort nach (`tests/register.test.mjs`).
- **Musik:** `"oeffentlich"` in `listen/<slug>/ep.json` steuert `/b/hoeren/`, Startseite und
  Sitemap; die Hörseite selbst (kanonisch oder `noindex`) von Hand passend setzen.
- **Werke zum Kaufen (seit 2.12.2026):** Daten in `src/art/werke.json`, Seiten aus `tools/b-werke.mjs` (`/werke/<slug>/`, Register
  `/werke/echtheit/<nummer>/`), Anfrage und Reservation `b/werke/anfrage.php` (Daten in `b/werke/anfragen/`, vom Deploy ausgenommen),
  Zertifikat `tools/werke-zertifikat.mjs`. Muster nur mit `WERKE_MUSTER=1` als Vorschau bauen, so nie committen.
- **Werke vorerst nicht verlinkt (seit 9.12.2026, Christian: «den link zu den werken vorerst unsichtbar auf der seite»):** `WERKE_SICHTBAR = false` in
  `tools/build-b.mjs` nimmt «Werke» aus dem Menü, den Abschnitt von der Startseite und die Verweise auf «Sehen» und der Fehlerseite; die Seiten unter
  `/werke/` bleiben erreichbar. Zurück nur mit seinem Wort: Schalter auf `true`, neu bauen, die datierten Erwartungen in `tests/b.test.mjs` und `tests/hostpoint.test.mjs` umkehren.
- **Werke erfassen (seit 6.12.2026):** `/werke/erfassen/` (noindex, nur DE, `src/b/erfassen.js`) schreibt mit dem Schlüssel der Redaktion
  direkt per GitHub-API auf `main`: ein Commit mit `src/art/werke.json` (`"erfasst": true`, nicht auch unter `/art/`) und den WebP in `art/bilder/`.
  Danach baut `.github/workflows/neubau-zuletzt.yml` den Neubau. Status `entwurf` erscheint nirgends. Test: `tests/werke-erfassen.e2e.mjs`.
- **Privater Bereich (seit 8.12.2026):** `/privat/` (Seite aus `tools/build-b.mjs`, PHP in `privat/`) mit dem Passwort der Stimme,
  Cookie 30 Tage. Was privat ist, nie als Datei ins öffentliche Repo, sondern aus ornament-studio (Artefakt) nach `~/ornament-geheim/`;
  Seiten im öffentlichen Repo nur über `privat/tor.php` sperren (`.htaccess`, z. B. der Hypertext `alpha/kunst/`). Test: `tests/privat-php.test.mjs`.
- **Musterseite (seit 13.12.2026):** `muster/index.html` ist die Quelle und wird von Hand gepflegt (kein Erzeuger); Lichtbild in `muster/licht.js`, Szenen und
  Werkzeuge in `muster/szenen.js` (bei Änderung `?v=` erhöhen). `muster/licht.js` bindet auch `/prozesse/` ein (17.12.2026): dort die Marke mitziehen. Zitate nur, wenn die Stelle gelesen ist; Christians Sätze, fremde Quellen und Claudes
  Texte getrennt (`docs/muster.md`, Protokoll `docs/muster/probe/LIESMICH.md`). Test: `tests/muster.test.mjs`; Browser-Prüfungen in `docs/muster/probe/*.js`.
- Vorschaukarten gezielt rechnen (`tools/b-kacheln.mjs de hoeren`), nie alle: ein Lauf ohne
  Namen ändert rund 250 PNG ohne sichtbaren Unterschied (13.11.2026).

## Skills für wiederkehrende Arbeit

- Neue Seite, App oder Unterseite → Skill `neue-seite` (Register, noindex/Sitemap, Zählung, Karte, Test-Ausnahmen). Am 7.12.2026 waren 18 Tests rot,
  weil das bei neuen Seiten liegen blieb.
- Deutscher Text im Neubau geändert → Skill `sprachen-nachziehen` (EN, ZH, Zettel, Fotos, Karten).
- Wöchentlicher Rundgang → Skill `wochenpflege` (findet und berichtet, merged nie).
- Film auf gemieteter Grafikkarte (Runpod, Blender) → Skill `gpu-film`: nur mit Christians OK für diesen Lauf, Pod danach sofort löschen, Kosten notieren.
- Reel von Anfang bis Ende (Text, Stimme, Bild) in einem Thread → Skill `reel`: zwei Haltepunkte (Text ok, Stimme ok). Die Tonspur kommt vom Workflow «Stimme» (Runpod, mit Höhen); in der Sitzung rechnen nur für Proben. Das Bild folgt dem Skill `reel-aus-eigener-stimme` (Canvas, roter Faden, 4:5).
- Reel-Bilder stilvoll, kein Cartoon (10.12.2026): Personen-Szenen aus den Bildern von ornament.world (`world/bilder/`), eingebunden über `welt.js` im Skill `reel-aus-eigener-stimme`; keine Piktogramme.
- Reel-Untertitel vor der Prüfseite mit lokaler Spracherkennung gegen die Stimme prüfen (11.12.2026: in Reel 22 lief das Bild 40 s lang einen Satz zu früh,
  weil eine lange Pause nach einem fremdsprachigen Wort als Absatzwechsel galt). Werkzeug im Skill `reel-aus-eigener-stimme`.
- Sprechtexte: Titel und Absätze enden immer mit Punkt, danach braucht es eine Pause, mindestens wie an einem Satzende
  (8.12.2026: ohne Punkt hing die Stimme in allen sechs Reels 16–21 den Titel ohne Pause an den ersten Satz).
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
- Composer-Motor (`alpha/composer/kern/motor.js`) rechnet jede Spur samt Kette live im AudioWorklet. Mehr Arbeit je Abtastwert
  auf jeder Spur (Messer, Hall) überlastet langsame Rechner: der Ton bricht weg (11.11.2026, 18 Spuren, acht Hallräume).
  Last im Browser messen (Worklet meldet `last`), veröffentlichte Plugins nur bitgleich beschleunigen (Fingerabdruck-Test).
- **Composer-Prüfstand** nach jeder Änderung an Erzeugern, Arrangement, Plugins oder Mischung (26.11.2026):
  `NODE_PATH=$(npm root -g) node tools/composer-pruefstand.mjs --spuren` bedient die echte App im unsichtbaren Browser (alle Stile, 90 s,
  Zufall fest → bitgleich, rund 10 min), misst Lautheit, Spitze, Knackser, Abrisse, Clipping, Löcher, Dropouts, stille Spur-Takte,
  Rechenzeit, mit `--spuren` auch jede Spur einzeln (ein harter Schnitt einer Spur geht in der Mischung unter), und vergleicht mit
  `tests/composer-pruefstand/basis.json`; Exit 1 bei Verschlechterung, Bericht in `pruefstand/bericht.md`. Gewollte Änderungen mit
  `--basis-schreiben` festhalten. `--gemini` hört zusätzlich mit `gemini-4-hydrogen` (nur Hinweise, kein Beleg). Browser auf `de-CH`,
  sonst übersetzt die App die Meldungen. «Knackser» zählt auch harte Einsätze von Instrumenten: in der Basis stehen sie als bekannt.
  Seit 8.12.2026 läuft er auch auf GitHub (`.github/workflows/composer-pruefstand.yml`): von selbst bei jedem PR, der `alpha/composer/`, den Prüfstand oder
  die Basis berührt. Dort den Check «Prüfstand» abwarten statt in der Sitzung zehn Minuten zu rechnen; der Bericht steht in der Zusammenfassung des Laufs.
- Composer ist viersprachig (21.11.2026, `alpha/composer/sprache.js`): der Code schreibt deutsch, die Anzeige übersetzt aus
  `sprache-texte.js`. Neue sichtbare Texte dort mit EN/ES/FR nachtragen, sonst bleiben sie deutsch (`tests/composer-sprache.test.mjs`).
- Fotos aus der Dateiwahl in den Deleuze-Operatoren nur über `alpha/deleuze/gemeinsam/fotos.js` lesen (21.11.2026): `createImageBitmap`
  scheitert am Telefon an grossen Fotos (50–200 MP), das Bild-Element nicht; manche Dateiwähler geben keinen Typ mit.
- Shaderfarben in Three.js-Szenen sind linear, der OutputPass macht sRGB:
  gewünschte sRGB-Farben vorher umrechnen.
