// Tests für „Nebeneinander, Nacheinander“ (Doppelspalt der Wahrnehmung)
//
//   node --experimental-strip-types --no-warnings --test tests/doppelspalt.test.mjs
//
// Prüft die Browser-Module gegen die TypeScript-Originale des Produktionspakets
// und die Spin-Physik mit vielen zufälligen Gesten.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("../", import.meta.url);
const js = p => new URL(`portfolio/nebeneinander-nacheinander/js/${p}`, root).href;

const { artists } = await import(js("data/artists.js"));
const { theorists } = await import(js("data/theorists.js"));
const { constellations } = await import(js("data/constellations.js"));
const { validateDataset, assertDatasetValid } = await import(js("lib/validation.js"));
const { drawConstellation, simulateDraws, secureRandomIndex } = await import(js("lib/random.js"));
const geo = await import(js("lib/geometry.js"));
const spin = await import(js("lib/spin.js"));
const { symbolMarkup, SYMBOL_COUNT } = await import(js("symbols.js"));

// TypeScript-Originale: in ein Temp-Verzeichnis kopieren und nur die Importpfade für Node ergänzen
const tmp = mkdtempSync(join(tmpdir(), "doppelspalt-"));
cpSync(new URL("src/doppelspalt/src/", root), tmp, { recursive: true });
for (const dir of ["data", "lib/double-slit"]) {
  for (const f of readdirSync(join(tmp, dir)).filter((n) => n.endsWith(".ts"))) {   // data/en/ (die Konstellationen auf Englisch, JSON) bleibt aussen vor
    const p = join(tmp, dir, f);
    writeFileSync(p, readFileSync(p, "utf8").replace(/from "(\.\.?\/[^"]+)"/g, 'from "$1.ts"'));
  }
}
const ts = {
  artists: (await import(join(tmp, "data/artists.ts"))).artists,
  theorists: (await import(join(tmp, "data/theorists.ts"))).theorists,
  constellations: (await import(join(tmp, "data/constellations.ts"))).constellations,
  validation: await import(join(tmp, "lib/double-slit/validation.ts")),
  random: await import(join(tmp, "lib/double-slit/random.ts")),
};

test("Browser-Daten entsprechen Zeichen für Zeichen den TypeScript-Originalen", () => {
  assert.deepEqual(JSON.parse(JSON.stringify(artists)), JSON.parse(JSON.stringify(ts.artists)));
  assert.deepEqual(JSON.parse(JSON.stringify(theorists)), JSON.parse(JSON.stringify(ts.theorists)));
  assert.deepEqual(JSON.parse(JSON.stringify(constellations)), JSON.parse(JSON.stringify(ts.constellations)));
});

// verbindliche redaktionelle Fassung (Semikolon-CSV, UTF-8)
// Datei und erwartete Anzahl kommen aus der Redaktion selbst, nicht aus einer festen Zahl
const REDAKTION = "src/doppelspalt/" + JSON.parse(readFileSync(new URL("src/doppelspalt/manifest.json", root), "utf8")).editorialFile;
function parseCsv(src) {
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    if (q) { if (ch === '"' && src[i + 1] === '"') { f += '"'; i += 1; } else if (ch === '"') q = false; else f += ch; }
    else if (ch === '"') q = true;
    else if (ch === ";") { row.push(f); f = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && src[i + 1] === "\n") i += 1; row.push(f); rows.push(row); row = []; f = ""; }
    else f += ch;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(c => c !== ""));
}

const REDAKTION_ROWS = parseCsv(readFileSync(new URL(REDAKTION, root), "utf8").replace(/^\uFEFF/, "")).slice(1);
const EXPECTED = REDAKTION_ROWS.length;

test("20 Künstler, 20 Theoretiker, so viele Datensätze wie in der redaktionellen Fassung", () => {
  assert.equal(artists.length, 20);
  assert.equal(theorists.length, 20);
  assert.ok(EXPECTED > 0);
  assert.equal(constellations.length, EXPECTED);
  assert.deepEqual(constellations.map(c => c.editorialNumber), Array.from({ length: EXPECTED }, (_, i) => i + 1));
});

