// Chinesische Fassung der Theorie (alpha/theorie/zh/, 7. Dezember 2026): Jeder Bereich und jeder Zettel aus alpha/theorie/theorie.js
// braucht eine Übersetzung in alpha/theorie/zh/daten.js, mit gleich vielen Absätzen, Sätzen und Querverweisen.
// Schlägt der Test fehl, wurde ein Zettel auf Deutsch geändert oder neu angelegt: die chinesische Fassung nachtragen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const lies = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const s = lies("alpha/theorie/theorie.js");
const b = s.indexOf("{", s.indexOf("var DATEN")); let d = 0, e = b;
for (let i = b; i < s.length; i++) { const c = s[i]; if (c === '"') { i++; while (s[i] !== '"') { if (s[i] === "\\") i++; i++; } continue; } if (c === "{") d++; if (c === "}") { d--; if (d === 0) { e = i; break; } } }
const DE = JSON.parse(s.slice(b, e + 1));
const fenster = {}; vm.runInNewContext(lies("alpha/theorie/zh/daten.js"), { window: fenster });
const ZH = fenster.THEORIE_ZH;

test("jeder Bereich ist übersetzt", () => {
  for (const x of DE.B) {
    const y = ZH.B[x.n]; assert.ok(y, `Bereich ${x.n} fehlt`);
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
    const y = ZH.Z[x.id]; assert.ok(y, `Zettel ${x.id} fehlt in zh/daten.js`);
    for (const k of ["lt", "satz", "schluss"]) assert.ok(y[k], `Zettel ${x.id}: ${k}`);
    assert.equal(y.lese.length, x.lese.length, `Zettel ${x.id}: Absätze`);
    assert.equal(y.quer.length, x.quer.length, `Zettel ${x.id}: Querverweise`);
    assert.equal(!!y.frage, !!x.frage, `Zettel ${x.id}: offene Frage`);
  }
  assert.deepEqual(Object.keys(ZH.Z).filter((id) => !DE.Z.some((x) => x.id === id)), [], "Übersetzungen ohne deutschen Zettel");
});

test("Texte sind chinesisch, ohne deutsche Anführungszeichen", () => {
  const t = lies("alpha/theorie/zh/daten.js").split("\n").filter((z) => !z.startsWith("//")).join("\n") + lies("alpha/theorie/zh/index.html").replace(/<!--[\s\S]*?-->/g, "");
  assert.ok(!/[«»ß]/.test(t), "« » oder ß gefunden");
  for (const z of Object.values(ZH.Z)) for (const p of z.lese) assert.match(p, /[一-鿿]/, "Absatz ohne chinesische Zeichen");
});

test("alle drei Fassungen verweisen aufeinander", () => {
  const de = lies("alpha/theorie/index.html"), en = lies("alpha/theorie/en/index.html"), zh = lies("alpha/theorie/zh/index.html");
  for (const h of [de, en, zh]) {
    assert.match(h, /hreflang="zh-Hans" href="https:\/\/ornament.cloud\/alpha\/theorie\/zh\/"/);
    assert.match(h, /<meta name="robots" content="noindex">/);
  }
  assert.match(de, /data-ziel="zh\/"/); assert.match(en, /data-ziel="\.\.\/zh\/"/);
  assert.match(zh, /data-ziel="\.\.\/" hreflang="de"/); assert.match(zh, /data-ziel="\.\.\/en\/" hreflang="en"/);
  const v = (h) => h.match(/theorie\.js\?v=(\d+)/)[1]; assert.equal(v(de), v(zh), "gleiche Versionsmarke für theorie.js");
  const c = (h) => h.match(/theorie\.css\?v=(\d+)/)[1]; assert.equal(c(de), c(zh)); assert.equal(c(en), c(zh));
});
