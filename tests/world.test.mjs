// ornament.world (world/, seit 9. Dezember 2026): Die Seite und die langen Einträge kommen aus tools/world/bau.py. Dieser Test hält Quelle
// und Ausgabe zusammen: Wer Personen, Einträge oder die Vorlage ändert und nicht neu baut, sieht es hier.
//   node --test tests/world.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, existsSync, readdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
const lies = (p) => readFileSync(new URL(p, root), "utf8");
const seite = lies("world/index.html");
const personen = JSON.parse(lies("src/world/personen.json"));
const marken = JSON.parse(seite.match(/const EV = (\{[^}]*\})/)[1]);
const FELDER = ["n", "titel", "verfahren", "satz", "leben", "weitere", "ort", "uebersetzungen", "nachbarn"];

test("ornament.world: Seite ist gebaut, noindex, ohne fremde Adressen für Schrift und Skript", () => {
  assert.ok(!/__[A-Z]+__/.test(seite), "kein Platzhalter der Vorlage bleibt stehen");
  assert.match(seite, /<meta name="robots" content="noindex">/);
  assert.ok(!/fonts\.googleapis|fonts\.gstatic|cdn\./.test(seite), "kein CDN");
  const karte = seite.match(/og:image" content="https:\/\/ornament\.cloud\/world\/([^"]+)"/)[1];
  assert.ok(existsSync(new URL(`world/${karte}`, root)), `Vorschaukarte ${karte} liegt im Ordner`);
});

test("ornament.world: 162 Personen, je Bereich neun Frauen und neun Männer, alle auf der Seite", () => {
  assert.equal(personen.length, 162);
  for (let b = 1; b <= 9; b++) for (const g of ["f", "m"]) assert.equal(personen.filter((p) => p.b === b && p.g === g).length, 9, `Bereich ${b}, ${g}`);
  for (const p of personen) assert.ok(seite.includes(JSON.stringify(p.n)), `${p.n} fehlt auf der Seite`);
});

test("ornament.world: lange Einträge für alle 162, Ausgabe passt zur Quelle und zur Versionsmarke", () => {
  const namen = new Map(personen.map((p) => [p.n, p.b]));
  let anzahl = 0;
  for (let b = 1; b <= 9; b++) {
    const quelle = JSON.parse(lies(`src/world/eintraege/bereich-${b}.json`));
    const js = lies(`world/eintraege/bereich-${b}.js`);
    assert.equal(createHash("sha1").update(js).digest("hex").slice(0, 8), marken[b], `Bereich ${b}: Marke ?v= stimmt nicht, neu bauen (python3 tools/world/bau.py)`);
    const aus = JSON.parse(js.slice(js.indexOf("[", js.indexOf("OW_EINTRAEGE(")), js.lastIndexOf("]") + 1).replaceAll("<\\/", "</"));
    assert.deepEqual(aus.map((e) => e.n), quelle.map((e) => e.n), `Bereich ${b}: Ausgabe und Quelle führen dieselben Namen`);
    for (const e of quelle) {
      assert.equal(namen.get(e.n), b, `${e.n} steht in Bereich ${b}`);
      for (const k of Object.keys(e)) assert.ok(FELDER.includes(k), `${e.n}: Feld «${k}» gehört nicht auf die Seite (Belege und Notizen bleiben intern)`);
      for (const k of ["titel", "verfahren", "satz", "leben", "ort"]) assert.ok(typeof e[k] === "string" && e[k].trim(), `${e.n}: ${k} fehlt`);
      for (const k of ["praxis", "agogik", "therapie", "bildung"]) assert.ok(e.uebersetzungen?.[k]?.trim(), `${e.n}: Übersetzung ${k} fehlt`);
      for (const x of e.nachbarn) assert.ok(namen.has(x.n), `${e.n}: Nachbar «${x.n}» gibt es nicht`);
      assert.ok(!JSON.stringify(e).includes("ß"), `${e.n}: Schweizer Schreibung (kein ß)`);
      assert.ok(!/https?:\/\//.test(JSON.stringify(e)), `${e.n}: keine Verweise oder Adressen im Eintrag`);
      anzahl++;
    }
  }
  assert.equal(anzahl, 162);
  assert.deepEqual(readdirSync(new URL("world/eintraege/", root)).sort(), Array.from({ length: 9 }, (_, i) => `bereich-${i + 1}.js`));
});
