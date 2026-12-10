// ornament.world: Vorschaukarte je Person (1200 × 630, JPEG) für die Teilen-Seiten world/p/<kurz>/ und world/en/p/<kurz>/.
// Christian 10.12.2026, Wahl «Eigene Adresse und Karte je Person». Die Karte zeigt das Bild zum zentralen Verfahren (helle Fassung,
// ein Moment nach einigen Sekunden), links Name, Bereich und Lebensdaten; ohne Verfahrenstitel, damit sie für beide Sprachen gilt
// (den Titel nennt der Kopf der Teilen-Seite in der jeweiligen Sprache).
//
//   NODE_PATH=$(npm root -g) node tools/world/karten.mjs                 alle 162 Karten nach world/karten/<kurz>.jpg
//   NODE_PATH=$(npm root -g) node tools/world/karten.mjs asawa gego      nur diese
//   NODE_PATH=$(npm root -g) node tools/world/karten.mjs stein:16        diese zu einem anderen Zeitpunkt (Sekunden nach Beginn der Szene)
//
// Danach python3 tools/world/bau.py laufen lassen: Erst dann zeigen die Teilen-Seiten auf die neuen Karten.
// Braucht Playwright mit Chromium (in der Cloud-Sitzung vorhanden); startet einen eigenen kleinen Server auf der Wurzel des Repos.
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = require(path.join(process.env.NODE_PATH || '', 'playwright')); }
const { chromium } = playwright;
const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ZIEL = path.join(WURZEL, 'world', 'karten');
// Szenen, die nach den üblichen Sekunden noch zu leer oder gerade im Übergang sind: eigener Zeitpunkt in Sekunden
const ZEIT = { // durchgesehen 10.12.2026 (Kontaktbogen bei 8, 16 und 24 s)
  nagarjuna: 16, abramovic: 16, groys: 16, cage: 16, graham: 16,
  stein: 24, opalka: 24, lispector: 24, shannon: 24, han: 24, darboven: 24, napangardi: 24, tiravanija: 24,
};
const STANDARD = 8;

const nur = new Set();
for (const a of process.argv.slice(2)) { const [k, t] = a.split(':'); nur.add(k); if (t) ZEIT[k] = +t; }

