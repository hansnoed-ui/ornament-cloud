// welt.js PORT – Station 9 am Handy: Bildschirmfotos an fünf Halten, an Tafel und Faden und an den Belegen der anderen Stationen; dazu, wo das Motiv im Bild steht
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--disable-gpu'] }), p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('con', m.text()); });
  await p.goto(`http://127.0.0.1:${process.argv[2]}/index.html`); await p.waitForTimeout(2500);
  const geh = async (name, fn) => { await p.evaluate(fn); await p.waitForTimeout(1500); await p.screenshot({ path: `bilder/welt_${name}.png` }); };
  const N = await p.evaluate(() => document.querySelectorAll('figure.stueck[data-halt]').length); console.log('halte', N);
  for (const k of [0, 9, 14, 16, N - 1]) { await p.evaluate(k => { const f = document.querySelectorAll('figure.stueck[data-halt]')[k], r = f.getBoundingClientRect(); scrollTo(0, scrollY + r.top - innerHeight * .56); }, k); await p.waitForTimeout(1500); await p.screenshot({ path: `bilder/welt_h${String(k + 1).padStart(2, '0')}.png` }); }
  const ende = await p.evaluate(() => { const r = document.getElementById('welt').getBoundingClientRect(); return scrollY + r.bottom - innerHeight; });
  const lr = await p.evaluate(() => { const f = [...document.querySelectorAll('figure.stueck[data-halt]')].pop().getBoundingClientRect(); return scrollY + f.bottom; });
  let i = 0; for (const u of [.3, .6, .95]) { await p.evaluate(v => scrollTo(0, v), Math.round(lr + (ende - lr) * u - 300)); await p.waitForTimeout(1500); await p.screenshot({ path: `bilder/welt_t${++i}.png` }); }
  const B = await p.evaluate(() => document.querySelectorAll('figure.beleg').length);
  for (let k = 0; k < B; k++) { await p.evaluate(k => { const f = document.querySelectorAll('figure.beleg')[k]; f.querySelector('img').loading = 'eager'; scrollTo(0, scrollY + f.getBoundingClientRect().top - innerHeight * .5); }, k); await p.waitForTimeout(1500); await p.screenshot({ path: `bilder/beleg_${k + 1}.png` }); }
  console.log('belege', B, 'kaputt', await p.evaluate(async () => { for (const i of document.images) i.loading = 'eager'; await new Promise(r => setTimeout(r, 2500)); return [...document.images].filter(i => !i.naturalWidth).map(i => i.getAttribute('src')); }));
  console.log('ms', await p.evaluate(() => window.__ms.toFixed(1))); await b.close(); })();
