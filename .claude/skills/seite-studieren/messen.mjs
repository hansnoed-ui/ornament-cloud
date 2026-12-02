// Seite studieren: Scroll-Szenen messen.
// Aufruf: NODE_PATH=$(npm root -g) node .claude/skills/seite-studieren/messen.mjs <url> [ordner] [--breite 390] [--schritte 24]
// Scrollt mit echtem Mausrad, macht je Schritt ein Bild und schreibt messung.json:
// erkannte Skripte (Lenis, GSAP, three.js …) und alle Elemente, die sich beim Scrollen verändern.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const opt = (name, std) => { const i = args.indexOf(name); if (i < 0) return std; const v = args[i + 1]; args.splice(i, 2); return v; };
const breite = Number(opt('--breite', 1440));
const schritte = Number(opt('--schritte', 24));
const [url, ordner = 'studie'] = args;
if (!url) { console.error('Adresse fehlt: node messen.mjs <url> [ordner] [--breite 390]'); process.exit(2); }
mkdirSync(ordner, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: breite, height: breite < 600 ? 844 : 900 }, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => page.waitForLoadState('load'));
await page.waitForTimeout(1500);

const skripte = await page.evaluate(() => {
  const w = window, h = document.documentElement;
  const st = w.ScrollTrigger?.getAll?.() ?? [];
  return {
    lenis: !!(w.lenis || h.classList.contains('lenis')),
    lenisOptionen: w.lenis?.options ? Object.fromEntries(Object.entries(w.lenis.options).filter(([, v]) => typeof v !== 'function' && typeof v !== 'object')) : null,
    gsap: w.gsap?.version ?? null,
    scrollTrigger: st.map(t => ({ start: t.start, end: t.end, pin: !!t.pin, scrub: t.vars?.scrub ?? null, ziel: t.trigger?.className || t.trigger?.tagName || null })),
    locomotive: !!document.querySelector('[data-scroll-container]'),
    three: w.THREE?.REVISION ?? null,
    leinwaende: [...document.querySelectorAll('canvas')].map(c => ({ b: c.width, h: c.height })),
    framer: !!document.querySelector('[data-framer-name]'),
    scrollTimeline: [...document.styleSheets].some(s => { try { return [...s.cssRules].some(r => /animation-timeline/.test(r.cssText)); } catch { return false; } }),
    seitenhoehe: h.scrollHeight, fensterhoehe: innerHeight,
  };
});

// Zustand sichtbarer Elemente erfassen (begrenzt, damit grosse Seiten handhabbar bleiben)
const erfassen = () => page.evaluate(() => {
  const els = [...document.querySelectorAll('body *')].slice(0, 4000);
  const aus = {};
  els.forEach((el, i) => {
    if (!el.dataset.studieId) el.dataset.studieId = String(i);
    const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return;
    aus[el.dataset.studieId] = {
      t: cs.transform, o: cs.opacity, c: cs.clipPath, f: cs.filter, pos: cs.position,
      y: Math.round(r.top + scrollY), top: Math.round(r.top), x: Math.round(r.left), b: Math.round(r.width), h: Math.round(r.height),
    };
  });
  return { scrollY: Math.round(scrollY), aus };
});

const verlauf = [];
const max = skripte.seitenhoehe - skripte.fensterhoehe;
const schritt = Math.max(100, Math.ceil(max / schritte));
await page.mouse.move(breite / 2, 400);
for (let i = 0; i <= schritte; i++) {
  verlauf.push(await erfassen());
  await page.screenshot({ path: join(ordner, `${String(i).padStart(2, '0')}-${breite}px-y${verlauf.at(-1).scrollY}.png`) });
  if (verlauf.at(-1).scrollY >= max - 2 && i > 0) break;
  await page.mouse.wheel(0, schritt);
  await page.waitForTimeout(700);
}

// Elemente finden, die sich mit dem Scrollen verändern
const beschreiben = id => page.evaluate(id => {
  const el = document.querySelector(`[data-studie-id="${id}"]`); if (!el) return null;
  const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 3).join('.') : '';
  return { tag: el.tagName.toLowerCase(), klasse: cls, name: el.getAttribute('data-framer-name') || el.id || null, text: (el.textContent || '').trim().slice(0, 60) };
}, id);

const ids = Object.keys(verlauf[0].aus);
const bewegt = [];
for (const id of ids) {
  const reihe = verlauf.map(v => ({ scrollY: v.scrollY, ...v.aus[id] })).filter(z => z.t !== undefined);
  if (reihe.length < 2) continue;
  const felder = ['t', 'o', 'c', 'f'];
  const aendert = felder.filter(f => new Set(reihe.map(z => z[f])).size > 1);
  // angeheftet: Bildschirmlage bleibt gleich, obwohl gescrollt wird (über mindestens 3 Schritte)
  let angeheftet = 0;
  for (let i = 1; i < reihe.length; i++) if (reihe[i].scrollY !== reihe[i - 1].scrollY && Math.abs(reihe[i].top - reihe[i - 1].top) < 2 && reihe[i].pos !== 'fixed') angeheftet++;
  if (!aendert.length && angeheftet < 3) continue;
  const aktiv = reihe.filter((z, i) => i > 0 && felder.some(f => z[f] !== reihe[i - 1][f]));
  bewegt.push({
    id, ...(await beschreiben(id)),
    aendert, angeheftetSchritte: angeheftet || undefined,
    scrollbereich: aktiv.length ? [aktiv[0].scrollY, aktiv.at(-1).scrollY] : null,
    verlauf: reihe.map(z => ({ y: z.scrollY, top: z.top, ...(aendert.includes('t') && { t: z.t }), ...(aendert.includes('o') && { o: z.o }), ...(aendert.includes('c') && { c: z.c }), ...(aendert.includes('f') && { f: z.f }) })),
  });
  if (bewegt.length >= 60) break;
}

writeFileSync(join(ordner, 'messung.json'), JSON.stringify({ url, breite, skripte, schritt, bewegt }, null, 1));
console.log(`Skripte: ${JSON.stringify({ lenis: skripte.lenis, gsap: skripte.gsap, scrollTrigger: skripte.scrollTrigger.length, three: skripte.three, framer: skripte.framer, scrollTimeline: skripte.scrollTimeline })}`);
console.log(`${verlauf.length} Bilder, ${bewegt.length} bewegte Elemente → ${join(ordner, 'messung.json')}`);
await browser.close();
