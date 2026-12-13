// spur.js PORT – Werkzeug Spur am Handy: Feld sichtbar, Strich mit dem Finger, Regeln, Leeren, Export; Seite scrollt daneben weiter
const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--disable-gpu'] }), cx = await b.newContext({ ...devices['Pixel 7'], locale: 'de-CH', acceptDownloads: true }), p = await cx.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('con', m.text()); });
  await p.goto(`http://127.0.0.1:${process.argv[2]}/index.html`); await p.waitForTimeout(2000); await p.click('.schiene button[data-ziel="spur"]'); await p.waitForTimeout(1600);
  const r = await p.evaluate(() => { const r = document.getElementById('feld').getBoundingClientRect(); return [r.left, r.top, r.width, r.height, innerHeight, Math.round(scrollY)]; }); console.log('Feld', r.map(Math.round).join(' '));
  await p.screenshot({ path: 'bilder/spur_0.png' }); const s = await cx.newCDPSession(p);
  const t = async (type, x, y) => s.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await p.click('#leer'); await t('touchStart', r[0] + r[2] * .55, r[1] + r[3] * .9); for (let k = 1; k <= 14; k++) { await t('touchMove', r[0] + r[2] * (.55 + .3 * Math.sin(k / 14 * 3)), r[1] + r[3] * (.9 - .75 * k / 14)); await p.waitForTimeout(16); } await t('touchEnd'); await p.waitForTimeout(900);
  console.log('nach Strich: Striche', await p.evaluate(() => SP.striche.length + ' Punkte ' + SP.striche.reduce((n, P) => n + P.length, 0)), 'Seite', await p.evaluate(() => Math.round(scrollY)) === r[5] ? 'steht' : 'ist gescrollt');
  await p.screenshot({ path: 'bilder/spur_1.png' });
  for (const g of ['verschieben', 'spiegeln', 'drehen']) { await p.click(`[data-regel="${g}"]`); await p.waitForTimeout(700); await p.screenshot({ path: `bilder/spur_${g}.png` }); }
  await p.click('[data-regel="alles"]'); const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click('#mit2')]); await dl.saveAs('bilder/spur_export.png'); console.log('Export', dl.suggestedFilename());
  await t('touchStart', 380, 700); for (let y = 700; y >= 400; y -= 20) { await t('touchMove', 380, y); await p.waitForTimeout(16); } await t('touchEnd'); await p.waitForTimeout(600); console.log('Wisch neben dem Feld: Seite', await p.evaluate(() => Math.round(scrollY)), '(vorher', r[5] + ')');
  await b.close(); })();
