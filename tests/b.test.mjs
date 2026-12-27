// Der Neubau unter b/ (tools/build-b.mjs, Stand 20. Oktober 2026): jede Seite mit Titel, Beschreibung, Canonical oder noindex, Vorschaukarte und
// Angaben für Suchmaschinen; die Zettel wörtlich wie die Quelle; nichts von aussen; Werkstatt nicht verlinkt; Sitemap vollständig; jev-Tabelle gültig.
//   node --test tests/b.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { ladeZettel, ladeOrma } from "../tools/b-daten.mjs";
import { pruefsumme } from "../tools/build-b-jev.mjs";
import { APPS, RASTER, ANGEBOTE } from "../src/b/inhalt.mjs";

const root = new URL("../", import.meta.url);
const lies = (p) => readFileSync(new URL(p, root), "utf8");
const werkeDaten = JSON.parse(lies("src/art/werke.json"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const walk = (d, vor = "") => readdirSync(new URL(d, root), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(d + e.name + "/", vor + e.name + "/") : e.name === "index.html" ? [vor] : []);
const seiten = walk("b/").filter((p) => !/\/(oeffnen|feld)\/$/.test(p) && !p.startsWith("en/") && !p.startsWith("zh/") && p !== "redaktion/" && p !== "werke/erfassen/" && !p.startsWith("lab/"));   // ohne die Bühnen der Apps (noindex, eigener Test), ohne die englischen Seiten (eigener Test), ohne die Redaktion (eigener Test in tests/social-media.test.mjs), ohne die Werkerfassung (Test in tests/werke-verkauf.test.mjs) und ohne die Lab-Werkschau b/lab/works/ (eigenständig, tools/build-lab-works.mjs, Test in tests/lab-works.test.mjs)
const seitenEn = walk("b/en/").filter((p) => !/\/(oeffnen|feld)\/$/.test(p));
const meta = (html, name) => html.match(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`))?.[1];
const pngMass = (buf) => [buf.readUInt32BE(16), buf.readUInt32BE(20)];

const reelsDa = seiten.includes("reels/") ? 1 : 0;   // nur deutsch (tests/reels.test.mjs)
test("b/: alle Seiten (seit 13. November 2026 mit «Hören», «Atelier», «Sehen» und der Leistung «Fotografie»), jede mit Titel, Beschreibung, Canonical oder noindex, Open Graph, X-Karte und JSON-LD", () => {
  assert.equal(seiten.length, 1 + 1 + 49 + 1 + APPS.length + 1 + RASTER.length + 1 + ANGEBOTE.length + 4 + 3 + 1 + reelsDa);   // + Theorie (8. Dezember 2026), + Reels (27. Dezember 2026, sobald es eines gibt)
  for (const p of seiten) {
    const html = lies(`b/${p}index.html`);
    assert.match(html, /<html lang="de" data-theme="light">/, p);
    const titel = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(titel && titel.length >= 10 && titel.length <= 110, `${p}: Titel «${titel}»`);
    const b = meta(html, "description");
    assert.ok(b && b.length >= 40 && b.length <= 200, `${p}: Beschreibung 40–200 Zeichen (${b?.length})`);
    const noindex = /<meta name="robots" content="noindex/.test(html);
    if (noindex) assert.ok(!/<link rel="canonical"/.test(html), `${p}: noindex ohne Canonical`);
    else assert.equal(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1], `https://ornament.cloud/${p}`, `${p}: Canonical`);
    assert.equal(meta(html, "og:url"), `https://ornament.cloud/${p}`, `${p}: og:url`);
    for (const k of ["og:title", "og:description", "og:image", "og:image:alt", "twitter:card", "twitter:title", "twitter:image"]) assert.ok(meta(html, k), `${p}: ${k}`);
    assert.equal(meta(html, "twitter:image"), meta(html, "og:image"), `${p}: X-Bild gleich OG-Bild`);
    for (const ld of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) assert.doesNotThrow(() => JSON.parse(ld[1]), `${p}: JSON-LD lesbar`);
    assert.match(html, /<link rel="stylesheet" href="\/b\/b\.css\?v=\d+">/, `${p}: b.css mit Versionsmarke`);
    assert.match(html, /<script type="module" src="\/b\/b\.js\?v=\d+"><\/script>/, `${p}: b.js mit Versionsmarke`);
    assert.match(html, /<nav class="hauptnav"/, `${p}: Hauptnavigation`);
    assert.match(html, /href="\/impressum\/"/, `${p}: Link zum Impressum`);
  }
});

test("b/: Vorschaukarten liegen da, 1200 × 630, unter 300 KB", () => {
  for (const p of seiten) {
    const html = lies(`b/${p}index.html`);
    const bild = meta(html, "og:image").replace("https://ornament.cloud/", "");
    assert.ok(existsSync(new URL(bild, root)), `${p}: ${bild} gibt es`);
    if (bild.endsWith(".png") && bild.startsWith("b/kacheln/")) {
      const buf = readFileSync(new URL(bild, root));
      assert.deepEqual(pngMass(buf), [1200, 630], `${p}: ${bild} ist 1200 × 630`);
      assert.ok(buf.length < 300 * 1024, `${p}: ${bild} unter 300 KB (${Math.round(buf.length / 1024)} KB)`);
    }
    for (const k of html.matchAll(/href="(\/b\/kacheln\/[^"]+)" download/g)) assert.ok(existsSync(new URL(k[1].slice(1), root)), `${p}: ${k[1]} gibt es`);
  }
});

test("b/en/: Vorschaukarten auf Englisch unter b/en/kacheln/, 1200 × 630; die Download-Karten der Zettel ebenso", () => {
  for (const p of seitenEn) {
    const html = lies(`b/en/${p}index.html`);
    const bild = meta(html, "og:image").replace("https://ornament.cloud/", "");
    if (bild.endsWith(".png")) {
      assert.ok(bild.startsWith("b/en/kacheln/"), `${p}: die englische Karte (${bild})`);
      assert.ok(existsSync(new URL(bild, root)), `${p}: ${bild} gibt es`);
      assert.deepEqual(pngMass(readFileSync(new URL(bild, root))), [1200, 630], `${p}: ${bild} ist 1200 × 630`);
    }
    const karten = [...html.matchAll(/href="(\/b\/[^"]+)" download/g)].map((k) => k[1]);
    for (const k of karten) { assert.ok(k.startsWith("/b/en/kacheln/"), `${p}: Download-Karte auf Englisch (${k})`); assert.ok(existsSync(new URL(k.slice(1), root)), `${p}: ${k} gibt es`); }
    if (/^zettel\/\d/.test(p)) assert.equal(karten.length, 1, `${p}: eine Karte zum Herunterladen`);
  }
});

test("b/: nichts von aussen – keine Skripte, Stile, Bilder oder Schriften von fremden Adressen", () => {
  for (const p of seiten) {
    // Ausnahme seit 13. November 2026: ein Schaubild darf als Link auf eine fremde Seite führen (Referenz principesse.ch, in neuem Fenster). Das ist ein
    // Weg hinaus, den der Besucher wählt; geladen wird von dort weiterhin nichts (das Bild liegt unter b/bilder/schau/).
    const html = lies(`b/${p}index.html`).replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "").replace(/<a class="(schau-stueck|ref-link)" href="https:\/\/[^"]+" target="_blank" rel="noopener">/g, '<a class="$1">')
      // ebenso seit 8. Dezember 2026 der Weg zu Christians Instagram im Kontakt (Christian: «Bei kontakt füge ich dann auch noch Telefon und insta dazu»)
      .replace(/<a href="https:\/\/www\.instagram\.com\/[a-z0-9._]+\/" target="_blank" rel="noopener">/g, "<a>");
    for (const m of html.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/g)) assert.ok(/^https:\/\/ornament\.cloud\//.test(m[1]), `${p}: ${m[1]}`);
    assert.doesNotMatch(html, /fonts\.googleapis|cdn\.|unpkg|jsdelivr/, `${p}: keine CDNs`);
  }
  const js = lies("b/b.js");
  assert.doesNotMatch(js.replace(/^\s*\/\/.*$/gm, ""), /\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|typesafe/i, "b.js ruft nichts auf");
  assert.equal(lies("b/b.css"), lies("src/b/b.css"), "b.css ist die Kopie der Quelle");
  assert.equal(js, lies("src/b/b.js"), "b.js ist die Kopie der Quelle");
});

test("b/zettel: alle 49, Titel, Leitsatz und Text wörtlich wie src/data/zu-seiner-zeit.json, die vier Verweise dazu, Link zum Zettelkasten", () => {
  const zettel = ladeZettel();
  for (const z of zettel) {
    const p = `zettel/${z.slug}/`;
    assert.ok(seiten.includes(p), `${p} gibt es`);
    const html = lies(`b/${p}index.html`);
    assert.ok(html.includes(`<h1 class="titel">${esc(z.title)}</h1>`), `${p}: Titel`);
    assert.ok(html.includes(`<p class="leitsatz">${esc(z.bottom_line)}</p>`), `${p}: Leitsatz`);
    assert.ok(html.includes(`<p>${esc(z.text)}</p>`), `${p}: Text wörtlich`);
    for (const r of z.references) { assert.ok(html.includes(esc(r.citation)), `${p}: Verweis ${r.citation}`); assert.ok(html.includes(esc(r.resonance)), `${p}: Resonanz zu ${r.citation}`); }
    assert.ok(html.includes(`href="/zu-seiner-zeit/strophe/${z.slug}/"`), `${p}: Link zum Zettelkasten`);
    assert.ok(existsSync(new URL(`zu-seiner-zeit/strophe/${z.slug}/index.html`, root)), `${p}: der Zettel im Zettelkasten gibt es`);
    assert.match(html, /<section class="faeden"/, `${p}: Fäden`);
  }
  const uebersicht = lies("b/zettel/index.html");
  for (const z of zettel) assert.ok(uebersicht.includes(`<span class="kurz">${esc(z.bottom_line)}</span>`), `Übersicht: Leitsatz ${z.number}`);
});

