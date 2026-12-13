// Die Musterseite /muster/ (13. Dezember 2026, docs/muster.md): eine Seite für sich, von Hand gepflegt. Geprüft wird, was beim Weiterbauen leicht bricht:
// Kopf (noindex, Karte, Zählung), dass jedes Bild und jede Schrift da ist und Masse hat (CLAUDE.md: Bilder mit loading="lazy" brauchen Breite und Höhe),
// dass Schiene, Abschnitte und Szenen zusammenpassen, die 25 Halte von Station 9, der Schalter der drei Lesarten, und die kleine Maschine des Werkzeugs
// «Was sieht die Maschine?» (die Zahlen im Text der Seite stammen aus docs/muster/probe/ms_test.js).
//   node --test tests/muster.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const lies = (p) => readFileSync(new URL(p, root), "utf8");
const seite = lies("muster/index.html");
const alle = (re) => [...seite.matchAll(re)];

test("Kopf: Sprache, Beschreibung, noindex ohne canonical, Vorschaukarte, Besuchszählung", () => {
  assert.match(seite, /<html lang="de-CH"/);
  const d = seite.match(/<meta name="description" content="([^"]+)">/);
  assert.ok(d && d[1].length <= 200, "Beschreibung fehlt oder ist länger als 200 Zeichen");
  assert.match(seite, /<meta name="robots" content="noindex">/);
  assert.doesNotMatch(seite, /rel="canonical"/, "noindex: kein canonical");
  assert.match(seite, /<meta property="og:image" content="https:\/\/ornament\.cloud\/muster\/og-muster\.jpg">/);
  assert.ok(existsSync(new URL("muster/og-muster.jpg", root)), "og-muster.jpg fehlt");
  assert.match(seite, /data-goatcounter="https:\/\/ornament-cloud\.goatcounter\.com\/count"/);
});