test("Datenbestand entspricht Zeichen für Zeichen der redaktionellen Fassung (CSV)", () => {
  assert.equal(REDAKTION_ROWS.length, constellations.length);
  REDAKTION_ROWS.forEach(([nr, a, , t, , text, frage], i) => {
    const c = constellations[i];
    assert.deepEqual([c.editorialNumber, c.artistId, c.theoristId, c.text, c.question], [Number(nr), a, t, text, frage], `#${nr}`);
  });
});

test("Originale Validierung des Pakets (strict) besteht ohne Befund", () => {
  assert.deepEqual(ts.validation.validateDataset({ strictUniquePairs: true }), []);
  assert.deepEqual(ts.validation.validateDataset({ strictUniquePairs: true, expectedConstellations: EXPECTED }), []);
  ts.validation.assertDatasetValid({ strictUniquePairs: true });
});

test("Übertragene Validierung liefert dasselbe Ergebnis", () => {
  assert.deepEqual(validateDataset({ strictUniquePairs: true }), []);
  assert.deepEqual(validateDataset({ strictUniquePairs: true, expectedConstellations: EXPECTED }), []);
  assertDatasetValid({ strictUniquePairs: true });
});

test("alle IDs und Verweise gültig, alle 40 Personen verwendet, eindeutige Paare", () => {
  const a = new Set(artists.map(p => p.id)), t = new Set(theorists.map(p => p.id));
  const pairs = new Set();
  for (const c of constellations) {
    assert.ok(a.has(c.artistId), c.id);
    assert.ok(t.has(c.theoristId), c.id);
    assert.equal(c.id, `${c.artistId}__${c.theoristId}`);
    assert.ok(c.text.trim() && c.question.trim(), c.id);
    pairs.add(c.pairKey);
  }
  assert.equal(pairs.size, constellations.length);
  assert.equal(pairs.size, EXPECTED);
  assert.equal(new Set(constellations.map(c => c.artistId)).size, 20);
  assert.equal(new Set(constellations.map(c => c.theoristId)).size, 20);
});

test("100 000 Ziehungen: alle erreichbar, keine unmittelbare Wiederholung (Original und Übertragung)", () => {
  for (const sim of [ts.random.simulateDraws, simulateDraws]) {
    const counts = sim(constellations, 100_000);
    const v = [...counts.values()];
    assert.equal(v.filter(x => x > 0).length, constellations.length);
    // grobe Gleichverteilung: Erwartung 100 000 / Anzahl, weit innerhalb von ±25 %
    const e = 100_000 / constellations.length;
    assert.ok(Math.min(...v) > 0.75 * e && Math.max(...v) < 1.25 * e, `min ${Math.min(...v)} max ${Math.max(...v)} (Erwartung ${e.toFixed(0)})`);
  }
});

test("secureRandomIndex bleibt im Bereich", () => {
  for (let i = 0; i < 10000; i += 1) {
    const x = secureRandomIndex(98);
    assert.ok(Number.isInteger(x) && x >= 0 && x < 98);
  }
});

test("Geometrie: jeder Platz landet auf der Achse", () => {
  for (let i = 0; i < 20; i += 1) {
    assert.equal(geo.indexAtAxis(geo.targetRotation(i)), i);
    assert.equal(geo.indexAtAxis(geo.targetRotation(i) + 360 * 7), i);
    assert.equal(geo.indexAtAxis(geo.targetRotation(i) - 360 * 3), i);
  }
});