test("b/: die Startseite ohne Dialog und ohne Feld (seit 8. Dezember 2026 fünf Abschnitte); der Zettelkasten steht unter «Theorie», Zettelkasten und Hypertext im Atelier unter «Denken»", () => {
  const html = lies("b/index.html");
  assert.ok(!html.includes('name="mit"') && !html.includes('class="dialog'), "kein Dialog mehr auf der Startseite");
  assert.ok(!html.includes('id="zettel-daten"') && !html.includes('data-n="1"'), "kein Feld auf der Startseite");
  for (const [datei, B, alpha] of [["b/theorie/index.html", "/", "/alpha/theorie/"], ["b/en/theorie/index.html", "/en/", "/alpha/theorie/en/"]]) {
    const t = lies(datei);
    assert.ok(t.includes(`class="schau-stueck" href="${alpha}"`) && t.includes(`href="${B}zettel/"`), `${datei}: Theorie der Kunst und Zettelkasten`);
    // seit 10. Dezember 2026 (Christian: «Dort: zuerst Zettelkasten, dann Theorie der Kunst, dann ornament.world», eine Stunde später: ornament.world
    // «Als erster eintrag beim menupunkt Theorie»), seit 18. Dezember 2026 wieder Zettelkasten zuerst
    const schau = t.match(/<div class="schau">[\s\S]*?<\/div>\n<\/div><\/section>/)?.[0] || "";
    assert.deepEqual([...schau.matchAll(/<a class="schau-stueck" href="([^"]+)"/g)].map((m) => m[1]), [`${B}zettel/`, alpha, `/world/${B === "/" ? "" : "en/"}`, "/muster/"], `${datei}: Zettelkasten, Theorie der Kunst, ornament.world, zuunterst die Musterseite (18. Dezember 2026, Christian: «Ich möchte hier die Reihenfolge: Zettelkasten, Theorie der Kunst, ornament.world, Muster»)`);
    assert.ok(!t.includes('href="/alpha/kunst/"') && !t.includes('id="material-titel"'), `${datei}: ohne Hypertext und ohne Zwischentitel (Christian, 8. Dezember 2026)`);
    assert.ok(!/eigene[nr]? Theorie|meine Theorie|my theory|own theory/i.test(t), `${datei}: nie «eigene Theorie» (Christian, 8. Dezember 2026)`);
  }
  const atelier = lies("b/atelier/index.html");
  assert.ok(atelier.indexOf('id="denken"') > 0 && atelier.indexOf('id="denken"') < atelier.indexOf('class="liste-linien am-ende"'), "im Atelier zuoberst «Denken»");
  for (const B of ["b/", "b/en/"]) assert.ok(!lies(`${B}index.html`).match(/<nav class="hauptnav"[\s\S]*?<\/nav>/)[0].includes("zettel/"), `${B}: «Zettel» nicht mehr im Menü`);
});

test("b/: Apps, Raster und Angebote verlinken ihre Ziele, und die Ziele gibt es", () => {
  for (const a of APPS) {
    const html = lies(`b/apps/${a.slug}/index.html`);
    for (const ziel of [a.url, a.app, a.feld].filter(Boolean).map((z) => z.replace(/\?.*$/, ""))) { assert.ok(existsSync(new URL(ziel + "index.html", root)), `${a.slug}: Ziel ${ziel} gibt es`); }
    if (a.app) assert.ok(html.includes(`href="/${a.app}${a.app.includes("?") ? "&amp;" : "?"}sprache=de"`), `${a.slug}: Link zur App-Seite, mit der Sprache`);   // Anwendung und Feld öffnen seit 20. Oktober 2026 auf der Bühne unter /b/ (eigener Test)
    assert.ok(existsSync(new URL(a.bild, root)), `${a.slug}: Bild ${a.bild}`);
    for (const b of [].concat(a.beispiele || [])) for (const d of [b.datei, b.webm, b.bild, b.vorher, b.nachher].filter(Boolean)) assert.ok(existsSync(new URL(d, root)), `${a.slug}: Beispiel ${d}`);
    for (const b of [].concat(a.beispiele || [])) if (b.art === "video" && b.datei.startsWith("assets/beispiele/")) {
      assert.ok(statSync(new URL(b.datei, root)).size < 6 * 1024 * 1024, `${a.slug}: ${b.datei} unter 6 MB`);
      assert.ok(new RegExp(`<source src="/${b.datei.replace(/\./g, "\\.")}\\?v=[0-9a-f]{10}" type="video/mp4">`).test(html), `${a.slug}: MP4 mit Versionsmarke`);
    }
  }
  for (const r of RASTER) {
    const html = lies(`b/raster/${r.slug}/index.html`);
    for (const ziel of [r.seite, r.pdf, r.prompt, r.raster].filter(Boolean)) { assert.ok(html.includes(`href="/${ziel}"`), `${r.slug}: Link ${ziel}`); assert.ok(existsSync(new URL(ziel.endsWith("/") ? ziel + "index.html" : ziel, root)), `${r.slug}: ${ziel} gibt es`); }
  }
  for (const a of ANGEBOTE) {
    const html = lies(`b/angebot/${a.slug}/index.html`);
    assert.match(html, /<form class="brief"/, `${a.slug}: Briefing`);
    assert.equal((html.match(/<fieldset>/g) || []).length, 3, `${a.slug}: drei Fragen`);
  }
});

test("b/werkstatt: noindex, nicht in der Sitemap, von keiner Seite verlinkt; alles andere in der Sitemap", () => {
  const w = lies("b/werkstatt/index.html");
  assert.match(w, /<meta name="robots" content="noindex">/);
  const sitemap = lies("sitemap.xml");
  assert.match(sitemap, /<!-- B:START[\s\S]*<!-- B:END -->/, "Block B in der Sitemap");
  assert.ok(!/ornament\.cloud\/(b\/)?werkstatt\//.test(sitemap), "Werkstatt nicht in der Sitemap");
  for (const p of seiten) {
    const html = lies(`b/${p}index.html`);
    // die Prüfraster sind seit 13. November 2026 nicht öffentlich: noindex, nicht in der Sitemap, von keiner anderen Seite verlinkt
    if (p.startsWith("raster/")) { assert.match(html, /<meta name="robots" content="noindex">/, `${p}: gesperrt`); assert.ok(!sitemap.includes(`<loc>https://ornament.cloud/${p}</loc>`), `${p}: nicht in der Sitemap`); continue; }
    assert.ok(!/href="\/b\/(en\/)?raster\//.test(html), `${p}: kein Link zu den Prüfrastern`);
    if (p !== "werkstatt/") { assert.ok(!/href="(\/b)?\/werkstatt\//.test(html), `${p}: kein Link zur Werkstatt`); assert.ok(sitemap.includes(`<loc>https://ornament.cloud/${p}</loc>`), `${p}: in der Sitemap`); }
  }
  for (const html of ["index.html", "apps/index.html", "zu-seiner-zeit/index.html"].map(lies)) assert.ok(!/href="(\/b)?\/werkstatt\//.test(html));
});

test("b/: die jev-Tabelle passt zu Zetteln, Angeboten, Apps, Rastern und ORMA (sonst tools/build-b-jev.mjs)", () => {
  const j = JSON.parse(lies("src/b/jev.json"));
  assert.equal(j.pruefsumme, pruefsumme(ladeZettel(), ladeOrma()));
  assert.equal(Object.keys(j.zettel).length, 49);
  for (const [n, a] of Object.entries(j.zettel)) {
    assert.deepEqual(Object.keys(a).sort(), ["angebot", "app", "orma", "raster"], `Zettel ${n}`);
    assert.deepEqual(Object.keys(a.angebot).sort(), ANGEBOTE.filter((x) => !x.ohneJev).map((x) => x.slug).sort(), `Zettel ${n}: Angebote (ohne die mit ohneJev, seit 13. November 2026)`);
    assert.deepEqual(Object.keys(a.app).sort(), APPS.map((x) => x.slug).sort(), `Zettel ${n}: Apps`);
  }
  assert.match(lies("b/zettel/1-die-bruecke/index.html"), new RegExp(`jev \\(${j.modell.replace(/\./g, "\\.")}, api\\.typesafe\\.ai\\)`), "die Seite nennt, woher die Fäden kommen");
});

test("b/werkstatt: die PDFs der Produkte liegen da", () => {
  for (const f of ["zu-seiner-zeit-buch-innen.pdf", "zu-seiner-zeit-buch-cover.pdf", "zu-seiner-zeit-karten.pdf", "das-feld-a2.pdf", "notizbuch-umschlaege.pdf"]) {
    const p = new URL(`b/werkstatt/pod/${f}`, root);
    assert.ok(existsSync(p), `${f} gibt es (tools/build-b-pod.mjs)`);
    assert.ok(statSync(p).size > 10 * 1024, `${f} ist nicht leer`);
    assert.ok(lies("b/werkstatt/index.html").includes(`href="/b/werkstatt/pod/${f}"`), `${f} verlinkt`);
  }
});

test("b/apps: die Bilder der sieben Apps sind gezeichnete Tafeln (tools/b-app-bilder.mjs), hell und dunkel, 1200 × 1200, klein; Kachel und App-Seite wählen mit <picture>, Teilen nimmt die Vorschaukarte", async () => {
  const { TAFELN, svg } = await import(new URL("tools/b-app-bilder.mjs", root).href);
  assert.deepEqual(Object.keys(TAFELN).filter((k) => !TAFELN[k].gattung).sort(), APPS.map((a) => a.slug).sort(), "je App eine Tafel");
  for (const a of APPS) {
    assert.equal(a.bild, `b/bilder/apps/${a.slug}.svg`); assert.equal(a.bildDunkel, `b/bilder/apps/${a.slug}-dunkel.svg`);
    for (const [datei, dunkel] of [[a.bild, false], [a.bildDunkel, true]]) {
      const s = lies(datei);
      assert.equal(s, svg(a.slug, dunkel), `${datei} ist der aktuelle Stand des Werkzeugs (sonst: node tools/b-app-bilder.mjs)`);
      assert.match(s, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 1200 1200" width="1200" height="1200">/);
      assert.ok(s.includes(`<rect width="1200" height="1200" fill="${dunkel ? "#121b30" : "#e9e2f7"}"/>`), `${datei}: ${dunkel ? "Tinte auf Nachtblau (seit 8. Dezember 2026, vorher Schwarz)" : "Tinte auf Flieder (seit 8. Dezember 2026, vorher Weiss)"}`);
      assert.ok(s.length < 60 * 1024, `${datei} unter 60 KB`);
      assert.ok(!/<script|<image|href=/.test(s), `${datei}: nur Zeichnung`);
    }
    assert.ok(a.bildAlt.startsWith(`${a.name}, gezeichnet:`), `${a.slug}: Alt-Text beschreibt die Zeichnung`);
    const bild = `<picture><source srcset="/${a.bildDunkel}" media="not all"><img src="/${a.bild}" alt="${a.bildAlt}" width="1200" height="1200"`;
    // die Kachel lebt (30. Oktober 2026): Bild-Apps mit einem Ausschnitt aus dem Beispielfilm, die übrigen mit ihrer Tafel in Bewegung
    const uebersicht = lies("b/apps/index.html");
    if (["the-fictory", "phorma-i", "phorma-ii", "phorma-iii"].includes(a.slug)) {
      assert.match(uebersicht, new RegExp(`<video class="kachel-film" muted loop playsinline preload="none" poster="/b/bilder/apps/filme/${a.slug}\\.jpg\\?v=\\w+" width="480" height="480" aria-label="[^"]+"><source src="/b/bilder/apps/filme/${a.slug}\\.mp4\\?v=\\w+" type="video/mp4"></video>`), `${a.slug}: Filmkachel auf b/apps/`);
      assert.ok(statSync(new URL(`b/bilder/apps/filme/${a.slug}.mp4`, root)).size < 1.2 * 1024 * 1024, `${a.slug}: Filmausschnitt unter 1,2 MB`);
    } else assert.ok(uebersicht.includes(`<span class="bild quadrat kachel-lebt" data-tafel="${a.slug}">${bild} loading="lazy"></picture></span>`), `${a.slug}: lebende Kachel auf b/apps/`);
    const seite = lies(`b/apps/${a.slug}/index.html`);
    assert.ok(seite.includes(`<figure class="stueck-bild quadrat">${bild}></picture></figure>`), `${a.slug}: Tafel auf der App-Seite`);
    assert.ok(seite.includes(`<meta property="og:image" content="https://ornament.cloud/b/kacheln/apps-${a.slug}.png">`), `${a.slug}: Teilen mit der Vorschaukarte 1200 × 630`);
  }
  // nur OMNA COLOR trägt Farbe
  for (const a of APPS) assert.equal(/hsl\(/.test(lies(a.bild)), a.slug === "omna-color", `${a.slug}: Farbe nur bei OMNA COLOR`);
});

test("b/apps: die Tafeln leben unter «Was dabei herauskommt» (src/b/tafeln.mjs, b/tafeln-leben.js): Zustand, Schritt und Bild je App, ein Satz dazu; das Modul liegt kopiert in b/", async () => {
  const { TAFELN, farben } = await import(new URL("src/b/tafeln.mjs", root).href);
  assert.equal(lies("b/tafeln.mjs"), lies("src/b/tafeln.mjs"), "b/tafeln.mjs ist die Kopie (sonst: node tools/build-b.mjs)");
  assert.equal(lies("b/tafeln-leben.js"), lies("src/b/tafeln-leben.js").replace('from "./tafeln.mjs"', `from "./tafeln.mjs?v=${lies("b/index.html").match(/b\.js\?v=(\d+)/)[1]}"`), "b/tafeln-leben.js ist die Kopie mit Versionsmarke");
  for (const a of APPS) {
    const t = TAFELN[a.slug], z = t.neu(), ruhe = t.svg(z, farben(false));
    for (let i = 0; i < 120; i++) t.schritt(z, 1 / 30);         // vier Sekunden (PHORMA II hält drei Sekunden und beginnt dann von vorn)
    const bewegt = t.svg(z, farben(false));
    assert.ok(bewegt.length > 100 && bewegt !== ruhe, `${a.slug}: nach vier Sekunden ein anderes Bild`);
    assert.ok(!/NaN|undefined/.test(bewegt), `${a.slug}: keine NaN`);
    assert.match(a.bewegung, /^So arbeitet /, `${a.slug}: ein Satz zur Bewegung`);
    const seite = lies(`b/apps/${a.slug}/index.html`);
    assert.ok(seite.includes(`<figure class="tafel-lebt" data-tafel="${a.slug}"><picture>`), `${a.slug}: lebende Tafel unter «Was dabei herauskommt»`);
    assert.ok(seite.includes(`<figcaption>${a.bewegung}</figcaption>`));
    assert.match(seite, /<script type="module" src="\/b\/tafeln-leben\.js\?v=\d+"><\/script>/);
    assert.ok(seite.indexOf('id="beispiele-titel"') < seite.indexOf('class="tafel-lebt"'), `${a.slug}: die Tafel steht im Abschnitt «Was dabei herauskommt»`);
  }
  assert.match(lies("b/apps/index.html"), /<script type="module" src="\/b\/tafeln-leben\.js\?v=\d+"><\/script>/, "die Übersicht lässt ihre Kacheln leben");
});

test("b/raster: wie die Apps – gezeichnete Tafel (lebend), die vier Felder daneben, Prompt kopieren auf der Seite, drei Schritte; die Übersicht mit Kacheln", async () => {
  const { TAFELN, svg, farben } = await import(new URL("src/b/tafeln.mjs", root).href);
  for (const r of RASTER) {
    assert.equal(TAFELN[r.slug]?.gattung, "raster", `${r.slug}: Tafel`);
    assert.equal(r.bild, `b/bilder/raster/${r.slug}.svg`); assert.equal(r.bildDunkel, `b/bilder/raster/${r.slug}-dunkel.svg`);
    for (const [datei, dunkel] of [[r.bild, false], [r.bildDunkel, true]]) assert.equal(lies(datei), svg(r.slug, dunkel), `${datei} ist der aktuelle Stand (sonst: node tools/b-app-bilder.mjs)`);
    const t = TAFELN[r.slug], z = t.neu(), ruhe = t.svg(z, farben(false));
    for (let i = 0; i < 120; i++) t.schritt(z, 1 / 30);
    assert.ok(t.svg(z, farben(false)) !== ruhe && !/NaN/.test(t.svg(z, farben(false))), `${r.slug}: bewegt sich, ohne NaN`);
    const seite = lies(`b/raster/${r.slug}/index.html`);
    assert.ok(seite.includes(`<figure class="tafel-lebt" data-tafel="${r.slug}"><picture>`), `${r.slug}: lebende Tafel`);
    assert.ok(seite.includes(`<figcaption>${r.bewegung}</figcaption>`));
    assert.ok(seite.includes('<button class="knopf voll prompt-kopieren" type="button" data-ziel="prompt-text">Prompt kopieren</button>'), `${r.slug}: Prompt kopieren`);
    const prompt = seite.match(/<script type="text\/plain" id="prompt-text">([\s\S]*?)<\/script>/)[1];
    assert.equal(prompt, lies(r.prompt).replace(/<\/script/gi, "<\\/script"), `${r.slug}: der ganze Anwendungsprompt steht in der Seite`);
    assert.ok(seite.includes(`<a class="knopf" href="/${r.prompt}">Prompt lesen</a>`));
    assert.match(seite, /<h2 id="ablauf-titel">So wendest du es an<\/h2>\s*<ol>\s*<li>[\s\S]*?<\/li>\s*<li>[\s\S]*?<\/li>\s*<li>[\s\S]*?<\/li>\s*<\/ol>/, `${r.slug}: drei Schritte`);
    assert.ok(seite.includes(r.ergebnis.replace(/&/g, "&amp;")), `${r.slug}: Satz zum Ergebnis`);
    assert.match(seite, /<script type="module" src="\/b\/tafeln-leben\.js\?v=\d+"><\/script>/);
    assert.ok(lies("b/raster/index.html").includes(`<a class="stueck" href="/raster/${r.slug}/"><span class="bild quadrat"><picture>`), `${r.slug}: Kachel in der Übersicht`);
  }
  assert.ok(lies("b/b.js").includes(".prompt-kopieren"), "b.js kopiert den Prompt");
});

test("b/apps: die Bühne – jede Web-Anwendung unter /b/apps/<app>/oeffnen/ in der Leiste des Neubaus, die Anwendung mit ?b=1 ohne alte Navigation; noindex, nicht in der Sitemap", () => {
  const sitemap = lies("sitemap.xml");
  for (const a of APPS) {
    const seite = lies(`b/apps/${a.slug}/index.html`);
    assert.ok(seite.includes(`<a class="knopf voll" href="/apps/${a.slug}/oeffnen/">${a.name} öffnen</a>`), `${a.slug}: «öffnen» führt auf die Bühne`);
    assert.ok(!seite.includes("data-fenster"), `${a.slug}: kein Fenster mehr`);
    const b = lies(`b/apps/${a.slug}/oeffnen/index.html`);
    assert.ok(b.includes('<body class="buehne-seite">') && b.includes('<meta name="robots" content="noindex">') && b.includes(`<link rel="canonical" href="https://ornament.cloud/apps/${a.slug}/">`), `${a.slug}: Bühne`);
    // seit 20. Oktober 2026 (abends) mit der Sprache der Seite (?sprache=de|en), damit die App in derselben Sprache steht wie der Neubau (OMNA COLOR auf /b/en/ war deutsch)
    assert.ok(b.includes(`<iframe class="app-rahmen" src="/${a.url}?b=1&amp;sprache=de" title="${a.name}"`), `${a.slug}: die Anwendung im Rahmen mit ?b=1 und der Sprache`);
    assert.ok(b.includes(`<a class="tab" href="/${a.url}?sprache=de" target="_blank"`) && b.includes(`<a class="zurueck" href="/apps/${a.slug}/"`), `${a.slug}: eigener Tab und zurück`);
    assert.ok(lies(`b/en/apps/${a.slug}/oeffnen/index.html`).includes(`<iframe class="app-rahmen" src="/${a.url}?b=1&amp;sprache=en"`), `${a.slug}: auf Englisch mit sprache=en`);
    assert.ok(!sitemap.includes(`/apps/${a.slug}/oeffnen/`), `${a.slug}: Bühne nicht in der Sitemap`);
    if (a.slug !== "orma") assert.ok(lies(a.url + "index.html").includes('setAttribute("data-buehne","")'), `${a.url}: blendet mit ?b=1 die alte Navigation aus`);   // ORMA hat keine alte Navigation
    if (a.feld) { assert.ok(seite.includes(`href="/apps/${a.slug}/feld/"`)); assert.ok(lies(`b/apps/${a.slug}/feld/index.html`).includes(`src="/${a.feld}?b=1&amp;sprache=de"`), `${a.slug}: das Feld auf der Bühne`); assert.ok(lies(a.feld + "index.html").includes("data-buehne")); }
  }
  assert.ok(lies("b/b.js").includes(".app-rahmen") && !lies("b/b.js").includes("data-fenster"), "b.js: Bühne statt Fenster");
});

test("b/: das Signet lebt auf Start und Über (Tafel «signet», zeichnet sich aus dem Keim); die Titel der Apps spielen mit «ornament» (data-wort, b.js)", async () => {
  const { TAFELN, svg, farben } = await import(new URL("src/b/tafeln.mjs", root).href);
  const t = TAFELN.signet;
  assert.equal(t.gattung, "signet");
  for (const [datei, dunkel] of [["b/bilder/signet/signet.svg", false], ["b/bilder/signet/signet-dunkel.svg", true]]) assert.equal(lies(datei), svg("signet", dunkel), `${datei} aktuell`);
  const k = t.keim(); assert.ok(!t.svg(k, farben(false)).includes("<circle"), "aus dem Keim: noch kein Punkt, die Schlaufe zeichnet sich");
  for (let i = 0; i < 120; i++) t.schritt(k, 1 / 30);
  assert.ok(t.svg(k, farben(false)).includes("<circle") && t.svg(k, farben(false)).includes('stroke-dashoffset="0"'), "nach vier Sekunden gezeichnet, mit Punkt");
  for (const p of ["b/ueber/index.html"]) {   // seit 8. Dezember 2026 (Entwurf A) steht auf der Startseite ein Werk statt der Signet-Tafel; das Signet bleibt im Kopf
    assert.ok(lies(p).includes('class="tafel-lebt signet-tafel') && lies(p).includes('data-tafel="signet"><picture><source srcset="/b/bilder/signet/signet-dunkel.svg"'), `${p}: Signet-Tafel`);
    assert.match(lies(p), /<script type="module" src="\/b\/tafeln-leben\.js\?v=\d+"><\/script>/);
  }
  for (const a of APPS) assert.ok(lies(`b/apps/${a.slug}/index.html`).includes(`<h1 class="titel" data-wort="${a.name}">`), `${a.slug}: data-wort`);
  const js = lies("b/b.js");
  assert.ok(js.includes('const QUELLE = "ornament"') && js.includes("/OR[NM]A|OMNA/i"), "nur die Namen aus der ornament-Familie");
});

test("Startseite: wer auf ornament.cloud landet, kommt in den Neubau; die bisherige Startseite bleibt unter /?bisher", () => {
  const start = lies("index.html");
  assert.ok(start.includes('location.replace("/b/"+location.search+location.hash)'), "Skript leitet nach /b/ und nimmt die Abfrage mit");
  assert.ok(/if\(!\/\[\?&\]bisher/.test(start), "?bisher hält die bisherige Startseite");
  assert.ok(start.includes('<noscript><meta http-equiv="refresh" content="0; url=/b/"></noscript>'), "ohne Skript der meta refresh");
  assert.ok(start.indexOf("location.replace") < start.indexOf("<link"), "die Umleitung steht vor allem, was lädt");
  assert.ok(lies("b/index.html").includes('<a href="/?bisher">Zur bisherigen Website</a>'), "der Neubau verlinkt die bisherige Startseite mit ?bisher, nicht in die Schleife");
  const h = lies(".htaccess");
  // seit 16. November 2026 liefert Apache den Neubau direkt unter / aus (keine Weiterleitung mehr; tests/wurzel.test.mjs spielt die Regeln nach)
  assert.ok(/RewriteCond %\{QUERY_STRING\} !\(\^\|&\)bisher[^\n]*\n\s*RewriteRule \^\$ \/b\/index\.html \[L\]/.test(h), ".htaccess bei Hostpoint liefert unter / den Neubau, ausser mit ?bisher");
  assert.ok(!/RewriteRule \^\$ \/b\/ \[R=30[12]/.test(h), "keine Weiterleitung / → /b/ mehr");
});

test("Werke: nur die Ankündigungen (Prints und Originale, Im Raum, Editionen), keine Beispiele – Muster aus werke.json bleiben draussen", () => {
  const seite = lies("b/werke/index.html"), start = lies("b/index.html");
  for (const t of ['id="prints-titel"', 'id="raum-titel"', 'id="editionen-titel"', "In Vorbereitung"]) assert.ok(seite.includes(t), t);
  for (const w of werkeDaten.werke.filter((x) => x.muster)) for (const html of [seite, start]) assert.ok(!html.includes(`/${w.slug}/`) && !html.includes(`#${w.slug}`), `${w.slug}: Muster nicht im Neubau`);
  for (const t of ["Beispiel", "Interesse melden", "stellenfeld", "reentry", 'class="werk"', 'class="stueck"']) { assert.ok(!seite.includes(t), `Werke: kein ${t}`); }
  assert.ok(!start.includes("Beispiel, Angaben folgen") && !/werke-titel[\s\S]*?class="stueck"[\s\S]*?id="spielen-denken"/.test(start), "Startseite: der Abschnitt Werke ohne Beispiele");
});

test("Zettel: das kleine Feld führt zurück zum grossen; am Telefon steht die Anleitung fürs Tippen", () => {
  const seite = lies("b/zettel/24-die-irritation/index.html"), feld = lies("b/zettel/index.html");
  assert.match(seite, /<a class="feldchen" href="\/zettel\/#feld" aria-label="Zum Zettelkasten – Zettel 24 von 49 im Feld"/, "das kleine Feld ist ein Link ins grosse");
  assert.ok(feld.includes('<section class="buehne buehne-zettel" id="feld"'), "das grosse Feld hat den Anker");
  assert.ok(lies("b/ueber/index.html").includes('<a class="feldchen" href="/zettel/" aria-label="Zum Zettelkasten"'), "im Fuss ebenso");
  for (const html of [feld]) { assert.ok(html.includes('<span class="mit-zeiger">Fahre über das Feld'), "mit Zeiger"); assert.ok(html.includes('<span class="ohne-zeiger">Tippe eine Zelle an:') && html.includes("Noch einmal tippen öffnet den Zettel."), "ohne Zeiger"); }
  const css = lies("b/b.css");
  assert.ok(css.includes("@media (hover: none) { .mit-zeiger { display: none; } .ohne-zeiger { display: inline; } }"), "b.css schaltet die Anleitung um");
});

test("b/en/: jede Seite auch auf Englisch (ohne die Werkstatt), lang=en, hreflang beidseitig, der Schalter d · e neben dem Signet, nichts Deutsches in der Oberfläche", () => {
  assert.equal(seitenEn.length, seiten.length - 1 - reelsDa, "alle Seiten ausser der Werkstatt und den Reels");
  for (const p of seitenEn) assert.ok(seiten.includes(p), `${p}: gibt es auch auf Deutsch`);
  const deutsch = ["Zum Inhalt", "Hauptnavigation", ">Fäden<", "Zettel lesen", "Noch einer", "Eintragen lassen", ">Teilen<", "Zur bisherigen Website", "Impressum und Datenschutz", "Diese Seite lädt nichts", "Weiterdenken", "Was dabei herauskommt", "Prompt kopieren", "Briefing beginnen", "Alle Zettel", "Vorher: das Ausgangsbild"];
  for (const p of seitenEn) {
    const html = lies(`b/en/${p}index.html`);
    assert.match(html, /<html lang="en" data-theme="light">/, p);
    const gesperrt = p.startsWith("raster/");   // die Prüfraster sind seit 13. November 2026 nicht öffentlich: noindex, ohne Canonical und hreflang
    if (!gesperrt) assert.ok(html.includes(`<link rel="canonical" href="https://ornament.cloud/en/${p}">`), `${p}: canonical unter /en/`);
    if (!gesperrt) assert.ok(html.includes(`<link rel="alternate" hreflang="de" href="https://ornament.cloud/${p}">`) && html.includes(`<link rel="alternate" hreflang="en" href="https://ornament.cloud/en/${p}">`), `${p}: hreflang`);
    assert.ok(html.includes(`<nav class="sprache" aria-label="Language"><a href="/${p}" lang="de" hreflang="de" title="Deutsch">d</a><a href="/en/${p}" lang="en" hreflang="en" title="English" aria-current="true">e</a>`), `${p}: Schalter`);   // seit 7. Dezember 2026 folgt auf Seiten mit chinesischer Fassung noch «中»
    for (const d of deutsch) assert.ok(!html.includes(d), `${p}: «${d}» ist nicht übersetzt`);
    // Seit 13. November 2026 («Künstler zuerst», Paket «Schaufenster»): Hören, Zettel, Apps, Raster, Angebot, Über (mit Werke und Zuletzt), Atelier.
    // Animations, Multiverse, Lab, Das 3. Rad und Gamma stehen auf der Seite «Atelier» statt im Menü; «Beta» gibt es im Menü nicht mehr.
    // Seit dem Nachmittag des 13. November 2026: Sehen vor Hören; ohne «Grids» (die Prüfraster sind nicht mehr öffentlich)
    // Seit 8. Dezember 2026 fünf Punkte: Angebot, Theorie, Werkzeuge, Werke, Über (mit Zuletzt); Hören und Atelier stehen im Fuss
    // Seit 9. Dezember 2026 ohne «Werke» (Christian: «den link zu den werken vorerst unsichtbar auf der seite»; WERKE_SICHTBAR in tools/build-b.mjs)
    // Seit 10. Dezember 2026 ohne «Zuletzt» (Christian: «Weg kann auch: zuletzt (unter: über)»): «Über» ist ein einfacher Menüpunkt, /zuletzt/ bleibt erreichbar
    assert.ok(/<nav class="hauptnav"[^>]*><a href="\/en\/angebot\/"[^>]*>Services<\/a><a href="\/en\/theorie\/"[^>]*>Theory<\/a><a href="\/en\/apps\/"[^>]*>Tools<\/a><a href="\/en\/ueber\/"[^>]*>About<\/a><\/nav>/.test(html), `${p}: die Navigation auf Englisch unter /b/en/`);
    assert.ok(/<footer class="fuss">[\s\S]*href="\/en\/hoeren\/">Listen<\/a><a href="\/en\/atelier\/">Studio<\/a>/.test(html), `${p}: Hören und Atelier im Fuss`);
    assert.ok(!/<nav class="hauptnav"[\s\S]*?(animations|multiverse|gamma|beta\/)[\s\S]*?<\/nav>/.test(html.match(/<nav class="hauptnav"[\s\S]*?<\/nav>/)[0]), `${p}: nichts aus dem Atelier im Hauptmenü`);
  }
  // die deutschen Seiten zeigen den Schalter mit d aktiv und verweisen auf /b/en/
  for (const p of seiten.filter((x) => x !== "werkstatt/" && x !== "reels/")) {
    const html = lies(`b/${p}index.html`);
    assert.ok(html.includes(`<a href="/${p}" lang="de" hreflang="de" title="Deutsch" aria-current="true">d</a><a href="/en/${p}" lang="en" hreflang="en" title="English">e</a>`), `${p}: Schalter auf Deutsch`);
    if (!p.startsWith("raster/")) assert.ok(html.includes(`<link rel="alternate" hreflang="en" href="https://ornament.cloud/en/${p}">`), `${p}: hreflang en`);
  }
  // die Zettel auf Englisch aus zu-seiner-zeit.en.json, mit denselben Adressen
  const z1 = lies("b/en/zettel/1-die-bruecke/index.html");
  assert.ok(z1.includes("<h1 class=\"titel\">The Bridge</h1>") && z1.includes("Every theory begins with a bridge.") && z1.includes('<span class="gebiet">Sociology</span>'), "Zettel 1 auf Englisch");
  assert.ok(z1.includes('href="/zu-seiner-zeit/en/strophe/1-die-bruecke/"'), "Link in den englischen Zettelkasten");
  // Beispiele der Apps auf Englisch, die Apps selbst bleiben deutsch
  const orna = lies("b/en/apps/orna/index.html");
  assert.ok(orna.includes("Agnes Martin × Niklas Luhmann") && orna.includes("How can a perception be communicated") && orna.includes("The app itself is in German."), "ORNA: Beispiel übersetzt, Hinweis zur Sprache");
  assert.ok(lies("b/en/apps/orna/oeffnen/index.html").includes('<span>Full screen</span>'), "die Bühne auf Englisch");
  // die Bühnen gibt es in beiden Sprachen, die Sitemap kennt beide
  assert.ok(existsSync(new URL("b/en/apps/orna/feld/index.html", root)));
  const sm = lies("sitemap.xml");
  assert.ok(sm.includes("<loc>https://ornament.cloud/en/</loc>") && sm.includes("<loc>https://ornament.cloud/en/zettel/1-die-bruecke/</loc>"), "Sitemap mit /en/");
});


// ---------- Schaufenster (13. November 2026, Entscheid von Christian: «Künstler zuerst»; Pakete «Schaufenster» und «Veröffentlichung») ----------
// Seit 9. Dezember 2026 ohne den Abschnitt «Werke» (Christian: «den link zu den werken vorerst unsichtbar auf der seite»): Theorie und Werkzeuge
// stehen zu zweit nebeneinander. ornament.world führte vom 9. bis 10. Dezember 2026 die Werkzeuge an; seither steht es auf «Theorie» (Christian: «Bitte die Theorie
// weg von den Werkzeugen, auf die Theorie seite. Dort: zuerst Zettelkasten, dann Theorie der Kunst, dann ornament.world»).
test("Startseite nach Entwurf A (8. Dezember 2026, Christians Wahl): Titel und ein Werk, das Angebot als drei Zeilen, Theorie und Werkzeuge nebeneinander (die Werke vorerst unverlinkt), zum Schluss der Kontakt", () => {
  for (const [datei, B, namen] of [["b/index.html", "/", ["Webdesign", "Vermittlung", "Kuration"]], ["b/en/index.html", "/en/", null], ["b/zh/index.html", "/zh/", null]]) {
    const html = lies(datei);
    const zeilen = html.match(/<ul class="a-zeilen">[\s\S]*?<\/ul>/)?.[0];
    assert.ok(zeilen, `${datei}: die drei Leistungen als Zeilen`);
    if (namen) assert.deepEqual([...zeilen.matchAll(/<h3>([^<]+)<\/h3>/g)].map((m) => m[1]), namen);
    assert.deepEqual([...zeilen.matchAll(/<li><a href="([^"]+)"/g)].map((m) => m[1]), ["webdesign", "vermittlung", "kuration"].map((x) => `${B}angebot/${x}/`), `${datei}: nur Webdesign, Vermittlung, Kuration`);
    const folge = ['class="a-held"', 'id="beauftragen"', 'id="theorie"', 'id="werkzeuge"', 'id="kontakt"'].map((t) => html.indexOf(t));
    assert.ok(folge.every((x, i) => x > 0 && (i === 0 || x > folge[i - 1])), `${datei}: Reihenfolge der Abschnitte`);
    assert.equal((html.match(/<section /g) || []).length, 4, `${datei}: genau vier Abschnitte`);
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${datei}: ein Titel`);
    for (const weg of ["zuletzt-titel", "musik-titel", "spielen-denken", "dialog-titel"]) assert.ok(!html.includes(`id="${weg}"`), `${datei}: ${weg} steht nicht mehr auf der Startseite`);
    // keine Screenshots als Karten, kein Film, keine Farbkapitel: ein Feld (Christian: «alles verschiedener Stil bei den Vorschaukarten»)
    assert.ok(!html.includes('class="schau-stueck"') && !html.includes("<video ") && !/class="[^"]*kapitel-/.test(html), `${datei}: keine Schau-Karten, kein Film, keine Farbkapitel`);
    assert.ok(!/bilder\/schau\//.test(html.slice(html.indexOf("<main"))), `${datei}: keine Screenshots`);
    assert.ok(!html.includes('id="werke"') && !html.includes('class="pp"') && !/href="[^"]*\/werke\//.test(html), `${datei}: kein Abschnitt «Werke» und kein Weg zu den Werken, solange sie unverlinkt sind`);
    assert.ok(html.includes('<div class="spalte a-daneben zwei">'), `${datei}: Theorie und Werkzeuge zu zweit nebeneinander`);
    if (B !== "/zh/") assert.ok(html.includes(`<a class="weiter" href="${B}theorie/">`), `${datei}: der Weg zur Theorie`);
    assert.ok(html.includes('<figure class="start-these"><blockquote><p>'), `${datei}: der Satz zum Ornament`);
    const werkzeuge = html.slice(html.indexOf('id="werkzeuge"'), html.indexOf('id="kontakt"'));
    assert.ok(werkzeuge.includes('<ul class="a-namen"><li><a href="/animations/"') && !werkzeuge.includes('href="/world/'), `${datei}: die Werkzeuge beginnen mit Animations, ornament.world steht nicht mehr darunter (seit 10. Dezember 2026 auf «Theorie»)`);
    for (const ziel of ["/animations/", "/alpha/deleuze/start/", "/alpha/composer/", "/beta/drittes-rad/", "/beta/lab/"]) assert.ok(werkzeuge.includes(`href="${ziel}`), `${datei}: Werkzeug ${ziel} mit Namen verlinkt`);
    assert.ok(!html.includes("different wiederkehren"), `${datei}: nicht mehr die alte Hauptthese (Christian, 8. Dezember 2026)`);
    assert.ok(!/eigene[nr]? Theorie|meine Theorie|my theory|own theory/i.test(html), `${datei}: nie «eigene Theorie»`);
    // Kontakt (8. Dezember 2026, Christian: «Denkst du "Gespräch vereinbaren" soll so prominent sein (ist ja erst ein mail)»): oben eine ruhige Zeile, die zum Schluss führt
    const held = html.slice(html.indexOf('class="a-held"'), html.indexOf('id="beauftragen"'));
    assert.ok(held.includes('<p class="a-kontakt"><a href="#kontakt">') && !held.includes("knopf voll"), `${datei}: kein gefüllter Knopf im Einstieg, «Kontakt» führt zum Schluss`);
    const kanaele = html.match(/<ul class="a-kanaele">[\s\S]*?<\/ul>/)?.[0] || "";
    assert.deepEqual([...kanaele.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]), ["mailto:info@ornament.cloud", "tel:+41796664215", "https://www.instagram.com/stricklerchristian/"], `${datei}: Mail, Telefon, Instagram («Bei kontakt füge ich dann auch noch Telefon und insta dazu»)`);
  }
  assert.ok(lies("b/index.html").includes("<h1 class=\"a-titel\" id=\"einstieg-titel\">Design, Vermittlung, Kuration."), "der Titel");
});
test("Hören: jede öffentliche Veröffentlichung (listen/<slug>/ep.json mit \"oeffentlich\": true) als Platte auf /b/hoeren/; seit 8. Dezember 2026 nicht mehr auf der Startseite (die Musik ist ein eigenes Projekt)", () => {
  for (const datei of ["b/index.html", "b/en/index.html"]) assert.ok(!lies(datei).includes('class="platte"'), `${datei}: keine Platte auf der Startseite`);
  const ep = JSON.parse(lies("listen/directer/ep.json"));
  for (const datei of ["b/hoeren/index.html", "b/en/hoeren/index.html"]) {
    const html = lies(datei), platte = html.match(/<article class="platte" id="directer">[\s\S]*?<\/article>/)?.[0];
    if (ep.oeffentlich !== true) { assert.ok(!platte, `${datei}: keine Platte, solange privat`); continue; }
    assert.ok(platte, `${datei}: die Platte`);
    assert.ok(platte.includes('href="/listen/directer/"') && platte.includes(`>${ep.titel}</`) && platte.includes(`<span>${ep.anzeigename}</span>`), `${datei}: Name, Titel, Weg zur Hörseite`);
    assert.deepEqual([...platte.matchAll(/<li><span>([^<]+)<\/span>/g)].map((m) => m[1]), ep.tracks.map((t) => t.titel), `${datei}: die Tracks`);
    assert.match(platte, /<img src="\/listen\/directer\/cover-512\.jpg\?v=[0-9a-f]{10}"/, `${datei}: Cover mit Versionsmarke`);
  }
  const ld = [...lies("b/hoeren/index.html").matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1]));
  if (ep.oeffentlich === true) assert.ok(ld.some((x) => x["@type"] === "MusicAlbum" && x.name === ep.titel && x.numTracks === ep.tracks.length), "JSON-LD MusicAlbum");
});

test("Atelier: die Einträge mit \"atelier\": true aus src/register.json, jeder in neuem Fenster; nichts, was nur per Direktlink erreichbar sein soll", () => {
  const register = JSON.parse(lies("src/register.json"));
  const html = lies("b/atelier/index.html"), liste = html.match(/<ul class="liste-linien am-ende">[\s\S]*?<\/ul>/)[0];
  const soll = ["animations", "deleuze-start", "drittes-rad", "composer", "lab", "multiverse", "theorie-khipu", "gamma"].map((id) => register.arbeiten.find((e) => e.id === id));   // Folge vom 14. November 2026, seit 22. November mit the deleuzian scheme und dem 3. Rad, seit 29. November mit dem Khipu der Theorie (Christian: «das Khipu bitte auch ins Atelier»); Zettelkasten und Hypertext stehen oben unter «Denken»
  assert.deepEqual(register.arbeiten.filter((e) => e.atelier && !["zettelkasten", "kunst-hypertext"].includes(e.id)).map((e) => e.id).sort(), soll.map((e) => e.id).sort(), "genau diese im Atelier");
  assert.deepEqual([...liste.matchAll(/<a href="\/([^"]*)" target="_blank" rel="noopener"/g)].map((m) => m[1]), soll.map((e) => e.adresse));
  for (const e of soll) assert.ok(["verlinkt", "oeffentlich"].includes(e.status) && e.kurz && e.kurzEn, `${e.id}: im Atelier nur Verlinktes, mit Text in beiden Sprachen`);
  for (const e of register.arbeiten.filter((x) => x.status === "direktlink")) for (const datei of ["b/atelier/index.html", "b/en/atelier/index.html", "b/index.html"]) assert.ok(!lies(datei).includes(`href="/${e.adresse}"`), `${datei}: ${e.id} bleibt unverlinkt`);
});

// ---------- Visuelles zuerst (13. November 2026, Christian: «Erst principessa als website referenz und gamma», «Das Dritte Rad und OMNA COLOR scheinen mir
// gelungene Bereiche zum zeigen. Grundsätzlich würd ich nicht mit der Musik beginnen, visuelles scheint mir zugänglicher») ----------
test("Schaubilder: auf «Werkzeuge» fünf Werkzeuge mit Linienzeichen (ornament.world seit 10. Dezember 2026 auf «Theorie») (bis 8. Dezember 2026 mittags Film und Standbilder, auch auf der Startseite); auf «Webdesign» Principesse und Gamma zum Anschauen; Bilder 1280 × 800 mit Versionsmarke", async () => {
  const { SCHAUBILDER } = await import("../tools/b-schaubilder.mjs");
  for (const b of SCHAUBILDER) {
    const buf = readFileSync(new URL(`b/bilder/schau/${b.name}.jpg`, root));
    assert.ok(buf[0] === 0xff && buf[1] === 0xd8 && buf.length < 250_000, `${b.name}.jpg: JPEG unter 250 KB`);
  }
  for (const [datei, B] of [["b/apps/index.html", "/"], ["b/en/apps/index.html", "/en/"]]) {
    const html = lies(datei), abschnitt = html.slice(html.indexOf("<main"), html.indexOf('class="reihe'));
    const stuecke = [...abschnitt.matchAll(/<a class="schau-stueck" href="([^"]+)"/g)].map((m) => m[1]);
    // ornament.world stand vom 9. bis 10. Dezember 2026 hier zuoberst; seither auf «Theorie» (Christian: «Bitte die Theorie weg von den Werkzeugen, auf die Theorie seite»)
    assert.deepEqual(stuecke, ["/animations/", "/alpha/deleuze/start/", "/alpha/composer/", `/beta/drittes-rad/?sprache=${B === "/" ? "de" : "en"}`, "/beta/lab/"], `${datei}: Animations, The Deleuzian Scheme, Composer, Das Dritte Rad (in der Sprache der Seite), ORNAMENT LAB`);
    // seit 8. Dezember 2026 nachmittags eine Liste aus fünf Zeilen mit kleinen Standbildern (Entwurf A): kein Film mehr unter den Werkzeugen
    assert.equal((abschnitt.match(/<video /g) || []).length, 0, `${datei}: unter den Werkzeugen nur Standbilder`);
    // der Film aus Animations (von Christian, 13. November 2026) steht weiter auf «Sehen»: stumm, als Schlaufe, erst geladen, wenn er ins Bild kommt
    const sehen = lies(datei.replace("apps/", "sehen/"));
    const film = sehen.match(/<a class="schau-film" href="\/animations\/" target="_blank" rel="noopener">[\s\S]*?<\/a>/)?.[0];
    assert.ok(film, `${datei}: der Film steht auf «Sehen»`);
    assert.match(film, /<video class="kachel-film" muted loop playsinline preload="none" poster="\/b\/bilder\/schau\/animations\.jpg\?v=[0-9a-f]{10}" width="720" height="900" aria-label="[^"]{30,}"><source src="\/b\/bilder\/schau\/animations\.mp4\?v=[0-9a-f]{10}" type="video\/mp4">/, `${datei}: Film mit Standbild, Massen und Beschreibung`);
    assert.ok(!/autoplay|controls/.test(film), `${datei}: kein Autoplay-Attribut (tafeln-leben.js spielt nur im Bild und nie bei reduzierter Bewegung)`);
    // seit 8. Dezember 2026 abends statt Bildschirmbildern je ein Linienzeichen im gleichen Feld (Christian: Vorschaukarten «reduzierter und schöner», Wahl «Zeichen»)
    assert.equal((abschnitt.match(/<span class="bild zeichen-feld"><svg class="zeichen/g) || []).length, 5, `${datei}: fünf Zeichen`);
    assert.ok(!/<img /.test(abschnitt), `${datei}: keine Bildschirmbilder unter den Werkzeugen`);
  }
  for (const datei of ["b/angebot/webdesign/index.html", "b/en/angebot/webdesign/index.html"]) {
    const html = lies(datei), schau = html.match(/<section class="referenzen schau-abschnitt"[\s\S]*?<\/section>/)?.[0];
    assert.ok(schau, `${datei}: Abschnitt zum Anschauen`);
    assert.deepEqual([...schau.matchAll(/<a class="schau-stueck" href="([^"]+)" target="_blank" rel="noopener"/g)].map((m) => m[1]), ["https://kaiserbuehne.ch/", "https://principesse.ch/", `/alpha/brillant/?lang=${datei.includes("/en/") ? "en" : "de"}`, "https://www.oberer-turm.ch/", "/gamma/", "/references/webdesign/colorpicker/", "/references/webdesign/prints/", `/beta/drittes-rad/?sprache=${datei.includes("/en/") ? "en" : "de"}`, "/multiverse/"], `${datei}: Kaiserbühne, Principesse, Brillante Ideen, Supervisionen, Gamma (seit 8.12.2026, Christian: «kaiserbühne, pricipesse, brillante ideen, supervisionen, gamma etc»), dann Spektralmenü, Prints, Das Dritte Rad, Multiverse, in neuem Fenster`);
    assert.ok(!schau.includes("<small>"), `${datei}: keine Unterzeile unter den Namen (8. Dezember 2026, Christian: «Keine Untertitel hier»)`);
  }
  assert.ok(statSync(new URL("b/bilder/schau/animations.mp4", root)).size < 2_500_000, "der Film bleibt unter 2,5 MB");
  assert.ok(!/animations\.mp4|Beispiel/.test(lies("animations/index.html")), "die Seite Animations selbst bleibt ohne Beispiele");
  // Principesse ist eine Website von Christian, kein Produkt: nur bei Webdesign (20. November 2026, Christian, nachdem sie kurz auf Produkte stand)
  for (const s of ["vermittlung", "produkte"]) assert.ok(!lies(`b/angebot/${s}/index.html`).includes("schau-abschnitt"), `${s}: kein leerer Abschnitt`);
});

// Die Ansichten standen vom 13. November bis 10. Dezember 2026 auch auf der Leistung «Kuration»; seither nicht mehr (Christian: «Ansichten bitte weg»).
test("Kuration: ohne die Ansichten aus «Supervisionen», die Website der Ausstellung bleibt; die Ansichten selbst mit Beschreibung und zwei Grössen", async () => {
  const { AUSSTELLUNG, FOTOS } = await import("../src/b/fotos.mjs");
  assert.ok(AUSSTELLUNG.length >= 6 && AUSSTELLUNG.every((f) => f.gruppe === "supervisionen" && f.alt.de.length > 30 && f.alt.en.length > 30 && !FOTOS.some((g) => g.slug === f.slug)));
  for (const f of AUSSTELLUNG) for (const g of [800, 1600]) { const b = readFileSync(new URL(`b/bilder/fotografie/${f.slug}-${g}.jpg`, root)); assert.ok(b[0] === 0xff && b[1] === 0xd8 && b.length < 900_000, `${f.slug}-${g}.jpg (${b.length})`); }
  for (const datei of ["b/angebot/kuration/index.html", "b/en/angebot/kuration/index.html", "b/zh/angebot/kuration/index.html"]) {
    const html = lies(datei);
    assert.ok(!html.includes('<figure class="foto" id="foto-turm-') && !/Ansichten aus «Supervisionen»|Views of «Supervisionen»|《Supervisionen》现场/.test(html), `${datei}: keine Ansichten der Ausstellung`);
    assert.ok(html.includes('class="schau-stueck" href="https://www.oberer-turm.ch/"'), `${datei}: die Website der Ausstellung bleibt`);
  }
  assert.ok(!lies("b/werke/index.html").includes("foto-turm-"), "nicht in der Galerie auf «Werke»");
});

// ---------- Kacheln und Ordnung (13. November 2026, Christian: «Passe auch die Kacheln an, passe alles an, was dir an einem übersichtlicheren und
// schöner designten Webauftritt stimmig erscheint») ----------
test("Die gezeichneten Kacheln sind im gelben Kapitel sichtbar (die Ordnung der Startseite prüft seit 8. Dezember 2026 der Test «Startseite: fünf Abschnitte»)", () => {
  const css = lies("b/b.css");
  assert.match(css, /\.kapitel-senf \.stueck \.bild\.kachel-lebt \{[^}]*--papier: #000000;[^}]*--tinte: #ffffff;/, "eigene Farben für die Kachel auf Senf (sonst Schwarz auf Schwarz)");
});

test("Kachelfilme der Bild-Apps: quadratisch 480, stumm, unter 1 MB, mit Standbild", () => {
  for (const n of ["the-fictory", "phorma-i", "phorma-ii", "phorma-iii"]) {
    const film = readFileSync(new URL(`b/bilder/apps/filme/${n}.mp4`, root)), bild = readFileSync(new URL(`b/bilder/apps/filme/${n}.jpg`, root));
    assert.ok(film.length < 1_000_000, `${n}.mp4 unter 1 MB (${film.length})`);
    assert.ok(film.includes(Buffer.from("avc1")) && !film.includes(Buffer.from("mp4a")), `${n}.mp4: H.264 ohne Tonspur`);
    assert.ok(bild[0] === 0xff && bild[1] === 0xd8, `${n}.jpg`);
  }
});

// ---------- Fotografie (13. November 2026, Christian: «Nimm noch etwas zum Thema Fotographie: Angebote/Werke») ----------
test("Fotografie: Galerie auf «Sehen» (seit 22. November 2026 nicht mehr auf «Werke»), Reihe auf der Startseite, fünfte Leistung mit den Bühnenbildern; jedes Bild in zwei Grössen, mit Beschreibung", async () => {
  const { FOTOS } = await import("../src/b/fotos.mjs");
  const mass = JSON.parse(lies("src/b/fotos.json"));
  assert.ok(FOTOS.length >= 7);
  for (const f of FOTOS) {
    assert.ok(existsSync(new URL(`src/b/fotos/${f.slug}.jpg`, root)), `${f.slug}: Vorlage`);
    for (const g of [800, 1600]) { const b = readFileSync(new URL(`b/bilder/fotografie/${f.slug}-${g}.jpg`, root)); assert.ok(b[0] === 0xff && b[1] === 0xd8 && b.length < 900_000, `${f.slug}-${g}.jpg (${b.length})`); }
    assert.ok(Array.isArray(mass[f.slug]) && mass[f.slug].length === 2, `${f.slug}: Masse`);
    for (const l of ["de", "en"]) assert.ok(f.titel[l] && f.alt[l].length >= 30 && !f.alt[l].includes("ß"), `${f.slug}: Titel und Beschreibung (${l})`);
  }
  for (const [datei, B] of [["b/sehen/index.html", "/"], ["b/en/sehen/index.html", "/en/"]]) {
    const html = lies(datei), teil = html.slice(html.indexOf('id="sehen-foto-titel"'), html.indexOf('id="sehen-prints-titel"'));
    assert.ok(teil.length > 100, `${datei}: Abschnitt`);
    assert.deepEqual([...teil.matchAll(/<figure class="foto" id="foto-([a-z0-9-]+)">/g)].map((m) => m[1]), FOTOS.map((f) => f.slug), `${datei}: alle Bilder in der Reihenfolge der Daten`);
    assert.match(teil, /<img src="\/b\/bilder\/fotografie\/[a-z0-9-]+-800\.jpg\?v=[0-9a-f]{10}" srcset="[^"]+ 800w, [^"]+ 1600w" sizes="[^"]+" alt="[^"]{30,}" width="\d+" height="\d+" loading="lazy">/, `${datei}: Bild mit zwei Grössen, Beschreibung und Massen`);
    assert.ok(teil.includes(`href="${B}angebot/fotografie/"`), `${datei}: Weg zur Leistung`);
  }
  for (const datei of ["b/werke/index.html", "b/en/werke/index.html"]) {
    const html = lies(datei);
    assert.ok(!html.includes('id="fotografie"') && !html.includes("foto-buehne"), `${datei}: keine Fotografien (Fotografie ist eine Leistung)`);
    assert.ok(html.indexOf('id="prints"') < html.indexOf('id="editionen"') && html.indexOf('id="editionen"') < html.indexOf('id="raum-titel"'), `${datei}: Prints, Editionen, Im Raum`);
  }
  const start = lies("b/index.html");
  assert.ok(!FOTOS.some((f) => start.includes(`#foto-${f.slug}"`)), "Startseite: keine Fotografien mehr (8. Dezember 2026, Christian: «Fotografie kann auch in den Hintergrund treten»)");
  const leistung = lies("b/angebot/fotografie/index.html");
  assert.deepEqual([...leistung.matchAll(/<figure class="foto" id="foto-([a-z0-9-]+)">/g)].map((m) => m[1]), FOTOS.filter((f) => f.gruppe === "buehne").map((f) => f.slug), "Leistung: die Bühnenbilder");
  assert.equal(ANGEBOTE.length, 5);
  assert.ok(ANGEBOTE.find((a) => a.slug === "fotografie").ohneJev, "noch nicht in der jev-Tabelle; die Tabelle bleibt gültig");
  assert.equal(JSON.parse(lies("src/b/jev.json")).pruefsumme, pruefsumme(ladeZettel("de"), ladeOrma()), "jev-Tabelle passt weiter zur Prüfsumme");
});

// ---------- Sehen im Menü, Prüfraster nicht öffentlich (13. November 2026, Christian: «dass das sehen nicht dabei ist»; «Nimm die Prüfraster mal von der
// Website. Ich möchte weiterhin zugriff haben, aber sie nicht öffentlich einsehbar haben») ----------
test("Sehen: eigene Seite, zuvorderst im Menü («Hören» am Schluss), mit Film, Fotografien, Prints und Ausstellung; nichts zum Selbermachen (seit «weg 1»: das steht unter «Apps»)", () => {
  for (const [datei, B, name] of [["b/sehen/index.html", "/", "Sehen"], ["b/en/sehen/index.html", "/en/", "Look"]]) {
    const html = lies(datei), nav = html.match(/<nav class="hauptnav"[\s\S]*?<\/nav>/)[0];
    assert.ok(nav.startsWith(`<nav class="hauptnav"`) && !nav.includes(`${B}sehen/`) && !nav.includes(`${B}hoeren/`) && name.length > 0, `${datei}: Sehen und Hören stehen seit 8. Dezember 2026 nicht mehr im Menü`);
    assert.ok(html.includes('<a class="schau-film" href="/animations/"'), `${datei}: der Film`);
    for (const id of ["sehen-foto-titel", "sehen-prints-titel", "sehen-ausstellung-titel"]) assert.ok(html.includes(`id="${id}"`), `${datei}: ${id}`);
    assert.equal((html.match(/<figure class="foto"/g) || []).length, 7 + 8 + 6, `${datei}: sieben Fotografien, acht Prints, sechs Ansichten`);
    assert.equal((html.match(/<video class="kachel-film"/g) || []).length, 1, `${datei}: nur der eine Film`);
    assert.ok(!html.includes('class="schau-stueck"') && !html.includes(`href="${B}apps/phorma`), `${datei}: keine Räder, keine App-Kacheln`);
    assert.ok(lies(datei.replace("sehen/", "apps/")).includes('class="schau-stueck" href="/beta/drittes-rad/?sprache='), "Das Dritte Rad steht bei den Werkzeugen");
  }
  assert.ok(lies("sitemap.xml").includes("<loc>https://ornament.cloud/sehen/</loc>"));
});

test("Prüfraster nicht öffentlich: erreichbar unter b/raster/, aber gesperrt, nirgends im Neubau verlinkt, nicht in der Sitemap; Masterprompts der bisherigen Website ebenso gesperrt", () => {
  const sitemap = lies("sitemap.xml");
  for (const p of ["raster/", ...RASTER.map((r) => `raster/${r.slug}/`)]) for (const B of ["b/", "b/en/"]) {
    assert.match(lies(`${B}${p}index.html`), /<meta name="robots" content="noindex">/, `${B}${p}: gesperrt`);
    assert.ok(!sitemap.includes(`/${B}${p}`), `${B}${p}: nicht in der Sitemap`);
  }
  for (const p of seiten.filter((x) => !x.startsWith("raster/"))) assert.ok(!/href="\/b\/(en\/)?raster\//.test(lies(`b/${p}index.html`)), `${p}: verlinkt die Prüfraster nicht`);
  assert.ok(!/Prüfraster|test grid|\/raster\//i.test(lies("b/index.html") + lies("b/en/index.html")), "Startseite: kein Wort mehr von den Prüfrastern");
  assert.match(lies("masterprompts/index.html"), /<meta name="robots" content="noindex">/);
  assert.ok(!sitemap.includes("/masterprompts/"), "Masterprompts nicht in der Sitemap");
});

test("Referenzen und Porträt (13. November 2026): Kuration nennt die Website von «Supervisionen», die Bühnenbilder tragen «für die Kaiserbühne», «Über» zeigt das Porträt", () => {
  for (const B of ["b/", "b/en/"]) {
    assert.ok(lies(`${B}angebot/kuration/index.html`).includes('<a class="ref-link" href="https://www.oberer-turm.ch/" target="_blank" rel="noopener">oberer-turm.ch ↗</a>'), `${B}: Supervisionen mit Website`);
    assert.equal((lies(`${B}sehen/index.html`).match(/Kaiserbühne<\/figcaption>/g) || []).length, 3, `${B}: drei Bühnenbilder mit Angabe`);
    assert.match(lies(`${B}ueber/index.html`), /<figure class="ueber-bild"><img src="\/b\/bilder\/ueber\/christian-strickler\.jpg\?v=[0-9a-f]{10}" alt="Christian Strickler [^"]{30,}" width="1080" height="720">/, `${B}: Porträt mit Beschreibung`);
  }
});

// Chinesisch (seit 7. Dezember 2026): nur Start, Über, Angebot, Sehen, Werke und Zettelkasten (ZH_SEITEN in tools/build-b.mjs), je mit
// lang="zh-Hans", Canonical unter /zh/, hreflang in alle drei Sprachen und auf der deutschen Fassung der Rückverweis.
test("b/zh/: nur die freigegebenen Bereiche, lang=zh-Hans, Canonical und hreflang beidseitig", () => {
  const seitenZh = walk("b/zh/").filter((p) => !/\/(oeffnen|feld)\/$/.test(p));
  assert.ok(seitenZh.length >= 6, "mindestens die sechs Bereiche");
  for (const p of seitenZh) {
    assert.ok(["", "ueber/", "angebot/", "sehen/", "werke/", "zettel/"].includes(p) || /^(angebot|zettel)\/[a-z0-9-]+\/$/.test(p), `${p}: gehört nicht zu den chinesischen Bereichen`);
    const html = lies(`b/zh/${p}index.html`);
    assert.match(html, /<html lang="zh-Hans"/, p);
    if (/<meta name="robots" content="noindex/.test(html)) continue;
    assert.ok(html.includes(`<link rel="canonical" href="https://ornament.cloud/zh/${p}">`), `${p}: canonical unter /zh/`);
    for (const [l, pre] of [["de", ""], ["en", "en/"], ["zh-Hans", "zh/"]]) assert.ok(html.includes(`<link rel="alternate" hreflang="${l}" href="https://ornament.cloud/${pre}${p}">`), `${p}: hreflang ${l}`);
    assert.ok(seiten.includes(p), `${p}: gibt es auch auf Deutsch`);
    assert.ok(lies(`b/${p}index.html`).includes(`<link rel="alternate" hreflang="zh-Hans" href="https://ornament.cloud/zh/${p}">`), `${p}: deutsche Fassung verweist auf /zh/`);
  }
});

// ---------- Angebot auf drei Leistungen (8. Dezember 2026, Christian: «zentral für mein Angebot: Webdesign, Vermittlung, Kuration»; Entscheid «3a») ----------
test("Angebot: die Übersicht führt Webdesign, Vermittlung und Kuration; Fotografie und Produkte stehen klein darunter, ihre Seiten bleiben", () => {
  for (const [datei, B] of [["b/angebot/index.html", "/"], ["b/en/angebot/index.html", "/en/"], ["b/zh/angebot/index.html", "/zh/"]]) {
    const html = lies(datei), liste = html.match(/<ul class="liste-linien am-ende">[\s\S]*?<\/ul>/)[0];
    assert.deepEqual([...liste.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]), ["webdesign", "vermittlung", "kuration"].map((s) => `${B}angebot/${s}/`), `${datei}: drei Leistungen in der Liste`);
    const auch = html.match(/<p class="auch klein" id="ausserdem-titel">[\s\S]*?<\/p>/)[0];
    assert.ok(auch.includes(`href="${B}angebot/fotografie/"`) && (auch.match(/<a /g) || []).length === 2, `${datei}: Fotografie und Produkte unter «Ausserdem» (Produkte führt wie bisher über die Referenz «Prints»)`);
    for (const s of ["fotografie", "produkte"]) { assert.ok(existsSync(new URL(`${datei.replace("index.html", "")}${s}/index.html`, root)), `${datei}: die Seite ${s} bleibt`); }
    assert.equal((html.match(/class="schau-stueck"/g) || []).length, 3, `${datei}: zwei Beispiele zu Webdesign (die ersten zwei Referenzen, seit 8.12.2026) und eines zur Kuration`);
  }
});

test("Hell und dunkel (8. Dezember 2026, Christian: «Flieder, live»; seit 10. Dezember 2026 «bitte die helle version der website als default»): Flieder ist Standard, der Schalter im Kopf holt Nachtblau und merkt sich die Wahl", () => {
  const css = lies("src/b/b.css");
  assert.match(css, /:root \{\n  --papier: #e9e2f7;\n  --tinte: #121b30;/, "hell: Flieder mit nachtblauer Schrift");
  assert.match(css, /:root:not\(\[data-theme="light"\]\) \{\n  --papier: #121b30;\n  --tinte: #eeeae2;/, "dunkel (mit dem Schalter): Nachtblau");
  const thema = lies("src/b/thema.js");
  assert.match(thema, /gespeichert\(\) === "dunkel" \? "dunkel" : "hell"/, "ohne gespeicherte Wahl hell, eine gespeicherte Wahl «dunkel» gilt weiter");
  assert.equal(lies("b/thema.js"), lies("src/b/thema.js"), "thema.js ist die Kopie der Quelle");
  for (const datei of ["b/index.html", "b/en/apps/index.html", "b/zh/index.html", "social-media/index.html"]) {
    const html = lies(datei);
    assert.match(html, /<html lang="[^"]+" data-theme="light">/, `${datei}: kommt hell aus dem Bau (kein dunkles Aufblitzen)`);
    assert.match(html, /<meta name="theme-color" content="#e9e2f7">/, `${datei}: Browserleiste Flieder`);
    assert.ok(!/<source srcset="[^"]*-dunkel[^"]*">/.test(html), `${datei}: dunkle Bildquellen ruhen (media="not all"), bis jemand dunkel wählt`);
    assert.ok(html.indexOf('<script src="/b/thema.js?v=') > 0 && html.indexOf('<script src="/b/thema.js?v=') < html.indexOf("</head>"), `${datei}: thema.js im Kopf, vor dem ersten Bild`);
    assert.match(html, /<button class="thema" type="button" aria-pressed="true" aria-label="[^"]+"/, `${datei}: der Schalter (gedrückt = hell)`);
  }
});
