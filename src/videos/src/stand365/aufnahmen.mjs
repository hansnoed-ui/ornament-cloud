// Nimmt die Bilder der Website /365 für «Stand 365» auf: Sand mit Zeichen, sieben Drucke, Suche. Schreibt nach public/stand365/.
// Vorher: cd 365 && python3 -m http.server 8766. Dann: NODE_PATH=$(npm root -g) node src/stand365/aufnahmen.mjs
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const ZIEL = fileURLToPath(new URL("../../public/stand365", import.meta.url));
const ZEICHEN = [
  [[0.12, 0.86], [0.16, 0.5], [0.36, 0.22], [0.64, 0.2], [0.8, 0.4], [0.7, 0.6], [0.5, 0.58], [0.46, 0.42]],
  [[0.3, 0.9], [0.52, 0.8], [0.86, 0.84]],
];
/* Glatte Linie durch die Punkte (Catmull-Rom), wie eine ruhige Hand */
function glatt(p, n) {
  const r = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t;
      r.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
    }
  }
  r.push(p.at(-1));
  return r;
}
(async () => {
  mkdirSync(ZIEL, { recursive: true });
  const b = await chromium.launch();
  const seite = async (hash, height = 640) => {
    const p = await (await b.newContext({ viewport: { width: 360, height }, deviceScaleFactor: 3, colorScheme: "light" })).newPage();
    await p.goto(`http://localhost:8766/${hash}`);
    await p.waitForTimeout(2500);
    return p;
  };
  const zeichne = async (p, n, nachher) => {
    const k = await p.locator("#feldstoff").boundingBox();
    for (const s of ZEICHEN) {
      const weg = glatt(s, n).map(([x, y]) => [180 + (x - 0.5) * 270, k.y + 370 + (y - 0.5) * 270]);
      await p.mouse.move(...weg[0]); await p.mouse.down();
      for (const q of weg) { await p.mouse.move(...q, { steps: 2 }); await p.waitForTimeout(12); if (nachher) await nachher(); }
      await p.mouse.up();
    }
  };
  const sand = async () => {
    const p = await seite("#start");
    await p.addStyleTag({ content: ".kopf,#weg,.sand>:not(canvas),.fuss{visibility:hidden!important}" });
    let n = 0;
    const bild = () => p.screenshot({ path: `${ZIEL}/sand-${String(n++).padStart(3, "0")}.jpg`, type: "jpeg", quality: 92, clip: { x: 0, y: 52, width: 360, height: 588 } });
    await bild(); await zeichne(p, 12, bild); await p.waitForTimeout(1200); await bild();
    console.log("Sand:", n, "Bilder");
  };
  const druck = async (tor) => {
    const p = await seite("#start");
    await zeichne(p, 8); await p.waitForTimeout(800);
    await p.locator("#weg button", { hasText: /Weiter|gefällt/ }).last().click(); await p.waitForTimeout(700);
    await p.locator("button.tor").nth(tor).click();
    for (let i = 0; i < 4; i++) {
      await p.waitForTimeout(3500);
      await p.evaluate("document.querySelector('#weg').style.visibility = 'hidden'");
      await p.screenshot({ path: `${ZIEL}/druck-${tor}${i}.png`, clip: { x: 0, y: 52, width: 360, height: 588 } });
      await p.evaluate("document.querySelector('#weg').style.visibility = ''");
      await p.locator("[data-tat=anders]").click();
    }
  };
  const suche = async () => {
    const p = await seite("#finden", 760);
    await p.addStyleTag({ content: "input::-webkit-search-cancel-button{display:none} input:focus{outline:0!important}" });
    const feld = p.locator("input").first(), text = "5 Minuten ohne Papier";
    for (let i = 0; i <= text.length; i++) {
      await feld.fill(text.slice(0, i)); await p.waitForTimeout(450);
      await p.screenshot({ path: `${ZIEL}/suche-${String(i).padStart(2, "0")}.png`, clip: { x: 0, y: 225, width: 360, height: 430 } });
    }
  };
  await Promise.all([sand(), druck(0), druck(1), suche()]);
  await b.close();
})();