test("Spin: zufällige Gesten landen immer exakt auf dem gezogenen kuratierten Paar", () => {
  const curated = new Set(constellations.map(c => c.pairKey));
  let previous, artistRot = 0, theoristRot = 0, matched = 0, total = 0;
  for (let i = 0; i < 20000; i += 1) {
    const record = drawConstellation(constellations, previous);
    assert.notEqual(record.id, previous);
    const tg = geo.targetsFor(record, artists, theorists);
    const v = (Math.random() < 0.5 ? -1 : 1) * (220 + Math.random() * 2380);   // Bereich der App
    const plan = spin.planSpin({
      artistFrom: artistRot, theoristFrom: theoristRot,
      artistTarget: tg.artistTarget, theoristTarget: tg.theoristTarget,
      grabbed: i % 3 ? "artist" : "theorist", velocity: v,
    });
    // gegenläufig, plausible Dauer, Ende ohne Geschwindigkeit
    assert.notEqual(plan.artist.dir, plan.theorist.dir);
    for (const p of [plan.artist, plan.theorist]) {
      assert.ok(p.T >= 2.2 - 1e-9 && p.T <= 6.8 + 1e-9, `Dauer ${p.T}`);
      assert.ok(Math.abs(spin.velocityAt(p, p.T)) < 1e-6);
      if (p.velocityMatched) matched += 1;
      total += 1;
    }
    artistRot = spin.positionAt(plan.artist, plan.artist.T);
    theoristRot = spin.positionAt(plan.theorist, plan.theorist.T);
    const landedA = artists[geo.indexAtAxis(artistRot)], landedT = theorists[geo.indexAtAxis(theoristRot)];
    assert.equal(landedA.id, record.artistId);
    assert.equal(landedT.id, record.theoristId);
    assert.ok(curated.has(`${landedA.id}__${landedT.id}`));
    // exakt, nicht nur gerundet
    assert.ok(Math.abs(geo.mod(artistRot - tg.artistTarget + 180, 360) - 180) < 1e-6);
    assert.ok(Math.abs(geo.mod(theoristRot - tg.theoristTarget + 180, 360) - 180) < 1e-6);
    previous = record.id;          // nächster Spin beginnt aus der erreichten Stellung
  }
  assert.ok(matched / total > 0.99, `Geschwindigkeit übernommen in ${(100 * matched / total).toFixed(2)} %`);
});

test("Spin: Dauer wächst mit der Stärke der Geste", () => {
  const avg = v => {
    let s = 0;
    for (let i = 0; i < 400; i += 1) {
      const p = spin.planSpin({ artistFrom: Math.random() * 360, theoristFrom: Math.random() * 360, artistTarget: geo.targetRotation(i % 20), theoristTarget: geo.targetRotation((i * 7) % 20), velocity: v, rand: () => 0.5 });
      s += p.duration;
    }
    return s / 400;
  };
  assert.ok(avg(2400) > avg(300) + 1, `${avg(300).toFixed(2)} → ${avg(2400).toFixed(2)}`);
});

test("Jede einzelne Konstellation ist durch das Rad erreichbar: beide Ringe landen exakt auf ihrem Paar", () => {
  for (const r of constellations) {
    const tg = geo.targetsFor(r, artists, theorists);
    for (const velocity of [300, 1200, -2400]) {
      const p = spin.planSpin({ artistFrom: Math.random() * 720, theoristFrom: Math.random() * 720, artistTarget: tg.artistTarget, theoristTarget: tg.theoristTarget, grabbed: velocity > 0 ? "artist" : "theorist", velocity });
      assert.equal(artists[geo.indexAtAxis(spin.positionAt(p.artist, p.artist.T))].id, r.artistId, r.id);
      assert.equal(theorists[geo.indexAtAxis(spin.positionAt(p.theorist, p.theorist.T))].id, r.theoristId, r.id);
    }
  }
});

