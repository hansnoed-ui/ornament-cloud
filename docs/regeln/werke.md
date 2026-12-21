# Werke – Regeln

Bis 21.12.2026 in der `CLAUDE.md` an der Wurzel; Text unverändert.

- **Werke vorerst nicht verlinkt (seit 9.12.2026, Christian: «den link zu den werken vorerst unsichtbar auf der seite»):** `WERKE_SICHTBAR = false` in
  `tools/build-b.mjs` nimmt «Werke» aus dem Menü, den Abschnitt von der Startseite und die Verweise auf «Sehen» und der Fehlerseite; die Seiten unter
  `/werke/` bleiben erreichbar. Zurück nur mit seinem Wort: Schalter auf `true`, neu bauen, die datierten Erwartungen in `tests/b.test.mjs` und `tests/hostpoint.test.mjs` umkehren.
- **Werke zum Kaufen (seit 2.12.2026):** Daten in `src/art/werke.json`, Seiten aus `tools/b-werke.mjs` (`/werke/<slug>/`, Register
  `/werke/echtheit/<nummer>/`), Anfrage und Reservation `b/werke/anfrage.php` (Daten in `b/werke/anfragen/`, vom Deploy ausgenommen),
  Zertifikat `tools/werke-zertifikat.mjs`. Muster nur mit `WERKE_MUSTER=1` als Vorschau bauen, so nie committen.
- **Werke erfassen (seit 6.12.2026):** `/werke/erfassen/` (noindex, nur DE, `src/b/erfassen.js`) schreibt mit dem Schlüssel der Redaktion
  direkt per GitHub-API auf `main`: ein Commit mit `src/art/werke.json` (`"erfasst": true`, nicht auch unter `/art/`) und den WebP in `art/bilder/`.
  Danach baut `.github/workflows/neubau-zuletzt.yml` den Neubau. Status `entwurf` erscheint nirgends. Test: `tests/werke-erfassen.e2e.mjs`.
