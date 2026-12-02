// ornament.cloud Epsilon – Scroll-Bewegung der Bildregie (2. Dezember 2026, Christian: «Keine scrolling effekte?»).
// Jede Szene ([data-szene]) bekommt --p: 0, wenn sie unten ins Bild kommt, 0,5 in der Mitte, 1, wenn sie oben hinausgeht.
// Die Ruhestellung bei 0,5 ist die Komposition, die ohne Skript und ohne Bewegung (prefers-reduced-motion) steht.
// Nur die Lupe bei Hochrendern rechnet selbst: ein Fenster gleitet vom ganzen Print in den Spitzenkragen, der Rahmen im
// kleinen Bild zeigt dasselbe Fenster.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const szenen = [...document.querySelectorAll('[data-szene]')];
  if (!szenen.length) return;
  document.documentElement.classList.add('bewegt');
  const lupe = document.querySelector('.lupe');
  const ganz = lupe && lupe.querySelector('.gross .ganz');
  const spitze = lupe && lupe.querySelector('.gross .spitze');
  const rahmen = lupe && lupe.querySelector('.rahmen');
  // Fenster in Bruchteilen des Prints: Anfang (ganzer Kopf, 2:1 aus der Mitte) und Ende (Spitzenkragen wie kopf-spitze)
  const A = { x: 0, y: 0.25, w: 1 }, E = { x: 0.30, y: 0.80, w: 0.32 };
  const glatt = t => { t = Math.min(Math.max(t, 0), 1); return t * t * (3 - 2 * t); };
  let geplant = false;

  function rechnen() {
    geplant = false;
    const vh = innerHeight;
    for (const el of szenen) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > 2 * vh) continue;
      const p = Math.min(Math.max((vh - r.top) / (vh + r.height), 0), 1);
      el.style.setProperty('--p', p.toFixed(4));
      if (el === lupe && ganz) {
        // Zoom zwischen p = 0,25 und 0,6, danach steht der Kragen scharf
        const z = glatt((p - 0.25) / 0.35);
        const x = A.x + (E.x - A.x) * z, y = A.y + (E.y - A.y) * z, w = A.w + (E.w - A.w) * z;
        ganz.style.transform = `scale(${(1 / w).toFixed(4)}) translate(${(-x * 100).toFixed(3)}%, ${(-y * 100).toFixed(3)}%)`;
        spitze.style.opacity = glatt((z - 0.85) / 0.15).toFixed(3);
        if (rahmen) {
          rahmen.style.left = `${x * 100}%`; rahmen.style.top = `${y * 100}%`;
          rahmen.style.width = `${w * 100}%`; rahmen.style.height = `${w * 50}%`;
        }
      }
    }
  }
  const anstossen = () => { if (!geplant) { geplant = true; requestAnimationFrame(rechnen); } };
  addEventListener('scroll', anstossen, { passive: true });
  addEventListener('resize', anstossen);
  rechnen();
})();
