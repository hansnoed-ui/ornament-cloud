const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--disable-gpu'] });
  for (const [n, opt, hell] of [['handy', { ...devices['Pixel 7'] }, false], ['hell', { viewport: { width: 390, height: 844 } }, true], ['breit', { viewport: { width: 1440, height: 900 } }, false]]) { const cx = await b.newContext({ locale: 'de-CH', ...opt }), p = await cx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto(`http://127.0.0.1:${process.argv[2]}/index.html`); await p.waitForTimeout(1500); if (hell) await p.click('button.thema');
    for (const l of ['code', 'geste']) { await p.click(`.randwahl button[data-lesart="${l}"]`); for (const z of n === 'breit' ? ['markt'] : ['auftakt', 'weben', 'wachsen']) { await p.click(`.schiene button[data-ziel="${z}"]`); await p.waitForTimeout(z === 'wachsen' ? 6000 : 2600); await p.screenshot({ path: `bilder/l2_${n}_${l}_${z}.png` }); } }
    console.log(n, 'ms', await p.evaluate(() => window.__ms.toFixed(1))); await cx.close(); }
  await b.close(); })();
