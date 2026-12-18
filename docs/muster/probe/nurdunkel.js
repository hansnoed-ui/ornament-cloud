// nurdunkel.js PORT – nur die dunkle Fassung: kein Schalter, eine gespeicherte Wahl «hell» wird nicht gelesen; Anfang und Station 1 ohne Christians Zitate
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--disable-gpu'] }), cx = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'de-CH' }), p = await cx.newPage(); const F = []; p.on('pageerror', e => F.push(e.message));
  await cx.addInitScript(() => { try { localStorage.setItem('ornament-thema', 'hell'); } catch (e) {} });
  await p.goto(`http://127.0.0.1:${process.argv[2]}/muster/`); await p.waitForTimeout(1800);
  console.log('Kleid', await p.evaluate(() => document.documentElement.dataset.kleid), '| Grund', await p.evaluate(() => getComputedStyle(document.body).backgroundColor), '| Schalter', await p.locator('button.thema').count(), '| Zitate Christian', await p.locator('blockquote.stimme').count(), '| Randwahl oben bei', await p.evaluate(() => Math.round(document.querySelector('.randwahl').getBoundingClientRect().top)));
  await p.screenshot({ path: 'bilder/nd_0.png' }); await p.evaluate(() => document.querySelector('.lesarten').scrollIntoView({ block: 'center' })); await p.waitForTimeout(900); await p.screenshot({ path: 'bilder/nd_1.png' });
  await p.click('.schiene button[data-ziel="hand"]'); await p.waitForTimeout(1500); await p.evaluate(() => scrollBy(0, 330)); await p.waitForTimeout(900); await p.screenshot({ path: 'bilder/nd_2.png' });
  await p.click('.schiene button[data-ziel="sehen"]'); await p.waitForTimeout(1800); await p.tap('.randwahl button[data-lesart="code"]'); await p.waitForTimeout(1200); await p.screenshot({ path: 'bilder/nd_3.png' });
  console.log('Fehler', F.length, F.slice(0, 3)); await b.close(); })();
