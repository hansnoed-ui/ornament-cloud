// Prozesse (17. Dezember 2026): Erzeugt prozesse/daten.js aus vier Quellen.
//   Bewegungen  src/world/personen.json (162 Personen, Bereich b, Platz p) und die Bildpfade aus world/index.html (const BILDER)
//   Zettel      alpha/theorie/theorie.js (var DATEN, Feld Z: id, kurz/lt, satz)
//   Inhalt      src/prozesse/inhalt.json (sieben Schwellen, Prüffragen, sieben Prozesse mit Kurz- und Langtext)
// Die Seite prozesse/index.html liest nur daten.js. Wer Personen, Bilder oder Zettel ändert, baut hier neu:
//   node tools/build-prozesse.mjs
// Englisch (24.12.2026, Christian: «englisch, ja»): prozesse/en/daten.js aus src/prozesse/inhalt.en.json, Bereichs- und Zettelnamen aus
//   alpha/theorie/en/daten.js, Bildtitel aus world/bilder/bereich-N/en.js, Sätze zu den Personen aus src/world/en/personen.json.
// Christian, 17.12.2026: «Neuer Bereich auf ornament.cloud», Rad «Zufall». Status direktlink (noindex), weil die Prüfraster nicht öffentlich sind.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const W = new URL("../", import.meta.url);
const lies = (p) => readFileSync(new URL(p, W), "utf8");

export function daten(sprache = "de") {
  const personen = JSON.parse(lies("src/world/personen.json"));
  const world = lies("world/index.html");
  const i = world.indexOf("const BILDER = ") + "const BILDER = ".length;
  const bilder = JSON.parse(world.slice(i, world.indexOf("};", i) + 1));
  const theorie = lies("alpha/theorie/theorie.js");
  const j = theorie.indexOf("var DATEN = ") + "var DATEN = ".length;
  const roh = theorie.slice(j);
  // JSON-Objekt am Anfang herauslösen (Klammern zählen, Zeichenketten beachten)
  let tiefe = 0, inStr = false, esc = false, ende = 0;
  for (let k = 0; k < roh.length; k++) {
    const c = roh[k];
    if (inStr) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true; else if (c === "{") tiefe++; else if (c === "}") { tiefe--; if (tiefe === 0) { ende = k + 1; break; } }
  }
  const D = JSON.parse(roh.slice(0, ende));
  const inhalt = JSON.parse(lies(sprache === "en" ? "src/prozesse/inhalt.en.json" : "src/prozesse/inhalt.json"));

  const bewegungen = personen.map((p) => {
    const b = bilder[p.n];
    if (!b) throw new Error(`Kein Bild für ${p.n} in world/index.html`);
    return { nr: `${p.b}.${String(p.p).padStart(2, "0")}`, b: p.b, n: p.n, v: b.titel, s: p.s, pfad: "../world/" + b.pfad };
  });
  let zettel = D.Z.map((z) => ({ id: z.id, b: Number(z.b), t: z.kurz || z.lt, s: z.satz }));
  let bereiche = D.B.map((b) => b.name);
  if (sprache === "en") {
    const fenster = {}; vm.runInNewContext(lies("alpha/theorie/en/daten.js"), { window: fenster });
    const E = fenster.THEORIE_EN, ep = JSON.parse(lies("src/world/en/personen.json")), titel = {};
    for (let n = 1; n <= 9; n++) {
      const LX = { en: true, enFertig() {} };
      vm.runInNewContext(lies(`world/bilder/bereich-${n}/en.js`), { window: { LX }, LX });
      for (const [k, v] of Object.entries(LX.EN.S)) titel[`${n}#${k}`] = v[0];
    }
    zettel = zettel.map((z) => { const e = E.Z[z.id]; if (!e) throw new Error(`Zettel ${z.id} fehlt auf Englisch`); return { ...z, t: e.kurz || e.lt, s: e.satz }; });
    bereiche = D.B.map((b, i) => E.B[String(i + 1)].name);
    bewegungen.forEach((b) => {
      const kurz = b.pfad.split("#")[1], t = titel[`${b.b}#${kurz}`], e = ep[b.n];
      if (!t || !e) throw new Error(`Bewegung ${b.nr} ${b.n} fehlt auf Englisch`);
      b.v = t; b.s = e.s; b.pfad = "../" + b.pfad.replace("#", "&l=en#");
    });
  }
  const namen = new Set(bewegungen.map((b) => b.n)), ids = new Set(zettel.map((z) => z.id));
  for (const pr of inhalt.prozesse) {
    if (!namen.has(pr.bewegung)) throw new Error(`Prozess ${pr.nr}: Bewegung ${pr.bewegung} fehlt`);
    if (!ids.has(pr.zettel)) throw new Error(`Prozess ${pr.nr}: Zettel ${pr.zettel} fehlt`);
  }
  return { stand: inhalt.stand, texte: inhalt.texte, bereiche, bewegungen, zettel, schwellen: inhalt.schwellen,
    fragen: inhalt.fragen, verteilung: inhalt.verteilung, prozesse: inhalt.prozesse,
    gaeste: inhalt.gaeste || [], wachstum: inhalt.wachstum || [] };
}

export function build() {
  for (const sprache of ["de", "en"]) {
    const d = daten(sprache), ordner = sprache === "en" ? "prozesse/en/" : "prozesse/";
    const text = "// Erzeugt von tools/build-prozesse.mjs – nicht von Hand ändern.\nwindow.PROZESSE = " + JSON.stringify(d) + ";\n";
    mkdirSync(new URL(ordner, W), { recursive: true });
    writeFileSync(new URL(ordner + "daten.js", W), text);
    const marke = createHash("sha1").update(text).digest("hex").slice(0, 8);
    const seite = new URL(ordner + "index.html", W);
    try {
      const html = readFileSync(seite, "utf8").replace(/daten\.js\?v=[0-9a-f]{8}/, `daten.js?v=${marke}`);
      writeFileSync(seite, html);
    } catch (e) { if (e.code !== "ENOENT") throw e; }
    console.log(`${ordner}daten.js: ${d.bewegungen.length} Bewegungen, ${d.zettel.length} Zettel, ${d.prozesse.length} Prozesse (v=${marke})`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) build();
