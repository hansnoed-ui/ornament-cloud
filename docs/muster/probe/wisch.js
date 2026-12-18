// wisch.js URL [name] – Handy mit Berührung (Pixel 7): scrollt ein Wisch mit dem Finger die Seite? Unten (Text) und oben (Bild).
const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--disable-gpu'] }), cx = await b.newContext({ ...devices['Pixel 7'], locale: 'de-CH' }), p = await cx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(process.argv[2]); await p.waitForTimeout(2500); const s = await cx.newCDPSession(p);
  const lage = () => p.evaluate(() => { const r = document.getElementById('rolle'); return 'Seite ' + Math.round(scrollY) + (r ? ', Rollbereich ' + Math.round(r.scrollTop) : ''); });
  const t = async (type, y) => s.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 200, y }] });
  const wisch = async (von, bis) => { await t('touchStart', von); for (let y = von; y >= bis; y -= 20) { await t('touchMove', y); await p.waitForTimeout(16); } await t('touchEnd'); await p.waitForTimeout(700); };
  console.log('vorher:', await lage()); await wisch(760, 360); console.log('Wisch unten (Text):', await lage()); await wisch(380, 60); console.log('Wisch oben (Bild):', await lage());
  if (process.argv[3]) await p.screenshot({ path: 'bilder/' + process.argv[3] + '.png' });
  await b.close(); })();
