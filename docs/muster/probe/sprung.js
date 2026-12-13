// sprung.js PORT – landet ein Sprung über die Schiene richtig? (Bilder laden erst beim Näherkommen; ohne Masse verschiebt sich die Seite)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--disable-gpu'] }), p = await b.newPage({ viewport: { width: 390, height: 844 } }); await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.goto(`http://127.0.0.1:${process.argv[2]}/index.html`); await p.waitForTimeout(1200);
  for (const z of ['werkzeug', 'wandern', 'sehen', 'wachsen', 'weben', 'welt', 'hand']) { await p.click(`.schiene button[data-ziel="${z}"]`); await p.waitForTimeout(400); const a = await p.evaluate(z => Math.round(document.getElementById(z).getBoundingClientRect().top), z); await p.waitForTimeout(2500); const c = await p.evaluate(z => Math.round(document.getElementById(z).getBoundingClientRect().top), z); console.log(z, 'oben bei', a, 'nach dem Laden', c); }
  await b.close(); })();
