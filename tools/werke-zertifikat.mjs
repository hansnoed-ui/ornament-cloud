// Echtheitszertifikat und Etikett für ein Werk (2. Dezember 2026, zum Verkauf der Werke, tools/b-werke.mjs).
// Seite 1: Zertifikat A5 hoch, zweisprachig (Deutsch, Englisch), mit Werkfoto, Angaben, Werknummer, Exemplar, Feld für die Unterschrift von Hand
// und QR-Code zum Eintrag im Echtheitsregister (ornament.cloud/werke/echtheit/<nummer>/). Seite 2: Etikett 70 × 40 mm für die Rückseite.
// Gedruckt auf schwerem Papier, von Hand unterschrieben, dem Werk beigelegt; die PDF-Fassung bekommt der Käufer zusätzlich.
//
//   NODE_PATH=$(npm root -g) node tools/werke-zertifikat.mjs <slug> [exemplar] [ziel.pdf]
//   z. B. node tools/werke-zertifikat.mjs harbouring 3   → zertifikate/CS-2026-001-3.pdf (Ordner nicht im Repo, .gitignore)
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { qrSvg } from "./werke/qr.mjs";
import { bildPfad, echtheitPfad } from "./b-werke.mjs";

const ROOT = new URL("../", import.meta.url);
const [slug, exemplarArg, zielArg] = process.argv.slice(2);
if (!slug) { console.error("Aufruf: node tools/werke-zertifikat.mjs <slug> [exemplar] [ziel.pdf]"); process.exit(1); }

const daten = JSON.parse(readFileSync(new URL("src/art/werke.json", ROOT), "utf8"));
const roh = daten.werke.find((w) => w.slug === slug);
if (!roh) { console.error(`Kein Werk «${slug}» in src/art/werke.json`); process.exit(1); }
const w = { ...roh, nummer: roh.inventar || roh.slug };
if (!roh.inventar) console.warn(`Achtung: «${slug}» hat keine Werknummer ("inventar"), das Zertifikat trägt den Slug.`);
const en = { ...w, ...(w.en || {}) };
const exemplar = w.auflage ? Number(exemplarArg) : null;
if (w.auflage && !(exemplar >= 1 && exemplar <= w.auflage.gesamt)) { console.error(`Ein Print braucht das Exemplar (1 bis ${w.auflage.gesamt}).`); process.exit(1); }

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const url = `https://ornament.cloud/${echtheitPfad(w)}`;
const qr = qrSvg(url, { rand: 0, farbe: "#111" });
const font = (f) => new URL(`vendor/fonts/${f}`, ROOT).href;
const bild = new URL(bildPfad(w, 0, 1600), ROOT).href;
const masse = `${w.masse.h} × ${w.masse.b}${w.masse.t ? ` × ${w.masse.t}` : ""} cm`;
const zoll = [w.masse.h, w.masse.b, w.masse.t].filter(Boolean).map((x) => (x / 2.54).toFixed(1)).join(" × ") + " in";
const nummerVoll = exemplar ? `${w.nummer} · ${exemplar}/${w.auflage.gesamt}` : w.nummer;

const zeilen = [
  ["Technik", "Medium", w.technik, en.technik],
  ["Masse", "Dimensions", masse, zoll],
  ...(w.jahr ? [["Jahr", "Year", w.jahr, ""]] : []),
  ...(w.rahmen ? [["Rahmen", "Frame", w.rahmen, en.rahmen]] : []),
  ...(w.signatur ? [["Signatur", "Signature", w.signatur, en.signatur]] : []),
  ...(w.auflage ? [["Exemplar", "Copy", `${exemplar} von ${w.auflage.gesamt}`, `${exemplar} of ${w.auflage.gesamt}`]] : []),
  ["Werknummer", "Work number", w.nummer, ""],
];

