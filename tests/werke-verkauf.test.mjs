// Werke zum Kaufen (2. Dezember 2026): Werkseite, Echtheitsregister, Anfrage, QR-Code des Zertifikats.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { qr, rsTeiler, rsRest, rohModule } from "../tools/werke/qr.mjs";
import { baueWerke, verkaufsWerke, zustand } from "../tools/b-werke.mjs";
import { UI } from "../src/b/ui.mjs";
import { anfrage } from "./wurzel-regeln.mjs";

const root = new URL("../", import.meta.url);
const lies = (p) => readFileSync(new URL(p, root), "utf8");
const daten = JSON.parse(lies("src/art/werke.json"));

test("QR: Reed-Solomon stimmt mit dem Beispiel der Norm überein (HELLO WORLD, 1-Q)", () => {
  assert.deepEqual(rsRest([32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236], rsTeiler(13)), [168, 72, 22, 82, 217, 54, 156, 0, 46, 15, 180, 122, 16]);
});

test("QR: Grösse, Suchmuster und Taktlinien der Adresse im Register", () => {
  const q = qr("https://ornament.cloud/werke/echtheit/cs-2026-001/");
  assert.equal(q.version, 4); assert.equal(q.groesse, 33); assert.equal(rohModule(4), 807);
  for (const [x0, y0] of [[0, 0], [26, 0], [0, 26]]) for (let i = 0; i < 7; i++) {
    assert.ok(q.dunkel(x0 + i, y0) && q.dunkel(x0 + i, y0 + 6) && q.dunkel(x0, y0 + i) && q.dunkel(x0 + 6, y0 + i), "Rand des Suchmusters");
  }
  for (let i = 8; i < 25; i++) { assert.equal(q.dunkel(i, 6), i % 2 === 0); assert.equal(q.dunkel(6, i), i % 2 === 0); }
  assert.ok(q.dunkel(8, 33 - 8), "dunkles Modul");
  assert.throws(() => qr("x".repeat(300)));
});

test("Werke: Muster kommen ohne WERKE_MUSTER=1 nicht in den Neubau", () => {
  assert.equal(verkaufsWerke(daten).filter((w) => w.muster).length, 0);
  for (const w of daten.werke.filter((x) => x.muster)) {
    assert.ok(!existsSync(new URL(`b/werke/${w.slug}/index.html`, root)), `${w.slug}: keine Werkseite für ein Muster`);
    assert.ok(!lies("b/werke/index.html").includes(`/werke/${w.slug}/`));
  }
});

test("Werkseite: Angaben, Preis, Status, Im Raum, Anfrage, Register und schema.org (mit einem echten Werk gebaut)", () => {
  const echt = { ...daten, werke: daten.werke.map((w) => ({ ...w, muster: false })) };
  for (const sprache of ["de", "en"]) {
    const seiten = [];
    const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const r = baueWerke({ T: UI[sprache], B: sprache === "en" ? "/en/" : "/", sprache, esc, attr: esc, BASIS: "https://ornament.cloud", SEITE: { person: { name: "Christian Strickler", mail: "info@ornament.cloud" } }, daten: echt, veroeffentliche: (o) => seiten.push(o) });
    const w = echt.werke[0], seite = seiten.find((s) => s.pfad === `werke/${w.slug}/`), reg = seiten.find((s) => s.pfad === `werke/echtheit/${w.inventar.toLowerCase()}/`);
    assert.ok(seite && reg, "Werkseite und Registereintrag");
    assert.equal(seite.noindex, false); assert.equal(reg.noindex, true);
    assert.match(seite.body, /class="werk-preis">CHF 240/);
    assert.match(seite.body, /data-status="verfuegbar"/);
    assert.match(seite.body, /class="werk-raum"/);
    assert.match(seite.body, /<form class="werk-anfrage" data-werk="harbouring" data-nummer="CS-2026-001"/);
    assert.match(seite.body, /name="website"/, "Falle für Roboter");
    assert.ok(seite.body.includes(`/werke/echtheit/cs-2026-001/`));
    if (sprache === "en") assert.match(seite.body, /15\.7 × 11\.8 in/);
    const ld = seite.jsonld[0];
    assert.equal(ld["@type"], "VisualArtwork"); assert.equal(ld.offers.priceCurrency, "CHF"); assert.equal(ld.identifier, "CS-2026-001");
    assert.ok(r.kacheln().includes(`href="${sprache === "en" ? "/en/" : "/"}werke/harbouring/"`));
    assert.ok(seite.module.includes("werk.js"));
  }
  assert.equal(zustand({ status: "verkauft" }).s, "verkauft");
  assert.equal(zustand({ auflage: { gesamt: 10, verfuegbar: 0 } }).s, "verkauft");
});

