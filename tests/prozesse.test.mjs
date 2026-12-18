// Prozesse (17.12.2026): Daten aktuell, Seite direktlink (noindex, nicht in der Sitemap), alle sieben Prozesse vollständig.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { daten } from "../tools/build-prozesse.mjs";

const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("Prozesse: prozesse/daten.js entspricht den Quellen (node tools/build-prozesse.mjs)", () => {
  const erwartet = "// Erzeugt von tools/build-prozesse.mjs – nicht von Hand ändern.\nwindow.PROZESSE = " + JSON.stringify(daten()) + ";\n";
  assert.equal(lies("prozesse/daten.js"), erwartet);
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
