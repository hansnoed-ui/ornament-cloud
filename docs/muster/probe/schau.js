// schau.js PORT AUSGABE breite hoehe [throttle] y1 y2 … – Bildschirmfotos der Probe an Scrollstellen (Anteil der Seitenhöhe) und Rechenzeit
const { chromium } = require('playwright');
const [,, port, out, bw, bh, thr, ...ys] = process.argv;
(async () => { const b = await chromium.launch({ args: ['--disable-gpu'] }); const cx = await b.newContext({ viewport: { width: +bw, height: +bh }, deviceScaleFactor: 1, locale: 'de-CH' }); const p = await cx.newPage();
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('con', m.text()); });
  if (+thr > 1) { const s = await cx.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate: +thr }); }
  await p.goto(`http://127.0.0.1:${port}/index.html`); await p.waitForTimeout(3200);
  const h = await p.evaluate(() => document.getElementById('rolle').scrollHeight - innerHeight); console.log('höhe', h);
  for (const y of ys) { await p.evaluate(v => { document.getElementById('rolle').scrollTop = v; }, Math.round(+y * h)); await p.waitForTimeout(1500);
    const m = await p.evaluate(() => [window.__ms.toFixed(1), window.__pt, document.getElementById('licht').width, document.getElementById('licht').height]); console.log(y, 'ms', m.join(' '));
    await p.screenshot({ path: `${out}/s_${bw}_${(+y).toFixed(2)}.png` }); }
  await b.close(); })();
