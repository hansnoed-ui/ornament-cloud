// wachs.js PORT – Werkzeug Wachstum: Bildschirmfotos (Start, Vorlagen der Reihe nach, erloschen, gleichmässig), Regler, Neu säen, Bild mitnehmen, Rechenzeit
const { chromium, devices } = require('playwright');
(async () => { const port = process.argv[2], b = await chromium.launch({ args: ['--disable-gpu'] });
  const auf = async (opt, kleid) => { const cx = await b.newContext({ locale: 'de-CH', ...opt }), p = await cx.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('con', m.text()); });
    await p.goto(`http://127.0.0.1:${port}/index.html`); await p.waitForTimeout(1500); if (kleid) { await p.click(`.kleid button[data-kleid="${kleid}"]`); await p.waitForTimeout(500); }
    await p.click('.schiene button[data-ziel="wachsen"]'); await p.waitForTimeout(1600); return [cx, p]; };
  const stand = async (p, n) => { await p.screenshot({ path: `bilder/wa_${n}.png` }); console.log(n, '| F', await p.evaluate(() => WA.F), 'k', await p.evaluate(() => WA.k), '| Lage', await p.evaluate(() => WA.lage()), '| ms', await p.evaluate(() => window.__ms.toFixed(1)), 'Stufe', await p.evaluate(() => window.__stufe), '|', await p.textContent('#stand4')); };
  let [cx, p] = await auf({ ...devices['Pixel 7'] }); await p.waitForTimeout(2500); await stand(p, '1_start'); await p.waitForTimeout(12000); await stand(p, '2_flecken');
  await p.tap('[data-wachs="54,130"]'); await p.waitForTimeout(14000); await stand(p, '3_streifen');
  await p.tap('[data-wachs="46,126"]'); await p.waitForTimeout(14000); await stand(p, '4_labyrinth');
  const setz = async (id, v) => { await p.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]); };
  // Regler statt Knopf: von Labyrinth zu den Zahlen der Flecken und zurück zu denen der Streifen; das Feld bleibt stehen
  await setz('zuf', 30); await setz('abb', 122); await p.waitForTimeout(14000); await stand(p, '5_regler_zu_flecken'); await setz('zuf', 54); await setz('abb', 130); await p.waitForTimeout(14000); await stand(p, '6_regler_zu_streifen');
  await setz('abb', 134); await p.waitForTimeout(12000); await stand(p, '7_abbau_hoch'); await setz('abb', 96); await setz('zuf', 50); await p.waitForTimeout(12000); await stand(p, '8_abbau_tief');
  await p.tap('[data-wachs="46,126"]'); await p.waitForTimeout(12000); await stand(p, '9_labyrinth_neu');
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }).catch(() => null), p.tap('#mit4')]); if (dl) { await dl.saveAs('bilder/wa_export.png'); console.log('Export', dl.suggestedFilename()); } else console.log('Export: kein Download |', await p.textContent('#stand4'));
  // Regler mit dem Finger ziehen: die Seite bleibt stehen?
  const y0 = await p.evaluate(() => scrollY), box = await p.locator('#zuf').boundingBox(), s = await cx.newCDPSession(p), tp = (typ, x, y) => s.send('Input.dispatchTouchEvent', { type: typ, touchPoints: typ === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const vor = await p.inputValue('#zuf'); await tp('touchStart', box.x + box.width * .66, box.y + box.height / 2); for (let k = 1; k <= 10; k++) { await tp('touchMove', box.x + box.width * (.66 - k * .04), box.y + box.height / 2); await p.waitForTimeout(30); } await tp('touchEnd'); await p.waitForTimeout(300);
  console.log('Regler gezogen: Zufuhr', vor, '→', await p.inputValue('#zuf'), '| Seite verschoben um', (await p.evaluate(() => scrollY)) - y0); await cx.close();
  [cx, p] = await auf({ viewport: { width: 390, height: 844 } }); const d = await cx.newCDPSession(p); await d.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await p.waitForTimeout(8000); console.log('Drossel 4: ms', await p.evaluate(() => window.__ms.toFixed(1)), 'Stufe', await p.evaluate(() => window.__stufe)); await d.send('Emulation.setCPUThrottlingRate', { rate: 6 }); await p.waitForTimeout(6000); console.log('Drossel 6: ms', await p.evaluate(() => window.__ms.toFixed(1)), 'Stufe', await p.evaluate(() => window.__stufe)); await cx.close();
  [cx, p] = await auf({ viewport: { width: 390, height: 844 } }, 'hell'); await p.waitForTimeout(12000); await p.screenshot({ path: 'bilder/wa_hell.png' }); await cx.close();
  [cx, p] = await auf({ viewport: { width: 1440, height: 900 } }, 'dunkel'); await p.waitForTimeout(12000); await p.screenshot({ path: 'bilder/wa_breit.png' }); console.log('breit ms', await p.evaluate(() => window.__ms.toFixed(1))); await cx.close();
  [cx, p] = await auf({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); await p.waitForTimeout(2500); await p.screenshot({ path: 'bilder/wa_ruhig.png' }); console.log('ruhig: Lage', await p.evaluate(() => WA.lage())); await cx.close();
  await b.close(); })();
