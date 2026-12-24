// Prozesse (17.12.2026): Daten aktuell, Seite direktlink (noindex, nicht in der Sitemap), alle sieben Prozesse vollständig.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { daten } from "../tools/build-prozesse.mjs";

const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("Prozesse: prozesse/daten.js entspricht den Quellen (node tools/build-prozesse.mjs)", () => {
  const erwartet = "// Erzeugt von tools/build-prozesse.mjs – nicht von Hand ändern.\nwindow.PROZESSE = " + JSON.stringify(daten()) + ";\n";
  assert.equal(lies("prozesse/daten.js"), erwartet);
  const en = "// Erzeugt von tools/build-prozesse.mjs – nicht von Hand ändern.\nwindow.PROZESSE = " + JSON.stringify(daten("en")) + ";\n";
  assert.equal(lies("prozesse/en/daten.js"), en);
});

test("Prozesse: englische Fassung (24.12.2026) ist vollständig, noindex und verweist auf die deutsche", () => {
  const de = daten(), en = daten("en"), html = lies("prozesse/en/index.html");
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.match(html, /href="\.\.\/" hreflang="de"/);
  assert.match(lies("prozesse/index.html"), /href="en\/" hreflang="en"/);
  assert.equal(en.prozesse.length, de.prozesse.length);
  en.prozesse.forEach((p, i) => {
    for (const k of ["titel", "kern", "kurztext", "ablauf", "form", "verteilung", "neu"]) assert.notEqual(p[k], de.prozesse[i][k], `Prozess ${p.nr} ${k} nicht übersetzt`);
    for (const k of ["wieso", "ausloeser", "verortung"]) assert.notEqual(p.lang[k], de.prozesse[i].lang[k]);
    assert.equal(p.bewegung, de.prozesse[i].bewegung); assert.equal(p.zettel, de.prozesse[i].zettel);
  });
  assert.ok(en.bewegungen.every((b) => b.pfad.includes("&l=en#")));
});

test("Prozesse: Seite bleibt noindex und ausserhalb der Sitemap, solange die Prüfraster nicht öffentlich sind", () => {
  assert.match(lies("prozesse/index.html"), /<meta name="robots" content="noindex">/);
  assert.ok(!lies("sitemap.xml").includes("/prozesse/"));
});

test("Prozesse: jeder Prozess hat Kurztext und Langtext (wieso, Auslöser, Verortung), kein ß", () => {
  const d = daten();
  assert.equal(d.prozesse.length, 7);
  for (const p of d.prozesse) {
    for (const t of [p.kurztext, p.lang?.wieso, p.lang?.ausloeser, p.lang?.verortung]) assert.ok(t && t.length > 40, `Prozess ${p.nr}`);
  }
  assert.ok(!lies("src/prozesse/inhalt.json").includes("ß"));
});