const ARTEN = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const p = path.join(WURZEL, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  const datei = p.endsWith(path.sep) ? path.join(p, 'index.html') : p;
  if (!datei.startsWith(WURZEL) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': ARTEN[path.extname(datei)] || 'application/octet-stream', 'access-control-allow-origin': '*' }); // Schriften auch für die Karte (andere Herkunft)
  fs.createReadStream(datei).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASIS = `http://127.0.0.1:${server.address().port}`;

// Personen, Bilder und Farben aus der gebauten Navigation lesen (dort stehen sie als JSON in je einer Zeile)
const NAV = fs.readFileSync(path.join(WURZEL, 'world', 'index.html'), 'utf8');
const zeile = (anfang) => { const z = NAV.split('\n').find(l => l.startsWith(anfang)); if (!z) throw new Error('world/index.html: ' + anfang + ' fehlt'); return z.slice(anfang.length); };
const P = JSON.parse(zeile('const P = ').replace(/;\s*(\/\/.*)?$/, ''));
const BILDER = JSON.parse(zeile('const BILDER = ').replace(/;\s*(\/\/.*)?$/, ''));
const HELL = zeile('  hell: { FARBE: ');
const FARBE = JSON.parse(HELL.slice(0, HELL.indexOf(']') + 1).replace(/'/g, '"'));
const GOLD = HELL.match(/GOLD: '([^']+)'/)[1];
const ROEMISCH = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
const liste = P.filter(p => BILDER[p.n]).map(p => {
  const m = BILDER[p.n].pfad.match(/bilder\/(bereich-\d+)\/.*#(.+)$/);
  return { n: p.n, j: p.j, b: p.b, ordner: m[1], kurz: m[2], roem: ROEMISCH[p.b], farbe: (p.b === 1 || p.b === 6) ? GOLD : FARBE[p.b] };
});
const auswahl = liste.filter(p => !nur.size || nur.has(p.kurz));
if (nur.size && auswahl.length !== nur.size) console.log('unbekannt:', [...nur].filter(k => !liste.some(p => p.kurz === k)).join(', '));
fs.mkdirSync(ZIEL, { recursive: true });
const browser = await chromium.launch();
const fehler = [];

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const kartenHtml = (p, bild) => `<!DOCTYPE html><html lang="de-CH"><head><meta charset="utf-8">
<link rel="stylesheet" href="${BASIS}/world/schrift/schriften.css?v=1">
<style>
html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:#fff;color:#1c1a17}
.bild{position:absolute;right:36px;top:30px;width:640px;height:570px;display:flex;align-items:center;justify-content:center}
.bild img{max-width:100%;max-height:100%;display:block;-webkit-mask-image:linear-gradient(to right,transparent,#000 9%,#000 91%,transparent),linear-gradient(to bottom,transparent,#000 9%,#000 91%,transparent);-webkit-mask-composite:source-in;mask-composite:intersect} /* weiche Ränder: Licht und Schatten laufen ins Weiss aus */
.text{position:absolute;left:68px;top:58px;bottom:58px;width:440px;display:flex;flex-direction:column}
.titel{font:300 30px/1 "Hanken Grotesk",sans-serif;letter-spacing:-.035em}
.mitte{margin:auto 0}
.bereich{font:500 18px "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.2em;color:#776f62;margin:0 0 14px}
.bereich b{color:${p.farbe};font-weight:500}
h1{margin:0;font:300 ${p.n.length > 22 ? 50 : 62}px/1.04 "Hanken Grotesk",sans-serif;letter-spacing:-.03em}
.j{margin:16px 0 0;font:500 18px "Barlow Condensed",sans-serif;letter-spacing:.08em;color:#c21f16}
.faden{position:absolute;left:68px;bottom:58px;width:44px;height:2px;background:#c21f16}
</style></head><body>
<div class="text"><div class="titel">ornament.world</div><div class="mitte"><p class="bereich"><b>${esc(p.roem)}</b></p><h1>${esc(p.n)}</h1>${p.j ? `<p class="j">${esc(p.j)}</p>` : ''}</div></div>
<div class="faden"></div>
<div class="bild"><img src="data:image/png;base64,${bild.toString('base64')}" alt=""></div>
</body></html>`;

// Je Bereich eine Bilderseite, Szene für Szene über den Anker; vier Bereiche gleichzeitig
const gruppen = {};
for (const p of auswahl) (gruppen[p.ordner] ||= []).push(p);
const fertig = [];
async function bereich(ordner) {
  const c = await browser.newContext({ viewport: { width: 760, height: 980 }, deviceScaleFactor: 1 });
  const s = await c.newPage(); s.on('pageerror', e => fehler.push(`${ordner}: ${e.message}`));
  await s.goto(`${BASIS}/world/bilder/${ordner}/index.html`);
  await s.evaluate(() => localStorage.setItem('ow-farbe', 'hell')); await s.reload(); await s.waitForTimeout(600);
  await s.addStyleTag({ content: '#wer,#titel,.fuss,nav,.marke,header{visibility:hidden!important}' });
  const k = await c.newPage();
  for (const p of gruppen[ordner]) {
    await s.evaluate(id => { location.hash = id; }, p.kurz);
    await s.waitForTimeout((ZEIT[p.kurz] || STANDARD) * 1000);
    const f = await s.evaluate(() => { const F = LX.feld(LX.K); return { x: F.x0, y: F.y0, w: F.w, h: F.h }; });
    const rand = 14, x = Math.max(0, f.x - rand), y = Math.max(0, f.y - rand);
    const bild = await s.screenshot({ clip: { x, y, width: Math.min(760 - x, f.w + 2 * rand), height: Math.min(980 - y, f.h + 2 * rand) } });
    await k.setViewportSize({ width: 1200, height: 630 });
    await k.setContent(kartenHtml(p, bild), { waitUntil: 'load' });
    await k.evaluate(() => document.fonts.ready);
    const datei = path.join(ZIEL, `${p.kurz}.jpg`);
    await k.screenshot({ path: datei, type: 'jpeg', quality: 86 });
    fertig.push(p.kurz);
  }
  await c.close();
}
const reihe = Object.keys(gruppen);
await Promise.all(Array.from({ length: 4 }, async () => { while (reihe.length) await bereich(reihe.shift()); }));

console.log(`${fertig.length} Karten in world/karten/` + (fehler.length ? `; Fehler: ${fehler.slice(0, 3).join(' | ')}` : ''));
await browser.close(); server.close();