test("Spin: reduzierte Bewegung landet ebenso exakt, kurz", () => {
  for (let i = 0; i < 2000; i += 1) {
    const r = constellations[i % constellations.length], tg = geo.targetsFor(r, artists, theorists);
    const p = spin.planSpin({ artistFrom: Math.random() * 720, theoristFrom: Math.random() * 720, artistTarget: tg.artistTarget, theoristTarget: tg.theoristTarget, velocity: 700, reducedMotion: true });
    assert.equal(p.duration, 0.9);
    assert.equal(geo.indexAtAxis(spin.positionAt(p.artist, 0.9)), tg.artistIndex);
    assert.equal(geo.indexAtAxis(spin.positionAt(p.theorist, 0.9)), tg.theoristIndex);
  }
});

test("40 unterschiedliche Zeichen", () => {
  assert.equal(SYMBOL_COUNT, 40);
  const set = new Set(Array.from({ length: 40 }, (_, i) => symbolMarkup(i, 1)));
  assert.equal(set.size, 40);
});

test("Laufzeit bildet keine Kombinationen: wheel.js zieht nur aus den kuratierten Datensätzen", () => {
  const src = readFileSync(new URL("portfolio/nebeneinander-nacheinander/js/wheel.js", root), "utf8");
  assert.match(src, /drawConstellation\(constellations, previousId\)/);
  assert.doesNotMatch(src, /artists\.(flatMap|map)\([^)]*theorists/);
});

// ---------- Paket 2: Feldansicht ----------
const feld = await import(new URL("tools/build-feld.ts", root).href);
const FELD_PAGE = readFileSync(new URL("portfolio/nebeneinander-nacheinander/feld/index.html", root), "utf8");
const feldSection = () => FELD_PAGE.slice(FELD_PAGE.indexOf("<!-- FELD:START -->") + 19, FELD_PAGE.indexOf("<!-- FELD:END -->")).trim();

test("Feldansicht ist aktuell: der erzeugte Teil entspricht genau den Daten (keine Zweitpflege)", () => {
  assert.equal(feldSection(), feld.buildFeld().trim(), "Feldansicht veraltet: tools/sync-doppelspalt-data.ts ausführen");
});

