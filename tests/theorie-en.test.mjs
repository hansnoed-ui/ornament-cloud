// Englische Fassung der Theorie (alpha/theorie/en/, 6. Dezember 2026): Jeder Bereich und jeder Zettel aus alpha/theorie/theorie.js
// braucht eine Übersetzung in alpha/theorie/en/daten.js, mit gleich vielen Absätzen, Sätzen und Querverweisen.
// Schlägt der Test fehl, wurde ein Zettel auf Deutsch geändert oder neu angelegt: die englische Fassung nachtragen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const lies = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const s = lies("alpha/theorie/theorie.js");
const b = s.indexOf("{", s.indexOf("var DATEN")); let d = 0, e = b;
for (let i = b; i < s.length; i++) { const c = s[i]; if (c === '"') { i++; while (s[i] !== '"') { if (s[i] === "\\") i++; i++; } continue; } if (c === "{") d++; if (c === "}") { d--; if (d === 0) { e = i; break; } } }
const DE = JSON.parse(s.slice(b, e + 1));
const fenster = {}; vm.runInNewContext(lies("alpha/theorie/en/daten.js"), { window: fenster });
const EN = fenster.THEORIE_EN;

test("jeder Bereich ist übersetzt", () => {
  for (const x of DE.B) {
    const y = EN.B[x.n]; assert.ok(y, `Bereich ${x.n} fehlt`);
    for (const k of ["name", "sub", "lt"]) assert.ok(y[k], `Bereich ${x.n}: ${k}`);
    assert.equal(y.lese.length, x.lese.length, `Bereich ${x.n}: Absätze`);
    assert.equal(y.saetze.length, x.saetze.length, `Bereich ${x.n}: Sätze`);
    // weitere Lesetexte (zweite Runde, 7. Dezember 2026)
    assert.equal((y.mehr || []).length, (x.mehr || []).length, `Bereich ${x.n}: weitere Lesetexte`);
    (x.mehr || []).forEach((m, i) => {
      assert.ok(y.mehr[i].lt, `Bereich ${x.n}: Titel des ${i + 2}. Lesetexts`);
      assert.equal(y.mehr[i].lese.length, m.lese.length, `Bereich ${x.n}: Absätze im ${i + 2}. Lesetext`);
      assert.equal(y.mehr[i].saetze.length, m.saetze.length, `Bereich ${x.n}: Sätze im ${i + 2}. Lesetext`);
    });
  }
});

test("jeder Zettel ist übersetzt", () => {
  for (const x of DE.Z) {
    const y = EN.Z[x.id]; assert.ok(y, `Zettel ${x.id} fehlt in en/daten.js`);
    for (const k of ["lt", "satz", "schluss"]) assert.ok(y[k], `Zettel ${x.id}: ${k}`);
    assert.equal(y.lese.length, x.lese.length, `Zettel ${x.id}: Absätze`);
    assert.equal(y.quer.length, x.quer.length, `Zettel ${x.id}: Querverweise`);
    assert.equal(!!y.frage, !!x.frage, `Zettel ${x.id}: offene Frage`);
  }
  assert.deepEqual(Object.keys(EN.Z).filter((id) => !DE.Z.some((x) => x.id === id)), [], "Übersetzungen ohne deutschen Zettel");
});

test("keine deutschen Anführungszeichen und kein ß im Englischen", () => {
  const t = lies("alpha/theorie/en/daten.js").split("\n").filter((z) => !z.startsWith("//")).join("\n") + lies("alpha/theorie/en/index.html").replace(/<!--[\s\S]*?-->/g, "");
  assert.ok(!/[«»ß]/.test(t), "« » oder ß gefunden");
});

test("beide Fassungen verweisen aufeinander", () => {
  const de = lies("alpha/theorie/index.html"), en = lies("alpha/theorie/en/index.html");
  for (const h of [de, en]) { assert.match(h, /hreflang="en" href="https:\/\/ornament.cloud\/alpha\/theorie\/en\/"/); assert.match(h, /<meta name="robots" content="noindex">/); }
  assert.match(de, /href="en\/"/); assert.match(en, /href="\.\.\/" hreflang="de"/);
  const v = (h) => h.match(/theorie\.js\?v=(\d+)/)[1]; assert.equal(v(de), v(en), "gleiche Versionsmarke für theorie.js");
});
