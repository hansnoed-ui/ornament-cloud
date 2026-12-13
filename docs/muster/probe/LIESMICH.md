# Musterseite – Probe (13.12.2026)

Erste Etappe aus dem Konzept: Auftakt (Fläche aus Reel 23, an das Scrollen gebunden), Stationen 2 und 3 (Markt, Heer),
Werkzeug «Abweichung». Private Vorschau: https://claude.ai/artifact/ADATwsbciD6ApRkDCtu48m . Nicht auf ornament.cloud.

- `seite.html` ist die Seite (in der Vorschau als `index.html`; hier anders benannt, damit sie nicht als Seite der Website gilt).
  Sie lädt `licht.js`, `szenen.js` und drei Schriften, die im Repo unter `src/orma/app/schrift/` liegen
  (`newsreader-normal-latin.woff2`, `newsreader-italic-latin.woff2`, `instrument-sans-normal-latin.woff2`).
- `licht.js`: der Lichtkern der Reels für jede Leinwandgrösse (Canvas 2D, kein WebGL). `u` ist die Einheit (1 bei 1080 px Breite).
- `szenen.js`: vier Szenen `{dec, kam(LK, q, t, S), mal(LK, q, w, t, S)}`; `q` ist der Weg durch den Abschnitt (0 bis 1), `w` das Gewicht.
- Bild oben fest, Text läuft darunter und wird nach oben ausgeblendet (Maske auf `#rolle`); am breiten Schirm Bild rechts, Text links.
- Texte: Vorschlag von Claude, nicht abgenommen. Zitate aus `docs/muster/recherche.md`, nur aus gelesenen Quellen.

Gemessen im unsichtbaren Chromium (390 × 844): rund 10 ms je Bild. Mit vierfach gedrosseltem Prozessor 35 bis 55 ms;
darum senkt die Seite die Auflösung des Lichtbilds selbst in vier Stufen (330 000 bis 95 000 Bildpunkte), dann 13 bis 24 ms.
Auf einem echten Telefon ist das noch nicht gemessen.

Prüfen: im Ordner mit `index.html` einen Server starten, dann `node schau.js PORT AUSGABE 390 844 1 0 0.2 0.4 …` (Bildschirmfotos)
und `node test.js PORT` (Regler, Export, Drosselung, breiter Schirm).