const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>
@font-face { font-family: "Instrument Sans"; src: url(${font("instrument-sans-normal-latin.woff2")}); font-weight: 400 700; }
@font-face { font-family: "Instrument Sans"; src: url(${font("instrument-sans-normal-latin-ext.woff2")}); font-weight: 400 700; unicode-range: U+0100-024F; }
@font-face { font-family: "Newsreader"; src: url(${font("newsreader-normal-latin.woff2")}); }
@font-face { font-family: "Newsreader"; font-style: italic; src: url(${font("newsreader-italic-latin.woff2")}); }
@page { size: A5; margin: 0; }
* { box-sizing: border-box; margin: 0; }
body { font-family: "Instrument Sans", sans-serif; color: #111; font-size: 8.4pt; line-height: 1.4; }
.blatt { width: 148mm; height: 210mm; padding: 13mm 14mm 12mm; display: flex; flex-direction: column; page-break-after: always; position: relative; }
.kopf { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 0.3pt solid #111; padding-bottom: 2.5mm; }
.kopf b { font-weight: 500; letter-spacing: .01em; }
.kopf span { color: #666; }
h1 { font-weight: 500; font-size: 15pt; letter-spacing: -.01em; margin-top: 6mm; }
h1 i { font-family: "Newsreader", serif; font-weight: 400; display: block; font-size: 11pt; color: #555; letter-spacing: 0; margin-top: .6mm; }
.werk { display: grid; grid-template-columns: 46mm 1fr; gap: 6mm; margin-top: 6mm; align-items: start; }
.werk .bildrahmen { background: #f3f3f1; padding: 4mm; display: flex; justify-content: center; align-items: center; height: 54mm; }
.werk img { max-width: 100%; max-height: 46mm; box-shadow: 0 .4mm 1.2mm rgba(0,0,0,.18); }
.titel { font-family: "Newsreader", serif; font-size: 17pt; line-height: 1.05; }
.titel small { display: block; font-family: "Instrument Sans", sans-serif; font-size: 8.4pt; color: #555; margin-top: 1.5mm; }
table { border-collapse: collapse; width: 100%; margin-top: 4mm; }
td { border-top: 0.3pt solid #cfcfcf; padding: 1.4mm 0; vertical-align: top; }
td.k { color: #666; width: 24mm; }
td .en { color: #777; display: block; }
.text { margin-top: 7mm; display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; }
.text p { font-family: "Newsreader", serif; font-size: 9.6pt; line-height: 1.38; }
.text p.en { color: #444; font-style: italic; }
.fuss { margin-top: auto; display: grid; grid-template-columns: 1fr 1fr 22mm; gap: 6mm; align-items: end; }
.linie { border-top: 0.3pt solid #111; padding-top: 1.2mm; color: #555; font-size: 7.2pt; }
.qr { text-align: right; }
.qr svg { width: 22mm; height: 22mm; display: block; }
.qr span { display: block; font-size: 6pt; color: #666; margin-top: 1mm; text-align: left; white-space: pre-line; }
.nummer { position: absolute; right: 14mm; top: 23mm; font-size: 7.6pt; letter-spacing: .08em; color: #555; }
.etikett { width: 70mm; height: 40mm; border: 0.3pt dashed #999; margin: 14mm; padding: 4mm; display: grid; grid-template-columns: 1fr 24mm; gap: 3mm; align-items: center; }
.etikett b { display: block; font-weight: 500; font-size: 8pt; letter-spacing: .06em; }
.etikett .t { font-family: "Newsreader", serif; font-size: 11pt; line-height: 1.1; margin: 1.5mm 0; }
.etikett small { color: #555; font-size: 6.4pt; display: block; }
.etikett svg { width: 24mm; height: 24mm; }
.hinweis { margin: 0 14mm; color: #777; font-size: 7pt; }
</style></head><body>
<section class="blatt">
  <div class="kopf"><b>ornament.cloud</b><span>Echtheitszertifikat · Certificate of Authenticity</span></div>
  <p class="nummer">${esc(nummerVoll)}</p>
  <div class="werk">
    <div class="bildrahmen"><img src="${bild}" alt=""></div>
    <div>
      <p class="titel">${esc(w.titel)}<small>Christian Strickler${w.jahr ? `, ${w.jahr}` : ""}</small></p>
      <table>${zeilen.map(([k, ke, v, ve]) => `<tr><td class="k">${esc(k)}<span class="en">${esc(ke)}</span></td><td>${esc(v)}${ve && ve !== v ? `<span class="en">${esc(ve)}</span>` : ""}</td></tr>`).join("")}</table>
    </div>
  </div>
  <div class="text">
    <p>Ich bestätige, dass dieses Werk von mir geschaffen und ${w.auflage ? "als Exemplar der genannten Auflage von mir signiert und nummeriert" : "ein Original"} ist. Werknummer, dieses Zertifikat und das Etikett auf der Rückseite tragen dieselbe Nummer; der Eintrag im Echtheitsregister von ornament.cloud lässt sich über den QR-Code prüfen.</p>
    <p class="en">I confirm that this work was created by me and is ${w.auflage ? "a copy of the stated edition, signed and numbered by me" : "an original"}. The work number, this certificate and the label on the back carry the same number; the entry in the ornament.cloud register of authenticity can be checked via the QR code.</p>
  </div>
  <div class="fuss">
    <p class="linie">Ort, Datum · Place, date</p>
    <p class="linie">Christian Strickler</p>
    <div class="qr">${qr}<span>${esc(url.replace("https://", "").replace(/echtheit\//, "echtheit/\n"))}</span></div>
  </div>
</section>
<section class="blatt" style="padding:0">
  <p class="hinweis" style="margin-top:14mm">Etikett für die Rückseite (Keilrahmen oder Passepartout), auf Etikettenpapier drucken und an der gestrichelten Linie schneiden.</p>
  <div class="etikett"><div><b>${esc(nummerVoll)}</b><p class="t">${esc(w.titel)}</p><small>Christian Strickler${w.jahr ? `, ${w.jahr}` : ""} · ${esc(masse)}</small><small>Echtheit prüfen · Verify: ornament.cloud</small></div>${qr}</div>
</section>
</body></html>`;

const ziel = zielArg ? new URL(zielArg, `file://${process.cwd()}/`) : new URL(`zertifikate/${w.nummer}${exemplar ? `-${exemplar}` : ""}.pdf`, ROOT);
mkdirSync(new URL("./", ziel), { recursive: true });
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 560, height: 794 }, deviceScaleFactor: 2 });
const tmp = new URL(`.zertifikat-${w.slug}.html`, ziel);
writeFileSync(tmp, html);
await page.goto(tmp.href, { waitUntil: "networkidle" });
await page.pdf({ path: fileURLToPath(ziel), format: "A5", printBackground: true });
await page.screenshot({ path: fileURLToPath(ziel).replace(/\.pdf$/, ".png"), fullPage: true });
await browser.close();
(await import("node:fs")).unlinkSync(tmp);
console.log(`Zertifikat: ${fileURLToPath(ziel)}`);