test("Wurzel: Werkseiten, Register und Anfrage kommen aus b/werke/, die älteren Werke bleiben an der Wurzel", () => {
  const ort = (a) => { const r = anfrage(a); return r.datei || r.fehlt; };   // ohne echtes Werk fehlt die Datei noch, der Weg dahin zählt
  assert.equal(ort("/werke/ein-werk/"), "b/werke/ein-werk/index.html");
  assert.equal(ort("/en/werke/ein-werk/"), "b/en/werke/ein-werk/index.html");
  assert.equal(ort("/werke/echtheit/cs-2026-001/"), "b/werke/echtheit/cs-2026-001/index.html");
  assert.deepEqual(anfrage("/werke/anfrage.php"), { datei: "b/werke/anfrage.php" });
  for (const w of ["reentry", "stellenfeld", "formen-der-zeit"]) if (existsSync(new URL(`werke/${w}/index.html`, root))) assert.deepEqual(anfrage(`/werke/${w}/`), { datei: `werke/${w}/index.html` });
});

test("Anfrage: PHP ohne Fehler, Daten vom Deploy ausgenommen, keine Mail an fremde Adressen", () => {
  const php = lies("b/werke/anfrage.php");
  assert.match(php, /const EMPFAENGER = 'info@ornament\.cloud'/);
  assert.equal((php.match(/@mail\(/g) || []).length, 1, "genau ein Mailversand");
  assert.match(php, /@mail\(EMPFAENGER,/);
  assert.match(lies("tools/hostpoint/ausschluss.txt"), /^b\/werke\/anfragen\/$/m);
  assert.match(lies(".gitignore"), /^b\/werke\/anfragen\/$/m);
  try { execFileSync("php", ["-l", "b/werke/anfrage.php"], { cwd: new URL(".", root), stdio: "pipe" }); } catch (e) { if (e.code !== "ENOENT") throw e; }
});

test("Erfassen (6. Dezember 2026): Entwürfe bleiben unsichtbar, erfasste Werke nicht auch noch unter /art/", () => {
  const w = { ...daten.werke[0], slug: "probe", muster: false };
  assert.equal(verkaufsWerke({ ...daten, werke: [{ ...w, status: "entwurf" }] }).length, 0);
  assert.equal(verkaufsWerke({ ...daten, werke: [{ ...w, status: "verfuegbar" }] }).length, 1);
  assert.match(lies("tools/build-art.mjs"), /werke: daten\.werke\.filter\(\(w\) => !w\.erfasst\)/);
});

test("Erfassen: Seite noindex, nicht in der Sitemap, kein Werk namens «erfassen»", () => {
  const html = lies("b/werke/erfassen/index.html");
  assert.match(html, /<meta name="robots" content="noindex/);
  assert.match(html, /\/b\/erfassen\.js\?v=/);
  assert.ok(!lies("sitemap.xml").includes("/werke/erfassen/"));
  assert.ok(!lies("b/werke/index.html").includes("/werke/erfassen/"));
  assert.match(lies("b/werke/anfrage.php"), /\$slug !== 'erfassen'/);
  assert.match(lies(".github/workflows/neubau-zuletzt.yml"), /src\/art\/werke\.json/);
  assert.equal(lies("b/erfassen.js"), lies("src/b/erfassen.js"));
});
