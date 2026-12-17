// Prozesse (17. Dezember 2026): Erzeugt prozesse/daten.js aus vier Quellen.
//   Bewegungen  src/world/personen.json (162 Personen, Bereich b, Platz p) und die Bildpfade aus world/index.html (const BILDER)
//   Zettel      alpha/theorie/theorie.js (var DATEN, Feld Z: id, kurz/lt, satz)
//   Inhalt      src/prozesse/inhalt.json (sieben Schwellen, Prüffragen, sieben Prozesse mit Kurz- und Langtext)
// Die Seite prozesse/index.html liest nur daten.js. Wer Personen, Bilder oder Zettel ändert, baut hier neu:
//   node tools/build-prozesse.mjs
// Christian, 17.12.2026: «Neuer Bereich auf ornament.cloud», Rad «Zufall». Status direktlink (noindex), weil die Prüfraster nicht öffentlich sind.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const W = new URL("../", import.meta.url);
const lies = (p) => readFileSync(new URL(p, W), "utf8");

export function daten() {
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
  const inhalt = JSON.parse(lies("src/prozesse/inhalt.json"));

  const bewegungen = personen.map((p) => {
    const b = bilder[p.n];
    if (!b) throw new Error(`Kein Bild für ${p.n} in world/index.html`);
    return { nr: `${p.b}.${String(p.p).padStart(2, "0")}`, b: p.b, n: p.n, v: b.titel, s: p.s, pfad: "../world/" + b.pfad };
  });
  const zettel = D.Z.map((z) => ({ id: z.id, b: Number(z.b), t: z.kurz || z.lt, s: z.satz }));
  const bereiche = D.B.map((b) => b.name);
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
  const d = daten();
  const text = "// Erzeugt von tools/build-prozesse.mjs – nicht von Hand ändern.\nwindow.PROZESSE = " + JSON.stringify(d) + ";\n";
  writeFileSync(new URL("prozesse/daten.js", W), text);
  const marke = createHash("sha1").update(text).digest("hex").slice(0, 8);
  const seite = new URL("prozesse/index.html", W);
  const html = readFileSync(seite, "utf8").replace(/daten\.js\?v=[0-9a-f]{8}/, `daten.js?v=${marke}`);
  writeFileSync(seite, html);
  console.log(`prozesse/daten.js: ${d.bewegungen.length} Bewegungen, ${d.zettel.length} Zettel, ${d.prozesse.length} Prozesse (v=${marke})`);
}

if (import.meta.url === `file://${process.argv[1]}`) build();
