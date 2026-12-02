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

  // ------------------------------------------------------------------ Kamera über «Kopf pink» (Theorie, Stimme, Hochrendern)
  // Ein Fenster (Mitte cx, cy und Breite w als Bruchteil des Prints) gleitet zwischen Haltepunkten; das Bild ist 2400 px
  // gross, darum wird es auch am Telefon kaum über seine eigene Auflösung hinaus vergrössert (Christian: am Handy
  // «funzt nicht so recht», vorher waren kleine Ausschnitte bis fünffach aufgeblasen).
  function fenster(punkte, p) {
    let i = 0;
    while (i < punkte.length - 2 && p > punkte[i + 1].p) i++;
    const a = punkte[i], b = punkte[i + 1], t = glatt((p - a.p) / (b.p - a.p));
    return { cx: mix(a.cx, b.cx, t), cy: mix(a.cy, b.cy, t), w: Math.exp(mix(Math.log(a.w), Math.log(b.w), t)) };
  }
  function kamera(el, f) {
    const k = $(el, '.kamera'), img = k && $(k, 'img');
    if (!img) return null;
    const W = k.clientWidth, H = k.clientHeight;
    const masstab = Math.min(W, H) / (f.w * 1000);        // w gilt für die kürzere Seite; Bild ist im CSS 1000 px breit
    const tx = W / 2 - f.cx * 1000 * masstab, ty = H / 2 - f.cy * 1000 * masstab;
    setze(img, `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${masstab.toFixed(4)})`);
    const bw = W / (masstab * 1000), bh = H / (masstab * 1000);
    return { x: f.cx - bw / 2, y: f.cy - bh / 2, w: bw, h: bh };
  }
  // Theorie: vom linken Auge zum rechten, dann zurück auf beide Augen
  const THEORIE = [
    { p: 0, cx: 0.37, cy: 0.415, w: 0.2 }, { p: 0.2, cx: 0.37, cy: 0.415, w: 0.22 },
    { p: 0.55, cx: 0.6, cy: 0.42, w: 0.22 }, { p: 0.9, cx: 0.48, cy: 0.44, w: 0.6 }, { p: 1, cx: 0.48, cy: 0.44, w: 0.62 },
  ];
  // Stimme: der Mund ganz nah, dann zurück zu den pinken Ringen links
  const STIMME = [
    { p: 0, cx: 0.485, cy: 0.64, w: 0.19 }, { p: 0.3, cx: 0.485, cy: 0.64, w: 0.22 },
    { p: 0.75, cx: 0.16, cy: 0.56, w: 0.4 }, { p: 1, cx: 0.13, cy: 0.6, w: 0.44 },
  ];
  // Hochrendern: der ganze Kopf, dann hinein in den Spitzenkragen
  const LUPE = [
    { p: 0, cx: 0.5, cy: 0.5, w: 1 }, { p: 0.18, cx: 0.5, cy: 0.5, w: 1 },
    { p: 0.8, cx: 0.46, cy: 0.88, w: 0.3 }, { p: 1, cx: 0.46, cy: 0.88, w: 0.3 },
  ];
  const theorie = (el, p) => kamera(el, fenster(THEORIE, p));
  const stimme = (el, p) => kamera(el, fenster(STIMME, p));
  function lupe(el, p) {
    const r = kamera(el, fenster(LUPE, p));
    const ra = $(el, '.rahmen');
    if (r && ra) {
      const x0 = klemm(r.x), y0 = klemm(r.y), x1 = klemm(r.x + r.w), y1 = klemm(r.y + r.h);
      ra.style.left = `${x0 * 100}%`; ra.style.top = `${y0 * 100}%`;
      ra.style.width = `${(x1 - x0) * 100}%`; ra.style.height = `${(y1 - y0) * 100}%`;
    }
    setze($(el, '.klein'), `translate3d(0, ${mix(30, 0, ab(p, 0, 0.15)).toFixed(1)}vh, 0)`);
  }

  // ------------------------------------------------------------------ Schluss: das Fenster in Form des rosa Teils öffnet sich
  function schluss(el, p) {
    const m = $(el, '.fenster-maske');
    const e = ab(p, 0.08, 0.85);
    const s = mix(1, 9, e * e);
    if (m) {
      setze(m, `translate(-50%, -50%) rotate(${mix(-18, 0, e).toFixed(2)}deg) scale(${s.toFixed(3)})`);
      // der Kopf ist von Anfang an ganz im Fenster zu sehen und wächst mit, bis er den Schirm füllt
      const img = $(m, 'img');
      const k0 = img && img.offsetWidth ? (m.offsetWidth * 1.25) / img.offsetWidth : 0.3;
      const k = mix(k0, 1, e);
      setze(img, `translate(-50%, -50%) scale(${(k / s).toFixed(4)}) rotate(${mix(18, 0, e).toFixed(2)}deg) translate3d(0, ${mix(-4, 0, e).toFixed(2)}%, 0)`);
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