test("Feldansicht: jede Konstellation genau einmal in der Matrix und einmal in der Liste, als echter Link", () => {
  const html = feldSection();
  const matrix = html.slice(0, html.indexOf('<div class="feld-liste">'));
  const liste = html.slice(html.indexOf('<div class="feld-liste">'));
  for (const c of constellations) {
    const href = `href="../?pair=${c.id}"`;
    assert.equal(matrix.split(href).length - 1, 1, `Matrix: ${c.id}`);
    assert.equal(liste.split(href).length - 1, 1, `Liste: ${c.id}`);
  }
  const titles = [...matrix.matchAll(/<a href="\.\.\/\?pair=([^"]+)" title="([^"]*)"/g)];
  assert.equal(titles.length, constellations.length);
  const q = new Map(constellations.map(c => [c.id, c.question.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")]));
  for (const [, id, title] of titles) assert.equal(title, q.get(id), `Titel = offene Frage: ${id}`);
  const free = artists.length * theorists.length - constellations.length;
  assert.equal((matrix.match(/class="feld-leer/g) || []).length, free);
  assert.equal((matrix.match(/<tr><th scope="row">/g) || []).length, artists.length);
  assert.equal((matrix.match(/<th scope="col">/g) || []).length, theorists.length);
  // kleines Bild über der Liste: 400 Zellen, nicht anklickbar, aria-hidden
  const mini = liste.match(/<svg class="feld-mini"[^>]*>[\s\S]*?<\/svg>/)[0];
  assert.match(mini, /aria-hidden="true"/);
  assert.ok(!mini.includes("<a"), "Bild nicht anklickbar");
  assert.equal((mini.match(/class="feld-mini-voll" d="([^"]*)"/)[1].match(/M/g) || []).length, constellations.length);
  assert.equal((mini.match(/class="feld-mini-leer" d="([^"]*)"/)[1].match(/M/g) || []).length, free);
  // Sprungmarken auf alle zwanzig Abschnitte
  const jumps = [...liste.matchAll(/<nav class="feld-sprung"[\s\S]*?<\/nav>/g)][0][0];
  for (const a of artists) {
    assert.ok(jumps.includes(`href="#feld-${a.id}"`), `Sprungmarke ${a.id}`);
    assert.ok(liste.includes(`id="feld-${a.id}"`), `Abschnitt ${a.id}`);
  }
});

test("Feldansicht: die Zahlen im Einleitungstext stimmen mit dem Bestand überein", () => {
  const intro = FELD_PAGE.match(/<p class="feld-intro"[^>]*>([\s\S]*?)<\/p>/)[1];
  const n = constellations.length, total = artists.length * theorists.length;
  assert.equal(total, 400);
  assert.ok(intro.includes(`${n} sind geschrieben`), `Einleitung nennt nicht ${n}`);
  assert.ok(intro.includes(`die ${total - n} Stellen`), `Einleitung nennt nicht ${total - n} freie Stellen`);
});

test("Lückenbewertung vorbereitet: gaps.csv wird gelesen, geprüft und als Klasse gesetzt", () => {
  const free = [];
  for (const a of artists) for (const t of theorists) if (!constellations.some(c => c.pairKey === `${a.id}__${t.id}`)) free.push([a.id, t.id]);
  const [f1, f2] = free;
  const gaps = feld.parseGaps(`﻿kuenstler_id;theoretiker_id;bewertung\r\n${f1[0]};${f1[1]};mittel\r\n${f2[0]};${f2[1]};schwach\r\n`);
  assert.equal(gaps.size, 2);
  const html = feld.buildFeld(gaps);
  assert.ok(html.includes('class="feld-leer feld-gap--mittel" data-gap="mittel"'));
  assert.ok(html.includes('class="feld-leer feld-gap--schwach" data-gap="schwach"'));
  const used = constellations[0];
  assert.throws(() => feld.parseGaps(`kuenstler_id;theoretiker_id;bewertung\n${used.artistId};${used.theoristId};mittel`), /kein freies Feld/);
  assert.throws(() => feld.parseGaps(`kuenstler_id;theoretiker_id;bewertung\n${f1[0]};${f1[1]};stark`), /Bewertung/);
  assert.throws(() => feld.parseGaps(`kuenstler_id;theoretiker_id;bewertung\nniemand;${f1[1]};mittel`), /unbekannte ID/);
});

// ---------- Paket 4: Werkbericht (Quelle bleibt, zurzeit nicht veröffentlicht) und Sitemap ----------

test("Werkbericht und Herkunftshinweis sind zurzeit nicht auf der Website: keine Seite, kein Verweis, nicht in der Sitemap", () => {
  const rad = readFileSync(new URL("portfolio/nebeneinander-nacheinander/index.html", root), "utf8");
  assert.ok(!rad.includes("werkbericht/"), "Radseite verweist auf den Werkbericht");
  assert.ok(!rad.includes("KI-gestützt"), "Herkunftshinweis steht noch auf der Radseite");
  assert.ok(!readFileSync(new URL("sitemap.xml", root), "utf8").includes("werkbericht"), "Werkbericht in der Sitemap");
  assert.throws(() => readFileSync(new URL("portfolio/nebeneinander-nacheinander/werkbericht/index.html", root)), "Werkbericht-Seite liegt noch im Webverzeichnis");
});
const wb = await import(new URL("tools/build-werkbericht.ts", root).href);
const WB_MD = readFileSync(new URL("src/doppelspalt/werkbericht.md", root), "utf8");

test("Werkbericht: zitierte Fragen stehen wörtlich im Bestand, genannte Paare sind gültig (REGELN §2)", () => {
  const questions = new Set(constellations.map(c => c.question));
  const quoted = [...WB_MD.matchAll(/«([^»]+\?)»/g)].map(m => m[1]);
  assert.ok(quoted.length >= 4);
  for (const q of quoted) assert.ok(questions.has(q), `nicht wörtlich im Bestand: «${q}»`);
  const byName = n => [...artists, ...theorists].find(p => p.name === n);
  const named = [...WB_MD.matchAll(/\*\*([^*×\n]+?) × ([^*\n]+?)\.?\*\*/g)].map(m => [m[1].trim(), m[2].trim().replace(/\.$/, "")]);
  assert.ok(named.length >= 7);
  for (const [a, t] of named) assert.ok(byName(a) && byName(t), `unbekannte Person: ${a} × ${t}`);
});

test("sitemap.xml enthält jede Seite (ohne Weiterleitung) genau einmal", () => {
  const xml = readFileSync(new URL("sitemap.xml", root), "utf8");
  assert.ok(!xml.includes("github.io"), "alte Adresse (github.io) in der Sitemap");
  const locs = [...xml.matchAll(/<loc>https:\/\/ornament\.cloud\/([^<]*)<\/loc>/g)].map(m => m[1]);
  const pages = [];
  const walk = dir => { for (const e of readdirSync(new URL(dir, root), { withFileTypes: true })) {
    if (e.name.startsWith(".") || ["node_modules", "vendor", "src", "tools", "tests", "assets"].includes(e.name)) continue;
    if (e.isDirectory()) walk(`${dir}${e.name}/`);
    else if (e.name === "index.html") pages.push(dir);
  } };
  walk("");
  // ohne Weiterleitung und ohne die App-Seiten (noindex, sie haben die Website-Seite als canonical)
  // Seit 16. November 2026 liegt der Neubau in b/, ausgeliefert an der Wurzel (b/angebot/ → /angebot/, .htaccess); seither fällt eine ältere
  // Fassung aus der Sitemap, wenn ihr canonical auf eine andere Adresse zeigt (README, SEO)
  const adresse = p => p.startsWith("b/") ? p.slice(2) : p;
  // ornament.lab · Works ist indexierbar, steht aber bewusst nicht in der Sitemap (tests/lab-works.test.mjs, Register: direktlink)
  const expected = pages.filter(p => p !== "portfolio/rad-von-zeit-und-raum/" && !p.startsWith("b/lab/works/")).filter(p => {
    const html = readFileSync(new URL(p + "index.html", root), "utf8");
    if (html.includes('<meta name="robots" content="noindex">')) return false;
    const canonical = html.match(/<link rel="canonical" href="https:\/\/ornament\.cloud\/([^"]*)"/)?.[1];
    return canonical === undefined || canonical === adresse(p);
  }).map(adresse);
  // alte Wurzel- und Apps-Seite haben dasselbe canonical wie der Neubau: Adresse nur einmal
  expected.splice(0, expected.length, ...[...new Set(expected)].sort());
  assert.deepEqual([...locs].sort(), expected);
  assert.equal(new Set(locs).size, locs.length);
});

test("Literatur: genau die fünf freigegebenen DOIs als https://doi.org-Links, sonst keine Adressen", () => {
  const lit = WB_MD.slice(WB_MD.indexOf("## 12."));
  const links = [...lit.matchAll(/\]\((https?:[^)]+)\)/g)].map(m => m[1]).sort();
  assert.deepEqual(links, [
    "https://doi.org/10.1017/CBO9780511808418",
    "https://doi.org/10.1177/00027649921955326",
    "https://doi.org/10.1177/1049732316665344",
    "https://doi.org/10.2307/3178066",
    "https://doi.org/10.2307/3207893",
  ]);
  for (const name of ["Lessing", "Bergson", "Borgdorff", "Drucker", "Eco", "Luhmann", "Shannon", "Barad"]) {
    const line = lit.split("\n").find(l => l.startsWith(`- ${name},`));
    assert.ok(line && !/https?:/.test(line), `kein Link bei ${name}`);
  }
});

// ---------- Installierbare Web-App ----------
const app = await import(new URL("tools/build-app.ts", root).href);

test("App: Dateiliste und Version des Service Workers sind aktuell (tools/build-app.ts)", () => {
  const sw = readFileSync(new URL("portfolio/nebeneinander-nacheinander/sw.js", root), "utf8");
  const block = sw.slice(sw.indexOf("// <!-- APP:START -->") + 21, sw.indexOf("// <!-- APP:END -->")).trim();
  assert.equal(block, app.buildBlock().trim(), "sw.js veraltet: node --experimental-strip-types tools/build-app.ts");
  for (const need of ["./", "feld/", "app/", "app/feld/", "js/wheel.js", "js/data/constellations.js", "rad.css", "app.webmanifest"])
    assert.ok(block.includes(`"${need}`), `nicht offline verfügbar: ${need}`);
});

test("App: Manifest vollständig, Symbole vorhanden und in der angegebenen Grösse", () => {
  const dir = new URL("portfolio/nebeneinander-nacheinander/", root);
  const m = JSON.parse(readFileSync(new URL("app.webmanifest", dir), "utf8"));
  assert.equal(m.name, "ORNA");
  assert.equal(m.short_name, "ORNA");
  assert.equal(m.start_url, "app/");
  assert.equal(m.scope, "app/");
  assert.equal(m.id, "./", "Kennung bleibt, sonst wird eine installierte App zur fremden App");
  assert.equal(m.display, "standalone");
  assert.ok(m.icons.some(i => i.purpose === "maskable"));
  for (const i of m.icons) {
    const png = readFileSync(new URL(i.src, dir));
    assert.equal(png.subarray(1, 4).toString(), "PNG", i.src);
    const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
    assert.equal(`${w}x${h}`, i.sizes, i.src);
  }
  const touch = readFileSync(new URL("app/apple-touch-icon.png", dir));
  assert.equal(touch.readUInt32BE(16), 180);
  for (const page of ["index.html", "feld/index.html", "app/index.html", "app/feld/index.html"]) {
    const html = readFileSync(new URL(page, dir), "utf8");
    assert.match(html, /<link rel="manifest" href="(\.\.\/)*app\.webmanifest">/, page);
    assert.match(html, /apple-touch-icon/, page);
    assert.match(html, /js\/pwa\.js\?v=\d+/, page);
  }
});

test("App: eigene Adresse app/, Links der Website führen nie hinein", () => {
  const dir = new URL("portfolio/nebeneinander-nacheinander/", root);
  const scope = new URL(JSON.parse(readFileSync(new URL("app.webmanifest", dir), "utf8")).scope, dir).pathname;
  // App-Seiten sind aktuell (aus Rad und Feld erzeugt)
  for (const [w, a] of [["./", "app/"], ["feld/", "app/feld/"]])
    assert.equal(readFileSync(new URL(a + "index.html", dir), "utf8"), app.buildAppPage(w, a), `${a} veraltet: node --experimental-strip-types tools/build-app.ts`);
  // alle Seiten durchgehen: Links der Website bleiben ausserhalb, Rad und Feld der App verweisen aufeinander
  const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e =>
    e.name.startsWith(".") || e.name === "node_modules" ? [] : e.isDirectory() ? walk(new URL(e.name + "/", d)) : e.name.endsWith(".html") ? [new URL(e.name, d)] : []);
  let inApp = 0;
  for (const f of walk(root)) {
    const html = readFileSync(f, "utf8"), isApp = f.pathname.startsWith(scope);
    for (const [, href] of html.matchAll(/<a [^>]*href="([^"#][^"]*)"/g)) {
      if (/^[a-z]+:/i.test(href)) continue;
      const target = new URL(href, f).pathname;
      if (!isApp) assert.ok(!target.startsWith(scope), `${f.pathname.slice(root.pathname.length)}: ${href} öffnet die App`);
      else if (target.startsWith(new URL("feld/", dir).pathname) || target === dir.pathname) assert.fail(`${f.pathname}: ${href} verlässt die App`);
      else if (target.startsWith(scope)) inApp += 1;
    }
  }
  assert.ok(inApp > 300, "Rad und Feld der App verweisen aufeinander");
});