test("nicht in der Sitemap, im Register als verlinkt (seit 13. Dezember 2026 zuunterst auf der Seite «Theorie»)", () => {
  assert.doesNotMatch(lies("sitemap.xml"), /ornament\.cloud\/muster\//);
  const e = JSON.parse(lies("src/register.json")).arbeiten.find((a) => a.id === "muster");
  assert.ok(e, "Eintrag «muster» fehlt im Register");
  assert.equal(e.adresse, "muster/");
  assert.equal(e.status, "verlinkt");
  for (const p of ["b/theorie/index.html", "b/en/theorie/index.html"]) assert.match(lies(p), /href="\/muster\/"/, p + " verlinkt die Musterseite nicht");
});

test("jedes Bild liegt im Ordner, hat Breite, Höhe und ein festes Seitenverhältnis; jede Schrift und jedes Skript ist da und trägt eine Versionsmarke", () => {
  const bilder = alle(/<img\b[^>]*>/g).map((m) => m[0]);
  assert.equal(bilder.length, 31, "25 Halte und 6 Belege");
  for (const b of bilder) {
    const src = b.match(/src="([^"]+)"/)[1];
    assert.ok(existsSync(new URL("muster/" + src, root)), src + " fehlt");
    assert.match(b, /width="\d+" height="\d+" style="aspect-ratio: \d+ \/ \d+;/, src + " ohne Masse");
    assert.match(b, /alt="[^"]{10,}"/, src + " ohne Bildtext");
  }
  // Kein Bild ist ein Link zum Museum (Christian, 13. Dezember 2026: «Die Links zum Smithsonian beim tippen auf die Bilder bitte rausnehmen»,
  // dann «Ja bitte die direktlinks zu den museen weg»)
  assert.equal(alle(/<a href="[^"]*"><img /g).length, 0, "ein Bild ist wieder verlinkt");
  // «ja, auch die Links unter den Bildern weg» (Christian, 13. Dezember 2026): Die Bildzeile nennt Museum und Inventarnummer, ohne Link
  assert.equal(alle(/<p class="haus">[^<]{12,}<br>/g).length, 31, "jede Bildzeile nennt Museum und Inventarnummer");
  assert.equal(alle(/<p class="haus">[^\n]*?<a /g).length, 0, "eine Bildzeile ist wieder verlinkt");
  for (const m of alle(/url\("(schrift\/[^"]+)"\)/g)) assert.ok(existsSync(new URL("muster/" + m[1], root)), m[1] + " fehlt");
  const skripte = alle(/<script src="([^"]+)"/g).map((m) => m[1]).filter((s) => !s.startsWith("/vendor/"));
  assert.deepEqual(skripte.map((s) => s.replace(/\?v=\d+$/, "")), ["licht.js", "szenen.js"]);
  for (const s of skripte) assert.match(s, /\?v=\d+$/, s + " ohne Versionsmarke");
});

test("Schiene, Abschnitte und Szenen passen zusammen", () => {
  const ziele = alle(/<button type="button" data-ziel="([a-z]+)"/g).map((m) => m[1]);
  const teile = alle(/<(?:section|header) class="st[^"]*" data-szene="(\d+)" id="([a-z]+)"/g).map((m) => [m[2], +m[1]]);
  assert.deepEqual(ziele, teile.map((t) => t[0]), "jeder Knopf der Schiene hat seinen Abschnitt, in derselben Reihenfolge");
  assert.equal(ziele.length, 16, "Auftakt, neun Stationen, sechs Werkzeuge");
  const zahl = (lies("muster/szenen.js").match(/SZENEN\.push\(/g) || []).length;
  assert.deepEqual([...new Set(teile.map((t) => t[1]))].sort((a, b) => a - b), Array.from({ length: zahl }, (_, i) => i), "jede Szene gehört zu genau einem Abschnitt");
});

test("Station 9 hat 25 Halte in Folge, die Tafel der Szene rechnet mit derselben Zahl", () => {
  const halte = alle(/<figure class="stueck" data-halt="(\d+)">/g).map((m) => +m[1]);
  assert.deepEqual(halte, Array.from({ length: 25 }, (_, i) => i));
  assert.equal(alle(/<figure class="stueck beleg">/g).length, 6);
  assert.match(lies("muster/szenen.js"), /const WE = \(\(\) => \{ const N = 25,/);
});

test("drei Lesarten: an jeder der neun Stationen ein Absatz je Lesart, alle Schalter kennen dieselben drei", () => {
  for (const l of ["geste", "code", "form"]) {
    assert.equal(alle(new RegExp(`<p data-l="${l}">[^<]{20,}</p>`, "g")).length, 9, "Absätze für " + l);
    assert.equal(alle(new RegExp(`<button type="button" data-lesart="${l}"`, "g")).length, 11, "Schalter für " + l);
  }
  assert.match(lies("muster/licht.js"), /function lesart\(m, T = 0\)/);
});

test("die Maschine erkennt ihre fünf Formen, kein Quadrat, und in zufälligen Punkten bei der Schwelle 0.42 nichts", () => {
  const ctx = vm.createContext({ Math, Float32Array, Uint8Array, Array, console });
  vm.runInContext(lies("muster/licht.js") + "\n" + lies("muster/szenen.js") + "\n;globalThis.MS = MS; globalThis.hash = hash;", ctx);
  const { MS, hash } = ctx;
  assert.deepEqual([...MS.NAMEN], ["Kreis", "Kreuz", "Dreieck", "Streifen", "Zickzack"]);
  assert.equal(MS.schwelle, 0.42);
  let s = 31337; const z = () => hash(s++) * 2 - 1;
  for (let c = 0; c < 5; c++) { let richtig = 0; for (let k = 0; k < 60; k++) { MS.striche = MS.form(c, z); MS.ruhe(); if (MS.sieht === c) richtig++; } assert.ok(richtig >= 52, `${MS.NAMEN[c]}: nur ${richtig} von 60 erkannt`); }
  MS.striche = [[[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]]]; MS.ruhe(); assert.equal(MS.sieht, -1, "ein Quadrat hat ihr niemand gezeigt");
  MS.striche = []; MS.ruhe(); for (let k = 0; k < 30; k++) { MS.ruhe(); MS.zufall(24); assert.equal(MS.sieht, -1, "sieht bei 0.42 etwas im Rauschen"); }
  MS.striche = MS.form(2, z); MS.ruhe(); assert.equal(MS.sieht, 2); let n = 0; while (MS.sieht === 2 && n < 60) { MS.gezielt(1); n++; } assert.ok(n < 40, "gezielte Störung kippt das Dreieck nicht");
});
