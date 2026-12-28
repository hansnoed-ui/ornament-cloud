/* «Von der Bewegung zum Symbol» (28.12.2026): Schiene und Lichtbild. Lichtkern makeLK aus /muster/licht.js, Szenen aus szenen.js.
   Die Bindung der Szenen an das Scrollen folgt /prozesse/prozesse.js. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Schiene ---------- */
  var teile = [].slice.call(document.querySelectorAll('[data-szene]'));
  var schiene = $('schiene'), marken = teile.map(function (t) {
    var b = document.createElement('button'); b.type = 'button'; b.dataset.ziel = t.id; b.textContent = t.dataset.kurz;
    b.setAttribute('aria-label', t.querySelector('h1, h2').textContent);
    b.addEventListener('click', function () { t.scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth', block: 'start' }); });
    schiene.appendChild(b); return b;
  });

  /* ---------- Lichtbild ---------- */
  var cv = $('licht'), o = cv.getContext('2d'), buehne = $('buehne');
  var hx = function (h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; };
  // Kleid «dunkel» der Musterseite: Nachtblau, Tinte hell, Licht im Blau des Neubaus, goldene Linien warm
  var KLEID = { papier: hx('#121b30'), tinte: hx('#eeeae2'), licht: hx('#9fb8ff'), gold: [1, .8, .5], kg: .85, hof: .95 };
  var LK = null, BW = 0, BH = 0, breit = false, stufe = 0, zaehl = 0, rest = 12, BUDGET = [330000, 215000, 140000, 95000];
  function gross(neu) {
    var cw = buehne.clientWidth, ch = buehne.clientHeight; if (LK && neu !== true && cw === BW && Math.abs(ch - BH) < 60) return; BW = cw; BH = ch;
    var s = Math.min(1, Math.sqrt(BUDGET[stufe] / (cw * ch))), W = Math.round(cw * s), H = Math.round(ch * s); breit = innerWidth >= 900 && innerWidth > innerHeight * 1.1;
    cv.width = W; cv.height = H; LK = makeLK(W, H, breit ? .7 : .5, .5, KLEID); rest = 12;
  }
  gross(true); addEventListener('resize', gross);
  var t0 = performance.now(), zuletzt = 0, ys = -1, ort = ''; window.__ms = 0;
  // Zum Prüfen: ?t=12 hält die Zeit an
  var fest = /[?&]t=([\d.]+)/.exec(location.search); fest = fest ? +fest[1] : null;
  function bild(jetzt) {
    requestAnimationFrame(bild); if (document.hidden || jetzt - zuletzt < 31) return;
    if (ruhig) { if (scrollY !== ys) { ys = scrollY; rest = 10; } if (rest <= 0) return; rest--; }
    zuletzt = jetzt; var a = performance.now(), t = fest != null ? fest : ruhig ? 7 : (jetzt - t0) / 1000, vh = innerHeight, mid = vh * (breit ? .5 : .66), band = vh * (breit ? .28 : .2);
    var G = teile.map(function (e, i) { var r = e.getBoundingClientRect(), ein = i === 0 ? 1 : sstep(r.top - band, r.top + band, mid), aus = i === teile.length - 1 ? 0 : sstep(r.bottom - band, r.bottom + band, mid);
      return { n: +e.dataset.szene, w: ein * (1 - aus), q: clamp((mid - r.top) / Math.max(1, r.height)) }; });
    var dec = 0, sum = 0; G.forEach(function (g) { dec += g.w * SZENEN[g.n].dec; sum += g.w; }); LK.decay(sum ? dec / sum : .74);
    G.forEach(function (g) { if (g.w <= .004) return; var sz = SZENEN[g.n]; LK.useCam(sz.kam(LK, g.q, t)); sz.mal(LK, g.q, g.w, t); });
    LK.finish(o); window.__ms = window.__ms * .9 + (performance.now() - a) * .1;
    // Rechnet das Gerät zu langsam, sinkt die Auflösung eine Stufe (nie wieder hinauf, damit es nicht pendelt)
    if (++zaehl > 24 && window.__ms > 27 && stufe < BUDGET.length - 1) { stufe++; zaehl = 0; window.__ms = 12; gross(true); }
    var best = G[0]; G.forEach(function (g) { if (g.w > best.w) best = g; }); var hier = teile[G.indexOf(best)].id;
    if (hier !== ort) { ort = hier; marken.forEach(function (b) { b.setAttribute('aria-current', b.dataset.ziel === ort ? 'true' : 'false'); }); }
  }
  requestAnimationFrame(bild);
})();
