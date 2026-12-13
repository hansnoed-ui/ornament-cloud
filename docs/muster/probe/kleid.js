// kleid.js PORT kleid breite hoehe y… – Bildschirmfotos in einem Kleid (reel, hell, dunkel)
const { chromium } = require('playwright'); const [,, port, kleid, bw, bh, ...ys] = process.argv;
(async () => { const b = await chromium.launch({ args: ['--disable-gpu'] }), cx = await b.newContext({ viewport: { width: +bw, height: +bh }, deviceScaleFactor: 1, locale: 'de-CH' }), p = await cx.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('con', m.text()); });
  await p.goto(`http://127.0.0.1:${port}/index.html`); await p.waitForTimeout(1500); await p.click(`.kleid button[data-kleid="${kleid}"]`); await p.waitForTimeout(1500);
  const h = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  for (const y of ys) { await p.evaluate(v => scrollTo(0, v), Math.round(+y * h)); await p.waitForTimeout(1400); await p.screenshot({ path: `bilder/k_${kleid}_${bw}_${(+y).toFixed(3)}.png` }); }
  console.log(kleid, bw, 'ms', await p.evaluate(() => window.__ms.toFixed(1))); await b.close(); })();
