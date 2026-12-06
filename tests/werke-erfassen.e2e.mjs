// Werke erfassen (/werke/erfassen/, 6. Dezember 2026) im Browser gegen ein nachgebildetes GitHub:
// Schlüssel aus der Redaktion, Liste, neues Werk mit Foto, Ecken setzen (Seitenverhältnis aus den Massen), Speichern = ein Commit
// mit werke.json und zwei WebP; Handybreite ohne seitliches Wischen; das Zertifikat erscheint nur im Druck.
//   NODE_PATH=$(npm root -g) node tests/werke-erfassen.e2e.mjs   (vorher: node tools/build-b.mjs)
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join, extname, normalize } from "node:path";
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require("playwright"); } catch { playwright = require(join(process.env.NODE_PATH || "", "playwright")); }
const ROOT = fileURLToPath(new URL("../", import.meta.url));
const BILDER = process.env.BILDER || "";   // Ordner für Bildschirmfotos (freiwillig)
const TYPEN = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };

// die Seite wie auf Hostpoint: /werke/… aus b/werke/…, alles andere ab der Wurzel
const srv = createServer((q, a) => {
  let p = decodeURIComponent(new URL(q.url, "http://x").pathname);
  if (/^\/werke\/[a-z0-9-]+(\/[a-z0-9-]+)?\/$/.test(p)) p = `/b${p}`;
  let f = normalize(join(ROOT, p));
  if (f.endsWith("/")) f += "index.html";
  if (!f.startsWith(ROOT) || !existsSync(f) || !statSync(f).isFile()) { a.writeHead(404); return a.end(); }
  a.writeHead(200, { "Content-Type": TYPEN[extname(f)] || "application/octet-stream" }); a.end(readFileSync(f));
});
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
const BASIS = `http://127.0.0.1:${srv.address().port}`;

const browser = await playwright.chromium.launch();
const fehler = [];
let ok = 0;
const pruefe = async (name, f) => { try { await f(); ok++; console.log(`ok – ${name}`); } catch (e) { fehler.push(name); console.log(`FEHLER – ${name}\n${e.stack}`); } };

const werkeJson = readFileSync(join(ROOT, "src/art/werke.json"), "utf8");
const commits = [], blobs = [];
async function seite({ breite = 390, hoehe = 844 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, deviceScaleFactor: 1, locale: "de-CH" });
  await ctx.addInitScript(() => localStorage.setItem("sm-redaktion:einstellungen", JSON.stringify({ github: "github_pat_test", anthropic: "", repo: "hansnoed-ui/ornament-cloud", zweig: "main" })));
  await ctx.route("https://api.github.com/**", async (r) => {
    const u = new URL(r.request().url()), m = r.request().method(), p = u.pathname.replace("/repos/hansnoed-ui/ornament-cloud", "");
    const json = (o) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(o) });
    if (p === "" ) return json({ full_name: "hansnoed-ui/ornament-cloud", permissions: { push: true } });
    if (p === "/contents/src/art/werke.json") return r.fulfill({ status: 200, contentType: "text/plain", body: werkeJson });
    if (p === "/git/ref/heads/main") return json({ object: { sha: "c1" } });
    if (p === "/git/commits/c1") return json({ tree: { sha: "t1" } });
    if (p.startsWith("/git/trees/t1")) return json({ tree: [{ path: "art/bilder/harbouring-1-800.webp", type: "blob", sha: "x" }], truncated: false });
    if (p === "/git/blobs" && m === "POST") { const b = JSON.parse(r.request().postData()); blobs.push(Buffer.from(b.content, "base64")); return json({ sha: `b${blobs.length}` }); }
    if (p === "/git/trees" && m === "POST") { commits.push({ baum: JSON.parse(r.request().postData()) }); return json({ sha: "t2" }); }
    if (p === "/git/commits" && m === "POST") { commits.at(-1).nachricht = JSON.parse(r.request().postData()).message; return json({ sha: "c2" }); }
    if (p === "/git/refs/heads/main" && m === "PATCH") return json({});
    return r.fulfill({ status: 404, body: "{}" });
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => fehler.push(`Seitenfehler: ${e.message}`));
  return page;
}

