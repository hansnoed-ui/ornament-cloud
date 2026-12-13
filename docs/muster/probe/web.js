// web.js PORT – Werkzeug Webstuhl: Bildschirmfotos (Handy, breit, Kleider), Löcher tippen und ziehen, Vorlagen, Leeren, Bild mitnehmen, Rechenzeit
const { chromium, devices } = require('playwright');
(async () => { const port = process.argv[2], b = await chromium.launch({ args: ['--disable-gpu'] });
  const auf = async (opt, kleid) => { const cx = await b.newContext({ locale: 'de-CH', ...opt }), p = await cx.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('con', m.text()); });
    await p.goto(`http://127.0.0.1:${port}/index.html`); await p.waitForTimeout(1500); if (kleid) { await p.click(`.kleid button[data-kleid="${kleid}"]`); await p.waitForTimeout(500); }
    await p.click('.schiene button[data-ziel="weben"]'); await p.waitForTimeout(1600); return [cx, p]; };
  const loecher = p => p.evaluate(() => WS.K.reduce((n, r) => n + r.reduce((a, c) => a + c, 0), 0));
  // Handy mit Berührung
  let [cx, p] = await auf({ ...devices['Pixel 7'] });
  await p.waitForTimeout(1500); await p.screenshot({ path: 'bilder/web_1.png' }); console.log('Start: Löcher', await loecher(p), 'Reihen', await p.evaluate(() => WS.n));
  await p.waitForTimeout(9000); await p.screenshot({ path: 'bilder/web_2.png' }); console.log('nach 9 s: Reihen', await p.evaluate(() => WS.n), 'ms', await p.evaluate(() => window.__ms.toFixed(1)), 'Stufe', await p.evaluate(() => window.__stufe));
  const box = await p.locator('#karte').boundingBox(), z = (box.width - 26 * box.width / 390) / 12, kl = 26 * box.width / 390, ort = (r, c) => [box.x + kl + (c + .5) * z, box.y + (r + .5) * z];
  const vor = await loecher(p), y0 = await p.evaluate(() => scrollY); let [x, y] = ort(0, 0); const war = await p.evaluate(() => WS.K[0][0]); await p.touchscreen.tap(x, y); await p.waitForTimeout(200);
  console.log('Tipp auf Karte 1, Stelle 1:', war, '→', await p.evaluate(() => WS.K[0][0]), 'Löcher', vor, '→', await loecher(p));
  // ziehen mit dem Finger über Karte 6 (CDP-Berührung), die Seite darf dabei nicht scrollen
  const s = await cx.newCDPSession(p), tp = (typ, x, y) => s.send('Input.dispatchTouchEvent', { type: typ, touchPoints: typ === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  await p.evaluate(() => WS.vorlage('leer')); [x, y] = ort(5, 0); await tp('touchStart', x, y); for (let c = 0; c < 12; c++) { const [a, d] = ort(5 + c * .4, c); await tp('touchMove', a, d); await p.waitForTimeout(30); } await tp('touchEnd'); await p.waitForTimeout(300);
  console.log('Zug schräg über das Feld: Löcher', await loecher(p), 'Seite verschoben um', (await p.evaluate(() => scrollY)) - y0); await p.waitForTimeout(4500); await p.screenshot({ path: 'bilder/web_3.png' });
  for (const v of ['koeper', 'leinwand', 'raute']) { await p.tap(`[data-vorlage="${v}"]`); await p.waitForTimeout(200); console.log(v, 'Löcher', await loecher(p)); }
  await p.tap('[data-vorlage="koeper"]'); await p.waitForTimeout(13000); await p.screenshot({ path: 'bilder/web_4.png' });
  await p.tap('#leer3'); await p.waitForTimeout(300); console.log('Leeren:', await loecher(p), '|', await p.textContent('#stand3'));
  await p.tap('[data-vorlage="raute"]'); const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }).catch(() => null), p.tap('#mit3')]); if (dl) { await dl.saveAs('bilder/web_export.png'); console.log('Export', dl.suggestedFilename(), '|', await p.textContent('#stand3')); } else console.log('Export: kein Download |', await p.textContent('#stand3'));
  await cx.close();
  // gedrosselt
  [cx, p] = await auf({ viewport: { width: 390, height: 844 } }); const d = await cx.newCDPSession(p); await d.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await p.waitForTimeout(6000); console.log('Drossel 4: ms', await p.evaluate(() => window.__ms.toFixed(1)), 'Stufe', await p.evaluate(() => window.__stufe)); await cx.close();
  // Flieder am Handy, Nachtblau breit, ruhige Fassung
  [cx, p] = await auf({ viewport: { width: 390, height: 844 } }, 'hell'); await p.waitForTimeout(7000); await p.screenshot({ path: 'bilder/web_hell.png' }); await cx.close();
  [cx, p] = await auf({ viewport: { width: 1440, height: 900 } }, 'dunkel'); await p.waitForTimeout(7000); await p.screenshot({ path: 'bilder/web_breit.png' }); console.log('breit ms', await p.evaluate(() => window.__ms.toFixed(1))); await cx.close();
  [cx, p] = await auf({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); await p.waitForTimeout(2500); await p.screenshot({ path: 'bilder/web_ruhig.png' }); console.log('ruhig: Reihen', await p.evaluate(() => WS.n)); await cx.close();
  await b.close(); })();
