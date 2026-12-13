// Italienische Fassung der Theorie (alpha/theorie/it/, 7. Dezember 2026): Jeder Bereich und jeder Zettel aus alpha/theorie/theorie.js
// braucht eine Übersetzung in alpha/theorie/it/daten.js, mit gleich vielen Absätzen, Sätzen und Querverweisen.
// Schlägt der Test fehl, wurde ein Zettel auf Deutsch geändert oder neu angelegt: die italienische Fassung nachtragen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const lies = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const s = lies("alpha/theorie/theorie.js");
const b = s.indexOf("{", s.indexOf("var DATEN")); let d = 0, e = b;
for (let i = b; i < s.length; i++) { const c = s[i]; if (c === '"') { i++; while (s[i] !== '"') { if (s[i] === "\\") i++; i++; } continue; } if (c === "{") d++; if (c === "}") { d--; if (d === 0) { e = i; break; } } }
const DE = JSON.parse(s.slice(b, e + 1));
const fenster = {}; vm.runInNewContext(lies("alpha/theorie/it/daten.js"), { window: fenster });
const IT = fenster.THEORIE_IT;

test("jeder Bereich ist übersetzt", () => {
  for (const x of DE.B) {
    const y = IT.B[x.n]; assert.ok(y, `Bereich ${x.n} fehlt`);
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
    const y = IT.Z[x.id]; assert.ok(y, `Zettel ${x.id} fehlt in it/daten.js`);
    for (const k of ["lt", "satz", "schluss"]) assert.ok(y[k], `Zettel ${x.id}: ${k}`);
    assert.equal(y.lese.length, x.lese.length, `Zettel ${x.id}: Absätze`);
    assert.equal(y.quer.length, x.quer.length, `Zettel ${x.id}: Querverweise`);
    assert.equal(!!y.frage, !!x.frage, `Zettel ${x.id}: offene Frage`);
  }
  assert.deepEqual(Object.keys(IT.Z).filter((id) => !DE.Z.some((x) => x.id === id)), [], "Übersetzungen ohne deutschen Zettel");
});

test("Texte sind italienisch, nicht deutsch oder englisch geblieben", () => {
  const t = lies("alpha/theorie/it/daten.js").split("\n").filter((z) => !z.startsWith("//")).join("\n") + lies("alpha/theorie/it/index.html").replace(/<!--[\s\S]*?-->/g, "");
  assert.ok(!/ß|[“”]/.test(t), "ß oder englische Anführungszeichen gefunden (italienisch: « »)");
  const alle = [...Object.values(IT.Z).flatMap((z) => z.lese), ...Object.values(IT.B).flatMap((b) => [...b.lese, ...(b.mehr || []).flatMap((m) => m.lese)])];
  for (const p of alle) assert.match(p, /(^|\s)(che|il|la|di|non|è|e|un|una|a)(\s|$)/u, `Absatz nicht italienisch: ${p.slice(0, 60)}`);
  for (const p of alle) assert.doesNotMatch(p, /(?<!\p{L})(the|and|der|nicht|ist)(?!\p{L})/u, `Absatz mit englischen oder deutschen Wörtern: ${p.slice(0, 60)}`);
});

test("alle vier Fassungen verweisen aufeinander, auch Khipu und Stein", () => {
  const seiten = ["", "en/", "zh/", "it/"].map((d) => lies(`alpha/theorie/${d}index.html`));
  for (const h of seiten) {
    assert.match(h, /hreflang="it" href="https:\/\/ornament.cloud\/alpha\/theorie\/it\/"/);
    assert.match(h, /<meta name="robots" content="noindex">/);
  }
  const [de, en, zh, it] = seiten;
  assert.match(de, /data-ziel="it\/"/); assert.match(en, /data-ziel="\.\.\/it\/"/); assert.match(zh, /data-ziel="\.\.\/it\/"/);
  for (const z of ["\.\.\/", "\.\.\/en\/", "\.\.\/zh\/"]) assert.match(it, new RegExp(`data-ziel="${z}"`));
  const v = (h) => h.match(/theorie\.js\?v=(\d+)/)[1]; for (const h of seiten) assert.equal(v(h), v(it), "gleiche Versionsmarke für theorie.js");
  const c = (h) => h.match(/theorie\.css\?v=(\d+)/)[1]; for (const h of seiten) assert.equal(c(h), c(it));
  for (const teil of ["khipu"]) {   // «In Stein» ist seit 8. Dezember 2026 herausgenommen (Christian: «ganz herausnehmen»)
    for (const d of ["", "en/", "zh/"]) assert.match(lies(`alpha/theorie/${d}${teil}/index.html`), new RegExp(`href="(\\.\\./)+it/${teil}/" hreflang="it"`), `${d}${teil}: Link auf IT`);
    assert.match(lies(`alpha/theorie/it/${teil}/index.html`), /<html lang="it">/);
  }
  assert.match(lies("alpha/theorie/khipu/khipu.js"), /THEORIE_IT/);
});
