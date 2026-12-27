# Reel-Seite `/reels/`

Seit 27. Dezember 2026 (Christian: «dass die fertigen reels dann jeweils auf eine reel-Seite bei ornament.cloud präsentierst und dazu einen eigenen
Menupnkt machst», «Dort sollen diese reels insgesamt zu sehen sein: vorerst deutsch»). Gezeigt wird die Serie «Zettelkasten»: 49 Zettel, je bis drei Reels.
Das neueste steht gross zuoberst, die übrigen darunter je Zettel. Der Film lädt erst auf einen Tipp.

Solange `src/b/reels.json` leer ist, gibt es weder Seite noch Menüpunkt.

## Wo was liegt

| Was | Wo |
|---|---|
| Angaben und Text je Reel | `src/b/reels.json` |
| Titelbild, 1080 × 1350 | `b/bilder/reels/<id>.jpg` |
| Film, höchstens 80 MB | auf dem Webspace `b/reels/filme/<id>.mp4`, **nie in Git**; Christian lädt ihn unter `/privat/` hoch (`privat/film.php`, `privat/film.js`) |
| Seite | `tools/build-b.mjs` (Abschnitt «Reels»), `src/b/reels.js`, `src/b/reels.css` |

## Ein fertiges Reel eintragen

1. Christian lädt die Download-Fassung unter ornament.cloud/privat/ hoch, **bevor** der Eintrag live geht. Heisst die Datei `Z01a_….mp4`, wählt die Seite Zettel und Reel selbst.
2. Titelbild ablegen, Eintrag in `src/b/reels.json` ergänzen (Text wörtlich aus dem abgenommenen Sprechtext, ohne Ausspracheschreibweisen).
3. `node tools/build-b.mjs`, dann `node --test tests/reels.test.mjs`. PR, live erst nach Christians «live».
4. Film ersetzt? `fassung` im Eintrag hochzählen, sonst zeigen Browser bis zu einem Tag die alte Datei.

Nur beim **ersten** Reel zusätzlich: `V` in `tools/build-b.mjs` erhöhen (der Menüpunkt braucht `.hauptnav[data-punkte="5"]` aus `b.css`), die Seiten von «Social Media»
neu bauen (`node tools/build-social-media.mjs`, sie übernehmen das Menü), `b/reels/` in `src/register.json` eintragen, danach `node tools/cockpit.mjs`,
und die Vorschaukarte rechnen (`NODE_PATH=$(npm root -g) node tools/b-kacheln.mjs de reels`).

Vorschau mit einer anderen Liste: `REELS_DATEI=/pfad/liste.json node tools/build-b.mjs`. Danach ohne die Variable neu bauen und `b/reels/index.html` löschen.
