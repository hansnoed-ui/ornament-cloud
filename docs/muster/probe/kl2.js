// kl2.js PORT – ein Beleg und die Tafel in Flieder (Handy) und dunkel (breit)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--disable-gpu'] });
  for (const [kleid, w, h] of [['hell', 390, 844], ['dunkel', 1440, 900]]) { const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto(`http://127.0.0.1:${process.argv[2]}/index.html`); await p.waitForTimeout(1500); await p.click(`.kleid button[data-kleid="${kleid}"]`); await p.waitForTimeout(800);
    await p.evaluate(() => { const f = document.querySelectorAll('figure.beleg')[1]; scrollTo(0, scrollY + f.getBoundingClientRect().top - innerHeight * .5); }); await p.waitForTimeout(1600); await p.screenshot({ path: `bilder/kl_${kleid}_beleg.png` });
    await p.evaluate(() => { const r = document.getElementById('welt').getBoundingClientRect(), f = [...document.querySelectorAll('figure.stueck[data-halt]')].pop().getBoundingClientRect(); const lr = scrollY + f.bottom, ende = scrollY + r.bottom - innerHeight; scrollTo(0, lr + (ende - lr) * .95 - 300); }); await p.waitForTimeout(1800); await p.screenshot({ path: `bilder/kl_${kleid}_tafel.png` }); await p.close(); }
  await b.close(); })();
