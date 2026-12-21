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

test("ornament.world: der Titel führt zurück zum Start; der Start ist der Fächer mit einem Zufallsanfang", () => {
  // Christian 10.12.2026: «Ornament.world soll wieder mit dem Fächer beginnen, und darin mit einem Zufallsanfang, nicht immer gleich» (vorher Rapport mit Ruth Asawa)
  for (const html of [seite, lies("world/en/index.html")]) {
    assert.match(html, /<h1><a href="#faecher" id="heim"[^>]*>ornament\.cloud\/world<\/a>/);
    assert.match(html, /getElementById\('heim'\)\.addEventListener\('click'/);
    assert.match(html, /<nav aria-label="[^"]+">\s*<button type="button" data-w="faecher">/, "der Fächer steht in der Wahl zuerst");
    assert.ok(html.includes("const S = { weg: 'faecher'") && html.includes("const ersterWeg = location.hash.slice(1) || 'faecher';") && html.includes("if (!HINWEIS[w]) w = 'faecher';"), "ohne Adresse beginnt der Fächer");
    assert.match(html, /function start\(\) \{[^}]*zufallsAnfang\(\);\s*weg\('faecher'\);/, "der Titel führt zum Fächer mit Zufallsanfang");
    assert.ok(html.includes("Math.random()") && !html.includes("'Ruth Asawa'"), "zufällig, nicht immer dieselbe Person");
  }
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

// Vorschaukarte (9.12.2026, Christian: «Die Vorschaukarte wird nicht angezeigt bei Facebook»). Facebook merkt sich Seite und Bild je Adresse:
// Die erste Karte hiess og-world.png und wurde beim Wechsel auf og-world.jpg gelöscht, wer die alte Adresse im Speicher hatte, sah kein Bild.
// Darum: jede je veröffentlichte Karte bleibt liegen, und der Kopf nennt Art, Adresse, Bildtyp, Mass und Bildtext wie die übrigen Seiten.
test("ornament.world: Vorschaukarte mit allen Angaben in beiden Sprachen, frühere Kartenadressen bleiben erreichbar", () => {
  const masse = (pfad) => { // Breite und Höhe aus dem JPEG lesen (erster SOF-Abschnitt)
    const b = readFileSync(new URL(pfad, root));
    assert.deepEqual([b[0], b[1]], [0xff, 0xd8], `${pfad} ist ein JPEG`);
    assert.ok(b.readUInt16BE(14) > 0 && b.readUInt16BE(16) > 0, `${pfad}: Dichte im JFIF-Kopf darf nicht 0 sein`);
    for (let i = 2; i < b.length;) { const m = b[i + 1], l = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + l; }
    return [0, 0];
  };
  for (const [html, ordner, sprache] of [[seite, "world/", "de_CH"], [en, "world/en/", "en_GB"]]) {
    const og = (name) => (html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`)) || [])[1];
    const adresse = `https://ornament.cloud/${ordner}`;
    assert.equal(og("og:type"), "website", `${ordner}: og:type`);
    assert.equal(og("og:url"), adresse, `${ordner}: og:url ist die eigene Adresse`);
    assert.equal(og("og:locale"), sprache, `${ordner}: og:locale`);
    assert.equal(og("og:image"), `${adresse}og-world.jpg`, `${ordner}: og:image absolut und im eigenen Ordner`);
    assert.equal(og("twitter:image"), og("og:image"), `${ordner}: twitter:image wie og:image`);
    assert.equal(og("og:image:type"), "image/jpeg");
    assert.deepEqual([og("og:image:width"), og("og:image:height")], ["1200", "630"]);
    assert.ok(og("og:image:alt") && og("og:title") && og("og:description") && og("twitter:title") && og("twitter:description"), `${ordner}: Titel, Beschreibung, Bildtext`);
    assert.deepEqual(masse(`${ordner}og-world.jpg`), [1200, 630], `${ordner}og-world.jpg ist 1200 × 630`);
  }
  assert.ok(existsSync(new URL("world/og-world.png", root)), "die erste Kartenadresse (og-world.png, PR 1021) bleibt liegen");
});

// Leseseite am Handy (9.12.2026, Bildschirmfoto aus dem Browser der Facebook-App): Die klebende Leiste stand mitten im Text, weil das Blatt oben
// einen Innenabstand mit safe-area-inset-top hatte; eine klebende Zeile hält am Innenrand, und darüber lief der Text durch.
test("ornament.world: die Leiste der Leseseite klebt ganz oben, ohne Innenabstand darüber", () => {
  for (const html of [seite, en]) {
    const css = html.slice(html.indexOf("<style>"), html.indexOf("</style>")).replace(/\/\*[\s\S]*?\*\//g, "");
    assert.ok(!css.includes("safe-area-inset-top"), "oben nicht mit safe-area-inset-top rechnen");
    assert.match(css, /\.blatt\.weit\[data-p\],body\.rap \.blatt\.weit\[data-p\]\{[^}]*padding:0 /, "Leseseite ohne Innenabstand oben");
    assert.match(css, /\.blatt\.weit\[data-p\] \.leiste\{position:sticky;top:0;[^}]*margin:0 /, "Leiste klebt bei 0 und hat keinen negativen Rand oben");
  }
});

// Bühne mit Text (9.12.2026, Christian: «mich durch die Verfahren durchzuwischen und darunter (entweder fix oder ausklappbar) den längeren Text
// zu bekommen (ohne Umweg über den Namen etc)»): am Handy ein Griff in der Blätterzeile des Bildes, am Laptop der Eintrag fest neben dem Bild.
test("ornament.world: auf der Bühne führt «Eintrag lesen» zum Text der gezeigten Person, ohne die Bühne zu schliessen", () => {
  for (const [html, griff, zurueck] of [[seite, "Eintrag lesen", "Bild"], [en, "Read entry", "Image"]]) {
    const buehne = html.match(/<div class="buehne" id="buehne" hidden>[\s\S]*?<\/div><button[^>]*id="weg"/)?.[0];
    assert.ok(buehne, "die Bühne mit ihrer Zeile");
    assert.match(buehne, new RegExp(`<div class="bleiste" id="bleiste"><button type="button" id="bz"[^>]*>‹</button><span id="bn"></span><button type="button" id="bw"[^>]*>›</button><button type="button" class="griff" id="griff"><span>${griff}</span>`), "blättern und Griff in einer Zeile");
    assert.ok(html.includes(`<button class="zu zb" type="button">${zurueck}<b aria-hidden="true">↓</b></button>`), "über der Bühne führt die Leiste zurück zum Bild");
    const css = html.slice(html.indexOf("<style>"), html.indexOf("</style>")).replace(/\/\*[\s\S]*?\*\//g, "");
    // das Bild behält am Handy seine ganze Höhe: die Zeile liegt im Bild, an der Stelle der Zeile der Bilderseite
    assert.match(css, /\.buehne iframe\{position:absolute;inset:0;width:100%;height:100%;/, "das Bild füllt die Bühne");
    assert.match(css, /\.bleiste\{position:absolute;left:10px;right:22px;bottom:19px;height:44px;/, "die Zeile sitzt, wo die Bilderseite ihre hat");
    assert.match(css, /@media\(min-width:900px\)\{\s*\.bleiste\{display:none\}\s*\.buehne iframe\{width:calc\(100% - 486px\)\}/, "am Laptop steht der Eintrag neben dem Bild");
    assert.ok(html.includes(".ow-b nav{visibility:hidden}") && html.includes("classList.toggle('ow-b', innerWidth < 900)"), "die Zeile der Bilderseite ist nur am Handy ausgeblendet");
    // Name und Titel im Bild holen den Eintrag herauf, statt die Bühne zu schliessen
    assert.ok(html.includes("e.addEventListener('click', leseAufBuehne)") && !html.includes("schliesseBild(true)"), "Tipp auf den Namen: Eintrag über dem Bild");
  }
  // die Zeile der Bilderseiten, die am Handy ersetzt wird, sitzt noch dort (sonst die Masse in .bleiste nachführen)
  for (let b = 1; b <= 9; b++) {
    const bild = readFileSync(new URL(`world/bilder/bereich-${b}/index.html`, root), "utf8");
    assert.ok(bild.includes(".kopf,.fuss{position:fixed;left:0;right:0;padding:0 22px;pointer-events:none}") && bild.includes(".fuss{bottom:18px}") && bild.includes("nav button{all:unset;cursor:pointer;width:44px;height:44px;"), `bereich-${b}: Zeile der Bilderseite unverändert`);
    assert.ok(bild.includes('id="zurueck"') && bild.includes('id="weiter"') && bild.includes("LX.szenen"), `bereich-${b}: Knöpfe und Szenenliste, auf die die Bühne zugreift`);
  }
});

test("ornament.world: kein Abschnitt «In einem Satz» im Eintrag, in beiden Sprachen", () => {
  // Christian 10.12.2026: «Diese ‹in einem Satz› Sache verstehe ich nicht. Oben sinds drei. Bitte weg.» Das Feld satz bleibt in den Daten.
  const en = lies("world/en/index.html");
  assert.ok(!/>In einem Satz</i.test(seite), "deutsch: «In einem Satz» steht noch auf der Seite");
  assert.ok(!/>In one sentence</i.test(en), "englisch: «In one sentence» steht noch auf der Seite");
  assert.ok(!/e\.satz|class="satz"|\.rest \.satz/.test(seite + en), "das Feld satz wird nirgends mehr gezeigt");
});

test("ornament.world: hell ist die Voreinstellung, in der Navigation und in allen Bilderseiten (Schlüssel ow-farbe)", () => {
  // Christian 10.12.2026: «bitte wieder hell als default auf der world seite» (vom 9. bis 10.12. war dunkel die Voreinstellung, Schlüssel ow-modus)
  for (const html of [seite, lies("world/en/index.html")]) {
    assert.ok(html.includes("<script>try{if(localStorage.getItem('ow-farbe')!=='dunkel')document.documentElement.classList.add('hell')}catch(e){document.documentElement.classList.add('hell')}</script>"), "hell schon vor dem ersten Bild");
    assert.ok(html.includes("setzeThema(hellWahl !== 'dunkel', true);") && html.includes("localStorage.setItem('ow-farbe', h ? 'hell' : 'dunkel')"), "hell, ausser die Leserin hat dunkel gewählt");
    assert.ok(!/Item\('ow-(modus|thema)'/.test(html), "alte Schlüssel werden nicht mehr gelesen");
  }
  for (let b = 1; b <= 9; b++) {
    const bild = lies(`world/bilder/bereich-${b}/index.html`);
    assert.ok(bild.includes("gemerkt=localStorage.getItem('ow-farbe')") && bild.includes("LX.setze(gemerkt==='dunkel'?'dunkel':'hell')") && bild.includes("localStorage.setItem('ow-farbe',LX.thema)"), `Bereich ${b}: hell als Voreinstellung, derselbe Schlüssel wie die Navigation`);
    assert.ok(!bild.includes("'ow-modus'"), `Bereich ${b}: alter Schlüssel weg`);
  }
});

test("ornament.world: die helle Fassung hat einen weissen Grund, Navigation und Bilderseiten gleich", () => {
  // Christian 10.12.2026: «ich möchte gerne weiss als hintergrund der hellen version» (vorher Papierton #f2ede3 mit Vignette)
  for (const html of [seite, lies("world/en/index.html")]) {
    assert.ok(html.includes(":root.hell{color-scheme:light;--bg:#ffffff;") && html.includes("--bg0:rgba(255,255,255,0)}") && html.includes("GRUND: '#ffffff'"), "Navigation: weisser Grund");
    assert.ok(!/f2ede3|242,\s*237,\s*227/.test(html), "Navigation: kein Papierton mehr");
  }
  for (let b = 1; b <= 9; b++) {
    const bild = lies(`world/bilder/bereich-${b}/index.html`), basis = lies(`world/bilder/bereich-${b}/basis.js`);
    assert.ok(bild.includes("body.hell{background:#ffffff;"), `Bereich ${b}: Seite weiss`);
    assert.ok(basis.includes("hell:{g:'#ffffff',gr:[255,255,255],") && basis.includes("if(hell)return o;"), `Bereich ${b}: Bildgrund weiss, ohne Vignette und Korn`);
    assert.ok(!/f2ede3|242,\s*237,\s*227/.test(bild + basis), `Bereich ${b}: kein Papierton mehr`);
  }
});

test("ornament.world: jede Person hat eine Teilen-Seite mit eigener Vorschaukarte, deutsch und englisch", () => {
  // Christian 10.12.2026, Wahl «Eigene Adresse und Karte je Person»: world/p/<kurz>/ und world/en/p/<kurz>/, Karte world/karten/<kurz>.jpg
  const BILDER = JSON.parse(seite.match(/^const BILDER = (.*?);\s*(\/\/.*)?$/m)[1]);
  const kurz = Object.values(BILDER).map(b => b.pfad.split("#")[1]);
  assert.equal(new Set(kurz).size, kurz.length, "jede Kennung nur einmal");
  assert.equal(kurz.length, 162);
  for (const k of kurz) {
    assert.ok(existsSync(new URL(`world/karten/${k}.jpg`, root)), `Karte für ${k} fehlt (tools/world/karten.mjs)`);
    for (const [ordner, adresse] of [["world/p", "https://ornament.cloud/world/"], ["world/en/p", "https://ornament.cloud/world/en/"]]) {
      const t = lies(`${ordner}/${k}/index.html`);
      assert.ok(t.includes('<meta name="robots" content="noindex">'), `${ordner}/${k}: noindex`);
      assert.ok(t.includes(`<meta property="og:url" content="${adresse}p/${k}/">`), `${ordner}/${k}: eigene Adresse`);
      assert.ok(t.includes(`<meta property="og:image" content="https://ornament.cloud/world/karten/${k}.jpg">`), `${ordner}/${k}: eigene Karte`);
      assert.ok(t.includes(`location.replace("../../?p=${k}#faecher")`) && t.includes(`href="../../?p=${k}#faecher"`), `${ordner}/${k}: führt in die Navigation`);
    }
  }
  assert.equal(readdirSync(new URL("world/p/", root)).length, 162, "keine alten Teilen-Seiten");
  for (const html of [seite, lies("world/en/index.html")]) {
    assert.ok(html.includes("new URLSearchParams(location.search).get('p')") && html.includes("zeigeBild(geteilt.n, true)"), "Ankunft über ?p öffnet das Bild der Person");
    assert.ok(html.includes('class="teilen"') && html.includes("navigator.share") && html.includes("navigator.clipboard.writeText(url)"), "Knopf «Teilen» im Eintrag");
  }
});
