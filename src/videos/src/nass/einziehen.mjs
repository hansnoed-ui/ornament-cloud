// «Einziehen» (30. November 2026): verdünnte Farbe auf roher Leinwand, gegossen; die Platte wird geneigt, die Farbe läuft
// und zieht ein, wie sie will. Christian: «weitere Animationen, Richtung Papier und Flüssigfarbe, Web und Video».
// Bezug: Zettel 7/2 «Die erste Betrachterin» (Helen Frankenthaler goss ab 1952 verdünnte Farbe auf rohe Leinwand am Boden und
// entschied danach, was sie daraus machte). Nur das Verfahren, kein Bild von ihr nachgebaut.
//
// Gerechnet mit demselben Kern wie das Startbild der Maltherapie (maltherapie/nass.js), im unsichtbaren Browser, Bild für Bild
// bitgleich (feste Saat, feste Folge). Ohne Grafikkarte: Chromium rechnet WebGL mit SwiftShader auf dem Prozessor.
//
//   NODE_PATH=$(npm root -g) node src/videos/src/nass/einziehen.mjs [--bilder 1-900] [--b 1080 --h 1350] [--name einziehen]
//   → src/videos/out/nass/<name>/f0001.jpg …, dann <name>.mp4
import { createRequire } from "node:module";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { extname, join, normalize, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
const { chromium } = createRequire(import.meta.url)("playwright");

const WURZEL = normalize(join(dirname(fileURLToPath(import.meta.url)), "../../../.."));
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const B = +arg("b", 1080), H = +arg("h", 1350), NAME = arg("name", "einziehen"), FPS = 30, ZEIT = 32;
const ALLE = FPS * ZEIT, [VON, BIS] = (arg("bilder", `1-${ALLE}`)).split("-").map(Number);
const AUS = join(WURZEL, "src/videos/out/nass", NAME);
const LANG = Math.round(Math.max(B, H) * 0.5), SCHRITTE = 14;

// Ablauf in Sekunden: Güsse (Pigment, Weg als Punkte in 0 … 1 von oben links, Breite, Verdünnung, Wasser je Tupfen).
// Was dieses Modell gut kann: Pfützen, die sich in die Leinwand saugen, ineinanderfliessen, wo sie sich nass berühren, und
// einen dunklen nassen Hof, der beim Trocknen zurückweicht. Rinnende Läufe kann es nicht (das Wasser breitet sich als Schleier
// aus statt in schmalen Bahnen): darum nur eine leichte Neigung, die die Pfützen ein wenig in eine Richtung zieht.
const GUESSE = [
  { von: 1.5, bis: 6.0, farbe: "ultramarin", weg: [[0.30, 0.22], [0.42, 0.26], [0.50, 0.36], [0.46, 0.48]], r: 0.075, staerke: 0.85, menge: 0.03 },
  { von: 5.0, bis: 8.5, farbe: "viridian", weg: [[0.38, 0.56], [0.48, 0.60], [0.58, 0.58]], r: 0.065, staerke: 0.8, menge: 0.028 },
  { von: 10.0, bis: 13.0, farbe: "kadmiumgelb", weg: [[0.72, 0.52], [0.70, 0.64], [0.62, 0.70]], r: 0.075, staerke: 0.9, menge: 0.03 },
  { von: 14.0, bis: 15.5, farbe: "krapplack", weg: [[0.66, 0.78], [0.56, 0.80]], r: 0.055, staerke: 0.8, menge: 0.028 },
];
const NEIGUNG = [[0, [0, 0]], [3, [0.004, 0.009]], [12, [-0.006, 0.006]], [18, [0, 0]]];
// Kamera: Mitte (von oben links) und Vergrösserung; nah, wo gegossen wird, am Ende wieder das ganze Stück
const KAMERA = [[0, [0.5, 0.5, 1.0]], [2.5, [0.44, 0.36, 1.25]], [8, [0.46, 0.48, 1.45]], [12, [0.62, 0.6, 1.4]], [16, [0.6, 0.68, 1.6]],
  [24, [0.52, 0.56, 1.3]], [30, [0.5, 0.5, 1.02]], [32, [0.5, 0.5, 1.0]]];
function kamera(t) {
  for (let i = 0; i < KAMERA.length - 1; i++) {
    const [a, ka] = KAMERA[i], [b, kb] = KAMERA[i + 1];
    if (t <= b) { const f = Math.max(0, Math.min(1, (t - a) / (b - a))), s = f * f * (3 - 2 * f); return ka.map((v, k) => v + (kb[k] - v) * s); }
  }
  return KAMERA.at(-1)[1];
}
function neigung(t) {
  for (let i = 0; i < NEIGUNG.length - 1; i++) {
    const [a, na] = NEIGUNG[i], [b, nb] = NEIGUNG[i + 1];
    if (t <= b) { const f = Math.max(0, Math.min(1, (t - a) / (b - a))), s = f * f * (3 - 2 * f); return [na[0] + (nb[0] - na[0]) * s, na[1] + (nb[1] - na[1]) * s]; }
  }
  return NEIGUNG.at(-1)[1];
}
function punkt(weg, f) {                     // Lage auf dem Weg, f in 0 … 1
  const n = weg.length - 1, k = Math.min(n - 1, Math.floor(f * n)), u = f * n - k;
  return [weg[k][0] + (weg[k + 1][0] - weg[k][0]) * u, weg[k][1] + (weg[k + 1][1] - weg[k][1]) * u];
}

const ART = { ".html": "text/html", ".js": "text/javascript" };
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const c = await b.newContext({ viewport: { width: 400, height: 400 } });
await c.route("http://lokal.test/**", async (route) => {
  const datei = normalize(join(WURZEL, decodeURIComponent(new URL(route.request().url()).pathname)));
  if (!datei.startsWith(WURZEL)) return route.abort();
  try { await route.fulfill({ body: await readFile(datei), contentType: ART[extname(datei)] || "application/octet-stream" }); } catch { await route.fulfill({ status: 404, body: "" }); }
});
const s = await c.newPage();
s.on("pageerror", (e) => console.error("Seite:", e.message));
await s.goto("http://lokal.test/maltherapie/DESIGN.md").catch(() => {});
await s.setContent(`<canvas id="c" width="${B}" height="${H}"></canvas>`);
await s.evaluate(async ({ LANG, SCHRITTE }) => {
  const { Blatt, lin } = await import("http://lokal.test/maltherapie/nass.js");
  const roh = [0xe6, 0xdf, 0xd0].map((v) => lin(v / 255));   // ungrundierte Baumwolle
  window.b = new Blatt(document.getElementById("c"), { lang: LANG, saat: 11, schritte: SCHRITTE, grund: "leinwand", weiss: roh, absatz: 0.0008, fang: 0.01 });
}, { LANG, SCHRITTE });
await mkdir(AUS, { recursive: true });

const t0 = Date.now();
for (let fr = 1; fr <= BIS; fr++) {
  const t = (fr - 1) / FPS, tn = fr / FPS, n = neigung(t);
  const tupfen = [];
  for (const g of GUESSE) {                   // je Bild ein paar Tupfen entlang des Gusses (der Strahl wandert)
    if (tn < g.von || t > g.bis) continue;
    for (let k = 0; k < 3; k++) {
      const tt = t + (k / 3) / FPS; if (tt < g.von || tt > g.bis) continue;
      const [x, y] = punkt(g.weg, (tt - g.von) / (g.bis - g.von));
      const zit = Math.sin(fr * 1.7 + k * 2.3) * 0.006;
      tupfen.push([x + zit, y - zit, { farbe: g.farbe, radius: g.r * (0.8 + 0.2 * Math.sin(fr * 0.9 + k)), menge: g.menge / 3, staerke: g.staerke }]);
    }
  }
  const [kx, ky, kz] = kamera(t);
  const bild = await s.evaluate(({ n, tupfen, zeigen, blick }) => {
    b.neig = n; for (const [x, y, art] of tupfen) b.tropfen(x, y, art);
    b.schritt(); if (!zeigen) return null; b.zeichne({ blick });
    return document.getElementById("c").toDataURL("image/jpeg", 0.93);
  }, { n, tupfen, zeigen: fr >= VON, blick: [kx, 1 - ky, kz] });
  if (bild) await writeFile(join(AUS, `f${String(fr).padStart(4, "0")}.jpg`), Buffer.from(bild.split(",")[1], "base64"));
  if (fr % 60 === 0) console.log(`Bild ${fr}/${BIS}, ${Math.round((Date.now() - t0) / 1000)} s`);
}
await b.close();
if (VON === 1 && BIS === ALLE) {
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", join(AUS, "f%04d.jpg"), "-c:v", "libx264", "-crf", "17", "-preset", "slow",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart", join(AUS, "..", `${NAME}.mp4`)]);
  console.log("fertig:", join(AUS, "..", `${NAME}.mp4`));
}
