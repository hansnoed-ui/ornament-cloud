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

// Christian, 9.12.2026 («Etwas knapp»): Am Handy (360 px breit) stiess der äussere Kreis des Fächers an den Bildrand,
// die Zahlen IX und IV waren angeschnitten. Der Radius wird darum aus dem äusseren Kreis (1,215 R) gerechnet.
test("ornament.world: der Fächer bleibt samt äusserem Kreis im Bild, auch am schmalen Handy", () => {
  const formel = seite.match(/const zielR = (.+?); ros\.R = /);
  assert.ok(formel, "Formel für den Radius des Fächers gefunden");
  const radius = new Function("W", "rechts", "hv", `return ${formel[1]};`);
  for (const W of [320, 360, 390, 412, 600]) {
    const R = radius(W, 0, 2000);
    assert.ok(R * 1.215 + 12 <= W / 2, `Breite ${W}: äusserer Kreis ${Math.round(R * 1.215)} px von der Mitte, halbe Breite ${W / 2}`);
  }
  // am Laptop mit offenem Eintrag (458 px rechts) gilt dasselbe für die freie Fläche
  assert.ok(radius(1280, 458, 2000) * 1.215 + 12 <= (1280 - 458) / 2);
});

test("ornament.world: der Titel führt zurück zum Start", () => {
  assert.match(seite, /<h1><a href="#rapport" id="heim"[^>]*>ornament\.world<\/a>/);
  assert.match(seite, /getElementById\('heim'\)\.addEventListener\('click'/);
});

// Englische Fassung (world/en/, Christian 9.12.2026: «Nachher: englisch»). Dieselbe Vorlage, jeder sichtbare Text als ⟦deutsch¦english⟧;
// die englischen Texte liegen in src/world/en/. Wer einen deutschen Eintrag neu gliedert oder eine Person ändert, zieht dort nach.
const en = lies("world/en/index.html");
// eine Datenzeile der Seite lesen: «const NAME = {…};», dahinter darf ein Kommentar stehen
const daten = (html, name) => { const i = html.indexOf(`const ${name} = `) + `const ${name} = `.length, zeile = html.slice(i, html.indexOf("\n", i)); return JSON.parse(zeile.slice(0, zeile.search(/;\s*(\/\/.*)?$/))); };

test("ornament.world englisch: Seite gebaut, noindex, ohne deutsche Oberfläche, Sprachwahl in beide Richtungen", () => {
  assert.match(en, /<html lang="en">/);
  assert.match(en, /<meta name="robots" content="noindex">/);
  for (const s of [seite, en]) assert.ok(!/[⟦¦⟧]|__[A-Z]+__/.test(s), "keine Sprachmarke und kein Platzhalter bleibt stehen");
  assert.ok(!/fonts\.googleapis|fonts\.gstatic|cdn\./.test(en), "kein CDN");
  assert.match(en, /href="\.\.\/schrift\/schriften\.css/);
  assert.match(seite, /<a href="en\/" lang="en"/);
  assert.match(en, /<a href="\.\.\/" lang="de"/);
  // sichtbare Texte (Kommentare im Skript bleiben deutsch)
  for (const wort of ["'Eintrag lesen'", ">Zentrales Verfahren<", ">Wie liest man das?<", 'aria-label="Schliessen"', ">Rapport<", ">Nachbarn<", "'Wischen dreht"]) {
    assert.ok(seite.includes(wort), `${wort} steht auf der deutschen Seite`);
    assert.ok(!en.includes(wort), `${wort} steht noch deutsch auf der englischen Seite`);
  }
  for (const wort of ["'Read entry'", ">Central procedure<", ">Repeat<", ">Neighbours<"]) {
    assert.ok(en.includes(wort), `${wort} steht auf der englischen Seite`);
    assert.ok(!seite.includes(wort), `${wort} steht englisch auf der deutschen Seite`);
  }
});

test("ornament.world englisch: alle 162 Personen mit Kurzsatz, Rolle und Bildtitel; Bereiche und Zettel englisch; Bilderseiten schalten mit l=en um", () => {
  const P = daten(en, "P"), PD = daten(seite, "P"), U = JSON.parse(lies("src/world/en/personen.json"));
  assert.equal(P.length, 162);
  P.forEach((p, i) => {
    const d = PD[i];
    assert.equal(p.d || p.n, d.n, `${d.n}: gleiche Person an gleicher Stelle`);
    assert.deepEqual([p.b, p.g, p.z], [d.b, d.g, d.z], `${d.n}: Bereich, Geschlecht und Zettel wie deutsch`);
    assert.ok(p.s && p.r, `${d.n}: englischer Kurzsatz oder Rolle fehlt (src/world/en/personen.json)`);
    assert.ok(!/ß|[«»„]/.test(p.s + p.r), `${d.n}: deutsche Zeichen im englischen Text`);
    assert.ok(!/\b(um|Jh)\b/.test(p.j), `${d.n}: Lebensdaten «${p.j}» sind noch deutsch`);
  });
  const quelle = JSON.parse(lies("src/world/personen.json"));
  for (const q of quelle) if (q.h) assert.ok(U[q.n]?.h?.trim(), `${q.n}: Herkunft fehlt englisch (Feld h)`);
  const ZD = daten(en, "ZD"), ZDD = daten(seite, "ZD");
  assert.equal(ZD.B.length, 9);
  assert.deepEqual(Object.keys(ZD.Z), Object.keys(ZDD.Z), "dieselben Zettel wie deutsch");
  assert.equal(ZD.B[0], "Perception and Communication");
  // dieselben Bilderseiten wie deutsch, mit &l=en; der Titel auf dem Knopf kommt aus bilder/bereich-N/en.js und ist darum derselbe wie auf der Bühne
  const B = daten(en, "BILDER"), BD = daten(seite, "BILDER");
  assert.equal(Object.keys(B).length, 162);
  for (const p of P) {
    const b = B[p.n], d = BD[p.d || p.n];
    assert.match(b.pfad, /^\.\.\/bilder\/bereich-\d\/index\.html\?v=[0-9a-f]{8}&l=en#/, `${p.n}: Pfad der Bilderseite`);
    assert.equal(b.pfad.slice(3).replace("&l=en", ""), d.pfad, `${p.n}: dieselbe Szene wie deutsch`);
    assert.ok(b.titel && b.titel !== d.titel, `${p.n}: englischer Bildtitel fehlt (bilder/${b.pfad.match(/bereich-\d/)[0]}/en.js)`);
  }
  for (let n = 1; n <= 9; n++) {
    const ordner = `world/bilder/bereich-${n}/`;
    assert.ok(existsSync(new URL(`${ordner}en.js`, root)), `${ordner}en.js fehlt`);
    assert.match(lies(`${ordner}index.html`), /<script src="en\.js\?v=\d+"><\/script>/, `${ordner}index.html lädt en.js`);
    assert.ok(lies(`${ordner}basis.js`).includes("LX.en="), `${ordner}basis.js kennt den Schalter l=en`);
    assert.ok(lies(`${ordner}en.js`).includes("LX.en"), `${ordner}en.js wirkt nur mit l=en`);
  }
});

test("ornament.world englisch: lange Einträge für alle 162, gegliedert wie die deutschen", () => {
  const marke = JSON.parse(en.match(/const EV = (\{[^}]*\})/)[1]), namen = Object.fromEntries(daten(en, "P").map((p) => [p.d || p.n, p.n]));
  let anzahl = 0;
  for (let b = 1; b <= 9; b++) {
    assert.ok(existsSync(new URL(`src/world/en/eintraege/bereich-${b}.json`, root)), `Bereich ${b}: englische Einträge fehlen`);
    const de = JSON.parse(lies(`src/world/eintraege/bereich-${b}.json`)), quelle = JSON.parse(lies(`src/world/en/eintraege/bereich-${b}.json`));
    const js = lies(`world/en/eintraege/bereich-${b}.js`);
    assert.equal(createHash("sha1").update(js).digest("hex").slice(0, 8), marke[b], `Bereich ${b}: Marke ?v= stimmt nicht, neu bauen`);
    const aus = JSON.parse(js.slice(js.indexOf("[", js.indexOf("OW_EINTRAEGE(")), js.lastIndexOf("]") + 1).replaceAll("<\\/", "</"));
    assert.deepEqual(aus.map((e) => e.n), de.map((e) => namen[e.n]), `Bereich ${b}: dieselben Personen in derselben Reihenfolge`);
    quelle.forEach((e, i) => {
      const d = de[i];
      assert.equal(e.n, d.n, `Bereich ${b}: Schlüssel n bleibt der deutsche Name`);
      for (const k of Object.keys(e)) assert.ok(FELDER.includes(k), `${e.n}: Feld «${k}» gehört nicht auf die Seite`);
      for (const k of ["titel", "verfahren", "satz", "leben", "ort"]) assert.ok(typeof e[k] === "string" && e[k].trim(), `${e.n}: ${k} fehlt englisch`);
      for (const k of ["praxis", "agogik", "therapie", "bildung"]) assert.ok(e.uebersetzungen?.[k]?.trim(), `${e.n}: Übersetzung ${k} fehlt englisch`);
      assert.deepEqual(e.weitere.map((w) => w.z || []), d.weitere.map((w) => w.z || []), `${e.n}: weitere Verfahren und ihre Zettel wie deutsch`);
      assert.deepEqual(e.nachbarn.map((x) => x.n), d.nachbarn.map((x) => x.n), `${e.n}: Nachbarn wie deutsch`);
      assert.ok(!/ß|[«»„]|https?:\/\//.test(JSON.stringify(e)), `${e.n}: deutsche Zeichen oder Adressen im englischen Eintrag`);
      anzahl++;
    });
  }
  assert.equal(anzahl, 162);
});
