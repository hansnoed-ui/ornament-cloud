# ornament.world – Regeln

Gilt für `world/`, `src/world/` und `tools/world/`. Bis 21.12.2026 in der `CLAUDE.md` an der Wurzel; Text unverändert.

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
  ein neues oder geändertes Bild braucht eine neue Karte (`node tools/world/karten.mjs <kurz>`, dann `bau.py`). Ändern sich Name oder Jahre, zuerst
  `bau.py`, dann Karte, dann noch einmal `bau.py`: Die Karte liest beides aus der gebauten Seite (21.12.2026, Kusama stand sonst weiter als lebend da). Facebook merkt sich Karten je Adresse.
