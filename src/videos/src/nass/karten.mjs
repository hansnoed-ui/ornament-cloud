// Karten für «Papier wellt sich» (30. November 2026, src/videos/src/gpu/papier.py): derselbe Rechenkern wie das Startbild der
// Maltherapie (maltherapie/nass.js) rechnet Wasser und Pigment auf dem Blatt; Blender legt die Bilder auf ein Papier, das sich
// dort wellt, wo es nass war, und glänzt, solange es nass ist.
// Je Bild zwei Dateien: farbe/f0001.jpg (Pigment auf Papier, ohne Licht) und karte/f0001.png (rot: Wasser, grün: Wellung).
//
//   NODE_PATH=$(npm root -g) node src/videos/src/nass/karten.mjs   → src/videos/out/nass/papier/{farbe,karte}/
import { createRequire } from "node:module";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { extname, join, normalize, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");

const WURZEL = normalize(join(dirname(fileURLToPath(import.meta.url)), "../../../.."));
const AUS = join(WURZEL, "src/videos/out/nass/papier"), FPS = 30, ZEIT = 20, ALLE = FPS * ZEIT;
const B = 1080, H = 1350, LANG = 540, SCHRITTE = 20;

// Tropfen: Zeitpunkt (s), Ort auf dem Blatt (0 … 1 von oben links), Pigment (null = klares Wasser), Grösse, Wasser.
// Blender lässt zur selben Zeit einen Tropfen an dieselbe Stelle fallen (papier.py liest diese Liste aus tropfen.json).
export const TROPFEN = [
  { t: 2.0, x: 0.42, y: 0.40, farbe: "ultramarin", r: 0.16, menge: 0.9 },
  { t: 5.5, x: 0.58, y: 0.55, farbe: "krapplack", r: 0.12, menge: 0.8 },
  { t: 9.0, x: 0.40, y: 0.36, farbe: null, r: 0.09, menge: 0.7 },          // klares Wasser in das halbtrockene Blau: es blüht auf
  { t: 12.0, x: 0.33, y: 0.64, farbe: "kadmiumgelb", r: 0.07, menge: 0.7 },
];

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
  const { Blatt } = await import("http://lokal.test/maltherapie/nass.js");
  window.b = new Blatt(document.getElementById("c"), { lang: LANG, saat: 5, schritte: SCHRITTE });
  window.klein = Object.assign(document.createElement("canvas"), { width: b.N[0], height: b.N[1] });
}, { LANG, SCHRITTE });
await mkdir(join(AUS, "farbe"), { recursive: true }); await mkdir(join(AUS, "karte"), { recursive: true });
await writeFile(join(AUS, "tropfen.json"), JSON.stringify({ fps: FPS, zeit: ZEIT, tropfen: TROPFEN }));

const t0 = Date.now();
for (let fr = 1; fr <= ALLE; fr++) {
  const t = (fr - 1) / FPS, neu = TROPFEN.filter((d) => d.t >= t && d.t < t + 1 / FPS);
  const [farbe, karte] = await s.evaluate((neu) => {
    for (const d of neu) b.tropfen(d.x, d.y, { farbe: d.farbe, radius: d.r, menge: d.menge });
    b.schritt();
    b.zeichne({ modus: 1 }); const f = document.getElementById("c").toDataURL("image/jpeg", 0.94);
    b.zeichne({ modus: 2 }); const k = klein.getContext("2d"); k.drawImage(document.getElementById("c"), 0, 0, klein.width, klein.height);
    return [f, klein.toDataURL("image/png")];
  }, neu);
  const n = String(fr).padStart(4, "0");
  await writeFile(join(AUS, "farbe", `f${n}.jpg`), Buffer.from(farbe.split(",")[1], "base64"));
  await writeFile(join(AUS, "karte", `f${n}.png`), Buffer.from(karte.split(",")[1], "base64"));
  if (fr % 60 === 0) console.log(`Bild ${fr}/${ALLE}, ${Math.round((Date.now() - t0) / 1000)} s`);
}
console.log("noch nass am Ende:", await s.evaluate(() => b.pruefen()));
await b.close();
