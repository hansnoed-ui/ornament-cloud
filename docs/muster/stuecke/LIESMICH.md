# Muster der Welt – Sammlungsstücke zur Auswahl (13.12.2026)

Christian am 13.12.2026: «Sammlungsstücke suchen», nach Claudes Befund, dass die Musterseite zur Kulturgeschichte weltweit zu wenig hat
(gelesen sind fast nur europäische Stimmen). Private Auswahlseite: https://claude.ai/artifact/GvT72mLejTkZ4AvQst6Unn .
Noch nichts davon steht in der Musterseite; Christian wählt zuerst.

- `auswahl.json`: 26 Stücke mit Nummer (wie auf der Auswahlseite), deutschem Kurztitel (von Claude), Land, Empfehlung und den Angaben des
  Museums unverändert (Titel, Kultur, Zeit, Material, Masse, Inventarnummer, Erwerb, Adresse). Abgerufen am 13.12.2026.
- 24 Stücke aus dem Metropolitan Museum of Art (Open Access, gemeinfrei), 2 aus dem Cleveland Museum of Art (CC0).
  Die Bilder liegen nur in der Vorschau, nicht im Repo; sie lassen sich über die Adresse im Datensatz wieder holen.
- `met.py ANFRAGEN.json AUSGABE.json`: Suche im Metropolitan Museum. Die alte Suche (`/v1/search`) ist seit 1.10.2026 abgeschaltet;
  es gilt `/public/collection/v1.1/search` mit `limit` und `offset`. Die Stücke selbst kommen weiter von `/v1/objects/<id>`.
  `a1.json`, `a2.json`: die gestellten Anfragen.
- Art Institute of Chicago: `api.artic.edu/api/v1/artworks/search?q=…&query[term][is_public_domain]=true`. Cleveland:
  `openaccess-api.clevelandart.org/api/artworks/?q=…&cc0=1&has_image=1`.

Was sich nicht fand: gemeinfreie Arbeiten der Ndebele und jüngerer Malerinnen (Mahlangu, Kngwarreye); für China kein Stoff mit klarem
Muster, nur ein Bronzegefäss. Noch nicht durchsucht: Rijksmuseum, Wellcome, Smithsonian, Europeana.

Vorsicht bei den Kurztiteln: Sie sagen nur, was im Datensatz steht oder auf dem Bild zu sehen ist. «Kaschmir» und «Katagami» stehen bei
den Schals und der Schablone nicht in den geprüften Feldern und sind darum nicht im Kurztitel.

## Zweite Runde (13.12.2026)

Christian: «Empfehlung nehmen» (die dreizehn Stücke 1, 2, 4, 5, 8, 9, 10, 12, 14, 15, 19, 23, 25 stehen in Station 9, Reihenfolge in
`reihe.json`), dann «weiter suchen». Achtzehn neue Stücke, Nummern 27 bis 44 in `auswahl.json` und auf der Auswahlseite oben:
China (Krug der Majiayao-Kultur, zwei Stoffe des 18. Jh., zwei Brokate der Yuan-Zeit), Australien (Schild aus Queensland), Korea
(Schreibkasten, Brautgewand), Mexiko (Stempel, Sarape), Indien (Jali), Ägypten (Wandfeld aus Kairo, Stofffragment bei Fustat gefunden),
England (Morris-Tapete), Schweiz (zwei bestickte Taschentücher), Südafrika (Halsschmuck mit Perlenfeld), Nordwestküste Amerikas
(Chilkat-Decke der Tlingit). Zehn aus dem Metropolitan Museum, acht aus Cleveland.

- Empfehlung von Claude für Station 9: 27, 30, 32, 34, 40, 41, 42. Noch nicht gewählt, noch nicht in der Musterseite.
- `gen.py` baut die Auswahlseite aus `auswahl.json` und `kandidaten2.json` (liegt nur im Arbeitsordner der Sitzung).
- Smithsonian (`api.si.edu`): mit `DEMO_KEY` nach wenigen Anfragen gesperrt; für eine ernsthafte Suche braucht es einen eigenen
  Schlüssel von api.data.gov. Dort gäbe es Chilkat-Musterbretter (NMNH, NMAI, Daten CC0; Bildrechte nicht geprüft).
- Weiterhin nichts Gemeinfreies aus lebenden Werkstätten (Ndebele, Mahlangu, Kngwarreye).
