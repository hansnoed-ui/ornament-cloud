// test.js PORT – Regler, Export, Rechenlast mit gedrosseltem Prozessor (Handy), breiter Schirm
const { chromium } = require('playwright');
(async () => { const port = process.argv[2], b = await chromium.launch({ args: ['--disable-gpu'] });
  // Handy, Prozessor 4-fach und 6-fach gedrosselt
  for (const rate of [4, 6]) { const cx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, locale: 'de-CH', acceptDownloads: true }), p = await cx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
    const s = await cx.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate }); await p.goto(`http://127.0.0.1:${port}/index.html`); await p.waitForTimeout(3000);
    const h = await p.evaluate(() => document.getElementById('rolle').scrollHeight - innerHeight); const ms = [];
    for (const y of [0, .2, .46, .7, .97]) { await p.evaluate(v => { document.getElementById('rolle').scrollTop = v; }, Math.round(y * h)); await p.waitForTimeout(1800); ms.push(await p.evaluate(() => window.__ms.toFixed(1) + '/' + window.__stufe)); }
    console.log('Drossel', rate, 'ms je Bild', ms.join(' '));
    if (rate === 4) { await p.evaluate(v => { document.getElementById('rolle').scrollTop = v; }, Math.round(.97 * h)); await p.fill('#abw', '0'); await p.waitForTimeout(900); await p.screenshot({ path: 'bilder/w_000.png' });
      await p.fill('#abw', '45'); await p.waitForTimeout(900); await p.screenshot({ path: 'bilder/w_045.png' }); await p.fill('#abw', '100'); await p.waitForTimeout(900); await p.screenshot({ path: 'bilder/w_100.png' });
      await p.fill('#abw', '28'); const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click('#mit')]); await dl.saveAs('bilder/export.png'); console.log('Export', dl.suggestedFilename(), await p.textContent('#stand')); }
    await cx.close(); }
  const cx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'de-CH' }), p = await cx.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto(`http://127.0.0.1:${port}/index.html`); await p.waitForTimeout(3000);
  const h = await p.evaluate(() => document.getElementById('rolle').scrollHeight - innerHeight);
  for (const y of [0, .36, .46, .56, .7, .97]) { await p.evaluate(v => { document.getElementById('rolle').scrollTop = v; }, Math.round(y * h)); await p.waitForTimeout(1500); await p.screenshot({ path: `bilder/d_${y.toFixed(2)}.png` }); }
  console.log('breit ms', await p.evaluate(() => [window.__ms.toFixed(1), document.getElementById('licht').width, document.getElementById('licht').height].join(' ')));
  await b.close(); })();
