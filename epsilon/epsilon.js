// ornament.cloud Epsilon – Scroll-Szenen aus zwei Prints (2. Dezember 2026; Christian: «Keine scrolling effekte?»,
// dann «noch viel zu wenig Bewegung»). Jede Szene ([data-szene]) ist mehrere Bildschirme hoch, ihr Inhalt bleibt stehen,
// und p läuft von 0 (Szene erreicht den oberen Rand) bis 1 (Szene verlässt ihn). Nur Bildregie mit den Prints selbst:
// verschieben, drehen, vergrössern, maskieren. Ohne Skript oder mit prefers-reduced-motion steht die ruhige Komposition.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const szenen = [...document.querySelectorAll('[data-szene]')];
  if (!szenen.length) return;
  document.documentElement.classList.add('bewegt');

  const klemm = (t, a = 0, b = 1) => Math.min(Math.max(t, a), b);
  const glatt = t => { t = klemm(t); return t * t * (3 - 2 * t); };
  const ab = (p, von, bis) => glatt((p - von) / (bis - von));     // weicher Abschnitt von→bis
  const mix = (a, b, t) => a + (b - a) * t;
  const $ = (el, sel) => el.querySelector(sel);
  const setze = (el, tf) => { if (el) el.style.transform = tf; };

  // ------------------------------------------------------------------ Kopf: der Print bricht auf
  const TEILE = {
    'teil-gross': { x: 40, y: -30, r: 16, s: 1.35 },
    'teil-links': { x: -46, y: 6, r: -28, s: 1.25 },
    'teil-klein': { x: -30, y: 46, r: 64, s: 1.6 },
    'teil-rosa': { x: 14, y: 52, r: -48, s: 2.1 },
  };
  function kopf(el, p) {
    const e = ab(p, 0.06, 0.8);
    for (const [name, b] of Object.entries(TEILE)) {
      // leichtes Atmen schon am Anfang, damit sofort etwas geschieht
      const atem = Math.sin(p * 9 + b.r) * 0.6 * (1 - e);
      setze($(el, '.' + name), `translate3d(${(b.x * e + atem).toFixed(2)}vw, ${(b.y * e).toFixed(2)}vh, 0) rotate(${(b.r * e).toFixed(2)}deg) scale(${mix(1, b.s, e).toFixed(3)})`);
    }
    const druck = $(el, '.druck');
    setze(druck, `translate(-50%, -50%) scale(${mix(1, 1.08, e).toFixed(3)})`);
    el.style.setProperty('--titel', mix(0.35, 1, ab(p, 0.1, 0.75)).toFixed(3));
  }

  // ------------------------------------------------------------------ Formen: das Teil fliegt ein und dreht sich ein
  function formen(el, p) {
    const e = ab(p, 0, 0.55), n = ab(p, 0.55, 1);
    const x = mix(-95, 0, e), y = mix(30, 0, e) - 18 * n, r = mix(-120, 0, e) + 14 * n, s = mix(2.6, 1, e) * mix(1, 0.82, n);
    setze($(el, 'img'), `translate3d(${x.toFixed(2)}vw, ${y.toFixed(2)}vh, 0) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(3)})`);
  }

  // ------------------------------------------------------------------ Theorie: Kamerafahrt durch die Augen, dann Band
  function theorie(el, p) {
    const img = $(el, 'img');
    if (!img || !img.naturalWidth) return;
    const vw = el.clientWidth, vh = el.clientHeight, verh = img.naturalWidth / img.naturalHeight;
    const hGross = Math.min(vh * 0.62, img.naturalHeight * 2.4), hBand = vw / verh;   // erst gross, am Ende ein Band
    const z = ab(p, 0.62, 0.92);
    const h = mix(hGross, hBand, z), w = h * verh;
    const fahrt = ab(p, 0.02, 0.62);
    const x = mix(mix(0, vw - w, fahrt), 0, z);
    const y = -h / 2 + mix(Math.sin(p * 7) * vh * 0.04, 0, z);
    img.style.height = h.toFixed(1) + 'px';
    setze(img, `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`);
  }

  // ------------------------------------------------------------------ Stimme: der Mund aus der Nähe, die Ringe drehen sich auf
  function stimme(el, p) {
    const e = ab(p, 0, 0.6), n = ab(p, 0.6, 1);
    const sm = mix(3, 1, e), ym = mix(0, 4, e) - 10 * n;
    setze($(el, '.mund'), `translate(-50%, -50%) translate3d(${mix(0, -6, e).toFixed(2)}vw, ${ym.toFixed(2)}vh, 0) scale(${sm.toFixed(3)})`);
    const rr = mix(-90, 0, ab(p, 0.1, 0.7)) + 8 * n, xr = mix(60, 10, ab(p, 0.05, 0.6)), yr = mix(30, 0, e) - 14 * n;
    setze($(el, '.ringe'), `translate(-50%, -50%) translate3d(${xr.toFixed(2)}vw, ${yr.toFixed(2)}vh, 0) rotate(${rr.toFixed(2)}deg)`);
  }

  // ------------------------------------------------------------------ Hochrendern: Fahrt vom ganzen Kopf in den Kragen
  const A = { x: 0, y: 0.25, w: 1 }, E = { x: 0.30, y: 0.80, w: 0.32 };
  function lupe(el, p) {
    const z = ab(p, 0.12, 0.78);
    const x = mix(A.x, E.x, z), y = mix(A.y, E.y, z), w = mix(A.w, E.w, z);
    setze($(el, '.ganz'), `scale(${(1 / w).toFixed(4)}) translate(${(-x * 100).toFixed(3)}%, ${(-y * 100).toFixed(3)}%)`);
    const sp = $(el, '.spitze'); if (sp) sp.style.opacity = glatt((z - 0.85) / 0.15).toFixed(3);
    const ra = $(el, '.rahmen');
    if (ra) { ra.style.left = `${x * 100}%`; ra.style.top = `${y * 100}%`; ra.style.width = `${w * 100}%`; ra.style.height = `${w * 50}%`; }
    const k = $(el, '.klein');
    setze(k, `translate3d(0, ${mix(30, 0, ab(p, 0, 0.2)).toFixed(1)}vh, 0)`);
  }

  // ------------------------------------------------------------------ Schluss: das Fenster in Form des rosa Teils öffnet sich
  function schluss(el, p) {
    const m = $(el, '.fenster-maske');
    const e = ab(p, 0.08, 0.85);
    const s = mix(1, 9, e * e);
    if (m) {
      setze(m, `translate(-50%, -50%) rotate(${mix(-18, 0, e).toFixed(2)}deg) scale(${s.toFixed(3)})`);
      const y = mix(18, 0, ab(p, 0, 0.6));
      setze($(m, 'img'), `translate(-50%, -50%) scale(${(1 / s).toFixed(4)}) rotate(${mix(18, 0, e).toFixed(2)}deg) translate3d(0, ${y.toFixed(2)}%, 0)`);
    }
    setze($(el, '.teil-schluss'), `translate3d(${mix(0, 40, e).toFixed(1)}vw, ${mix(0, -70, e).toFixed(1)}vh, 0) rotate(${mix(0, 160, e).toFixed(1)}deg)`);
  }

  const art = el => el.classList.contains('buehne-kopf') ? kopf : $(el, '.bild') ? formen : $(el, '.band') ? theorie
    : $(el, '.paar') ? stimme : $(el, '.lupe') ? lupe : $(el, '.schluss') ? schluss : null;
  const liste = szenen.map(el => ({ el, f: art(el) })).filter(s => s.f);

  let geplant = false;
  function rechnen() {
    geplant = false;
    const vh = innerHeight;
    for (const { el, f } of liste) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > 2 * vh) continue;
      const p = klemm(-r.top / Math.max(r.height - vh, 1));
      f(el, p);
    }
  }
  const anstossen = () => { if (!geplant) { geplant = true; requestAnimationFrame(rechnen); } };
  addEventListener('scroll', anstossen, { passive: true });
  addEventListener('resize', anstossen);
  addEventListener('load', anstossen);
  document.querySelectorAll('.szene img').forEach(i => i.addEventListener('load', anstossen));
  rechnen();
})();