// ein Testfoto: grauer Grund, ein schräg fotografiertes rotes Viereck (das «Werk»)
async function testfoto(page) {
  return page.evaluate(async () => {
    const c = document.createElement("canvas"); c.width = 1200; c.height = 900; const g = c.getContext("2d");
    g.fillStyle = "#8a8a84"; g.fillRect(0, 0, 1200, 900);
    g.fillStyle = "#c0392b"; g.beginPath(); g.moveTo(300, 150); g.lineTo(900, 200); g.lineTo(880, 760); g.lineTo(320, 700); g.closePath(); g.fill();
    const b = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.9));
    return Array.from(new Uint8Array(await b.arrayBuffer()));
  });
}

const page = await seite();
await page.goto(`${BASIS}/werke/erfassen/`);

await pruefe("Schlüssel aus der Redaktion: die Liste erscheint mit den Werken aus werke.json", async () => {
  await page.waitForSelector("[data-liste]:not([hidden])");
  assert.match(await page.textContent("[data-werke]"), /Harbouring[\s\S]*Beispiel/);
  assert.equal(await page.isHidden("[data-zugang]"), true);
});

await pruefe("Neues Werk: Foto, Angaben, Ecken setzen; das Hauptbild bekommt das Seitenverhältnis der Masse", async () => {
  await page.click("[data-neu]");
  await page.fill("[name=titel]", "Rote Stunde");
  await page.fill("[name=jahr]", "2025");
  await page.fill("[name=technik]", "Acryl auf Leinwand");
  await page.fill("[name=h]", "80"); await page.fill("[name=b]", "60"); await page.fill("[name=t]", "2");
  await page.selectOption("[name=rahmenArt]", "Schattenfugenrahmen"); await page.fill("[name=rahmenText]", "Eiche, 84 × 64 × 4 cm");
  await page.fill("[name=signatur]", "Vorderseite unten rechts");
  await page.fill("[name=preis]", "1800");
  await page.selectOption("[name=status]", "verfuegbar");
  assert.equal(await page.inputValue("[name=en_technik]"), "Acrylic on canvas");
  assert.equal(await page.inputValue("[name=en_rahmen]"), "Floater frame, oak, 84 × 64 × 4 cm");
  assert.equal(await page.inputValue("[name=en_signatur]"), "Front lower right");
  const bytes = await testfoto(page);
  await page.setInputFiles("[data-galerie]", { name: "werk.jpg", mimeType: "image/jpeg", buffer: Buffer.from(bytes) });
  await page.waitForSelector(".ef-foto");
  await page.click(".ef-foto [data-tu=ecken]");
  await page.waitForSelector("[data-ecken]:not([hidden])");
  const r = await page.locator("[data-ecken-flaeche]").boundingBox();
  const ziele = [[300, 150], [900, 200], [880, 760], [320, 700]];
  const punkte = page.locator(".ef-punkt");
  for (let i = 0; i < 4; i++) {
    const b = await punkte.nth(i).boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
    await page.mouse.move(r.x + ziele[i][0] / 1200 * r.width, r.y + ziele[i][1] / 900 * r.height, { steps: 4 }); await page.mouse.up();
  }
  if (BILDER) await page.screenshot({ path: join(BILDER, "erfassen-ecken.png") });
  await page.click("[data-ecken-ok]");
  const v = await page.evaluate(() => { const c = document.querySelector(".ef-foto canvas"); return c.width / c.height; });
  assert.ok(Math.abs(v - 60 / 80) < 0.02, `Seitenverhältnis ${v}`);
  assert.match(await page.textContent("[data-vorschau]"), /Rote Stunde[\s\S]*80 × 60 cm[\s\S]*CHF 1['’]800/);
  assert.match(await page.textContent("[data-nummer]"), /CS-\d{4}-00\d/);
  const breit = await page.evaluate(() => document.documentElement.scrollWidth);
  assert.ok(breit <= 390, `seitlich ${breit}px`);
  if (BILDER) {   // Bildschirmansicht statt ganzer Seite: die Leiste «Speichern» klebt unten und stünde sonst mitten im Bild
    await page.evaluate(() => scrollTo(0, 0)); await page.screenshot({ path: join(BILDER, "erfassen-formular.png") });
    await page.locator("[data-vorschau]").scrollIntoViewIfNeeded(); await page.screenshot({ path: join(BILDER, "erfassen-vorschau.png") });
  }
});

await pruefe("Speichern: ein Commit mit werke.json (neues Werk, Werknummer, erfasst) und zwei WebP", async () => {
  await page.click("[data-speichern]");
  await page.waitForFunction(() => /Gespeichert/.test(document.querySelector("[data-meldung]").textContent));
  assert.equal(commits.length, 1);
  const baum = commits[0].baum.tree, pfade = baum.map((t) => t.path).sort();
  assert.deepEqual(pfade, ["art/bilder/rote-stunde-1-1600.webp", "art/bilder/rote-stunde-1-800.webp", "src/art/werke.json"]);
  const d = JSON.parse(baum.find((t) => t.path === "src/art/werke.json").content);
  const w = d.werke.find((x) => x.slug === "rote-stunde");
  assert.equal(d.werke.length, 2, "Harbouring bleibt");
  assert.equal(w.erfasst, true); assert.equal(w.status, "verfuegbar"); assert.equal(w.preis, 1800); assert.equal(w.art, "original");
  assert.deepEqual(w.masse, { h: 80, b: 60, t: 2 });
  assert.equal(w.rahmen, "Schattenfugenrahmen, Eiche, 84 × 64 × 4 cm");
  assert.match(w.inventar, /^CS-\d{4}-\d{3}$/);
  assert.equal(w.bilder.length, 1); assert.equal(w.en.technik, "Acrylic on canvas");
  assert.match(commits[0].nachricht, /Rote Stunde/);
  for (const b of blobs) assert.equal(b.toString("ascii", 8, 12), "WEBP");
  assert.match(await page.innerHTML("[data-meldung]"), /href="\/werke\/rote-stunde\/"/);
  assert.equal(await page.isVisible("[data-zertifikat]"), true);
});

await pruefe("Zertifikat: nur im Druck sichtbar, mit QR-Code und Werknummer", async () => {
  await page.evaluate(() => { window.print = () => {}; });
  await page.click("[data-zertifikat]");
  await page.waitForSelector(".ef-zertifikat svg", { state: "attached" });
  assert.equal(await page.isVisible(".ef-zertifikat"), false);
  await page.emulateMedia({ media: "print" });
  assert.equal(await page.isVisible(".zt-blatt"), true);
  assert.equal(await page.isVisible("[data-formular]"), false);
  assert.match(await page.textContent(".zt-nr"), /CS-\d{4}-\d{3}/);
  if (BILDER) await page.pdf({ path: join(BILDER, "erfassen-zertifikat.pdf"), format: "A5", printBackground: true });
  await page.emulateMedia({ media: "screen" });
});

if (BILDER) {
  mkdirSync(BILDER, { recursive: true });
  const p2 = await seite({ breite: 390 });
  await p2.goto(`${BASIS}/werke/erfassen/`); await p2.waitForSelector("[data-liste]:not([hidden])");
  await p2.screenshot({ path: join(BILDER, "erfassen-liste.png"), fullPage: true });
}

await browser.close(); srv.close();
console.log(`\n${ok} bestanden, ${fehler.length} Fehler`);
if (fehler.length) { console.log(fehler.join("\n")); process.exit(1); }
