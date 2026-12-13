// sicht.js PORT – Werkzeug «Was sieht die Maschine?»: Start, mit dem Finger zeichnen (Dreieck, Quadrat, Kreuz), gezielt und zufällig stören, Störung weg, Leeren, Bild mitnehmen
const { chromium, devices } = require('playwright');
(async () => { const port = process.argv[2], b = await chromium.launch({ args: ['--disable-gpu'] });
  const auf = async (opt, kleid) => { const cx = await b.newContext({ locale: 'de-CH', ...opt }), p = await cx.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('con', m.text()); });
    await p.goto(`http://127.0.0.1:${port}/index.html`); await p.waitForTimeout(1500); if (kleid) { await p.click(`.kleid button[data-kleid="${kleid}"]`); await p.waitForTimeout(500); }
    await p.click('.schiene button[data-ziel="sehen"]'); await p.waitForTimeout(1600); return [cx, p]; };
  const sag = async (p, n) => { await p.waitForTimeout(700); await p.screenshot({ path: `bilder/ms_${n}.png` }); console.log(n, '|', await p.textContent('#urteil'), '|', await p.evaluate(() => MS.W.map(w => w.toFixed(2)).join(' ')), '| ms', await p.evaluate(() => window.__ms.toFixed(1))); };
  let [cx, p] = await auf({ ...devices['Pixel 7'] }); await sag(p, '1_start');
  const s = await cx.newCDPSession(p), tp = (typ, x, y) => s.send('Input.dispatchTouchEvent', { type: typ, touchPoints: typ === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const box = await p.locator('#blick').boundingBox(), P = (u, v) => [box.x + box.width * (u + 1) / 2, box.y + box.height * (v + 1) / 2];
  const zug = async E => { let [x, y] = P(...E[0]); await tp('touchStart', x, y); for (let k = 1; k < E.length; k++) for (let i = 1; i <= 8; i++) { [x, y] = P(E[k - 1][0] + (E[k][0] - E[k - 1][0]) * i / 8, E[k - 1][1] + (E[k][1] - E[k - 1][1]) * i / 8); await tp('touchMove', x, y); await p.waitForTimeout(12); } await tp('touchEnd'); await p.waitForTimeout(150); };
  const y0 = await p.evaluate(() => scrollY);
  await p.tap('#leer5'); await sag(p, '2_leer'); await zug([[0, -.6], [.55, .5], [-.5, .45], [0, -.6]]); console.log('Seite verschoben um', (await p.evaluate(() => scrollY)) - y0); await sag(p, '3_dreieck');
  let n = 0; while (n < 30 && (await p.evaluate(() => MS.sieht === MS.ohne))) { await p.tap('#gez'); n++; } await sag(p, '4_dreieck_gezielt'); console.log('  gezielt: Störpunkte bis zum Kippen', await p.evaluate(() => MS.nStoer));
  await p.tap('#ruh'); n = 0; while (n < 40 && (await p.evaluate(() => MS.sieht === MS.ohne))) { await p.tap('#zfs'); n++; } await sag(p, '5_dreieck_zufall'); console.log('  zufällig: Störpunkte bis zum Kippen', await p.evaluate(() => MS.nStoer));
  await p.tap('#leer5'); await zug([[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5], [-.5, -.5]]); await sag(p, '6_quadrat');
  await p.tap('#leer5'); await zug([[-.6, 0], [.6, .05]]); await zug([[0, -.6], [.03, .6]]); await sag(p, '7_kreuz'); await p.tap('#leer5'); await zug([[-.5, -.5], [.5, .5]]); await zug([[.5, -.5], [-.5, .5]]); await sag(p, '8_kreuz_liegend');
  await p.tap('#leer5'); for (const y of [-.4, 0, .4]) await zug([[-.6, y], [.6, y + .04]]); await sag(p, '9_streifen'); await p.tap('#leer5'); await zug([[-.7, .3], [-.35, -.3], [0, .3], [.35, -.3], [.7, .3]]); await sag(p, '10_zickzack');
  await p.tap('#leer5'); for (let k = 0; k < 8; k++) await p.tap('#zfs'); await sag(p, '11_nur_rauschen');
  await p.tap('#leer5'); await zug([[0, -.6], [.55, .5], [-.5, .45], [0, -.6]]); for (let k = 0; k < 3; k++) await p.tap('#gez');
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }).catch(() => null), p.tap('#mit5')]); if (dl) { await dl.saveAs('bilder/ms_export.png'); console.log('Export', dl.suggestedFilename()); } else console.log('Export: kein Download |', await p.textContent('#stand5')); await cx.close();
  [cx, p] = await auf({ viewport: { width: 390, height: 844 } }); const d = await cx.newCDPSession(p); await d.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await p.waitForTimeout(6000); console.log('Drossel 4: ms', await p.evaluate(() => window.__ms.toFixed(1)), 'Stufe', await p.evaluate(() => window.__stufe)); await cx.close();
  [cx, p] = await auf({ viewport: { width: 390, height: 844 } }, 'hell'); for (let k = 0; k < 4; k++) await p.click('#gez'); await p.waitForTimeout(900); await p.screenshot({ path: 'bilder/ms_hell.png' }); await p.evaluate(() => scrollBy(0, 260)); await p.waitForTimeout(700); await p.screenshot({ path: 'bilder/ms_hell2.png' }); await cx.close();
  [cx, p] = await auf({ viewport: { width: 1440, height: 900 } }, 'dunkel'); for (let k = 0; k < 4; k++) await p.click('#gez'); await p.waitForTimeout(900); await p.screenshot({ path: 'bilder/ms_breit.png' }); console.log('breit ms', await p.evaluate(() => window.__ms.toFixed(1))); await cx.close();
  await b.close(); })();
