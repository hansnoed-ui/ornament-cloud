// ornament.cloud Epsilon – Scroll-Flug (2. Dezember 2026).
// Scrollen spult einen Film aus Einzelbildern (flug/g/NNN.webp für Rechner, flug/k/ für Telefone; gerechnet mit
// tools/epsilon/flug.py). Jedes Kapitel der Seite (data-kapitel) hat seinen Bildbereich aus flug/flug.json; wo der Text
// steht, steht der Film. Prinzip nach scroll-world (oso95, MIT): Scrollen treibt nur die Zeit, vor und zurück.
// Geladen wird grob zuerst (jedes 8. Bild), dann immer feiner; gezeichnet wird das nächste schon geladene Bild.
// Ohne Bewegung (prefers-reduced-motion) springt die Bühne je Kapitel auf ein ruhiges Bild, ohne Spulen.
(() => {
  const flug = document.getElementById('flug');
  if (!flug || !window.fetch) return;
  const leinwand = flug.querySelector('.leinwand');
  const ctx = leinwand.getContext('2d');
  if (!ctx) return;
  const nrFeld = flug.querySelector('.kapitelname .nr');
  const nameFeld = flug.querySelector('.kapitelname .name');
  const rahmen = flug.querySelector('.leinwand-rahmen');
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const klein = matchMedia('(max-width: 899px)');
  const telefon = matchMedia('(hover: none) and (pointer: coarse)').matches || klein.matches;
  const ordner = telefon ? 'k' : 'g';
  const NAMEN = { auftakt: 'Auftakt', formen: 'Formen', theorie: 'Theorie', stimme: 'Meine Stimme', hochrendern: 'Hochrendern' };

  fetch('flug/flug.json?v=1').then(r => r.json()).then(start).catch(() => {});

  function start(daten) {
    const anzahl = daten.bilder;
    const bereich = {};
    for (const k of daten.kapitel) bereich[k.name] = k;
    const kapitel = [...flug.querySelectorAll('[data-kapitel]')].filter(el => bereich[el.dataset.kapitel]);
    const bilder = new Array(anzahl).fill(null);
    flug.classList.add('an');

    // Reihenfolge: grob nach fein, damit früh überall etwas zu sehen ist
    const reihe = [];
    const gesehen = new Set();
    for (const schritt of [16, 8, 4, 2, 1]) for (let i = 0; i < anzahl; i += schritt) if (!gesehen.has(i)) { gesehen.add(i); reihe.push(i); }
    // ohne Bewegung reichen die Ruhebilder je Kapitel
    const ruhebild = name => { const b = bereich[name]; return name === 'auftakt' ? b.von : b.bis; };
    const liste = ruhig ? daten.kapitel.map(k => ruhebild(k.name)) : reihe;
    let zeiger = 0;
    const lade = () => {
      if (zeiger >= liste.length) return;
      const i = liste[zeiger++];
      const img = new Image();
      img.decoding = 'async';
      img.src = `flug/${ordner}/${String(i).padStart(3, '0')}.webp?v=1`;
      const fertig = () => { bilder[i] = img; lade(); };
      (img.decode ? img.decode() : new Promise((ok, nein) => { img.onload = ok; img.onerror = nein; })).then(fertig, lade);
    };
    for (let k = 0; k < 6; k++) lade();

    function naechstes(i) {
      if (bilder[i]) return bilder[i];
      for (let d = 1; d < anzahl; d++) {
        if (i - d >= 0 && bilder[i - d]) return bilder[i - d];
        if (i + d < anzahl && bilder[i + d]) return bilder[i + d];
      }
      return null;
    }

    // Grösse der Leinwand: Pixel des Geräts, höchstens so gross wie die Bilder
    const groesse = () => {
      const px = Math.round(rahmen.clientWidth * Math.min(devicePixelRatio || 1, 2));
      const n = Math.min(px, daten.groessen[ordner] * 1.5) | 0;
      if (leinwand.width !== n) { leinwand.width = leinwand.height = n; gezeichnet = null; }
    };

    let ziel = 0, aktuell = 0, gezeichnet = null, jetzt = null;
    function messen() {
      const vh = innerHeight;
      // Messpunkt: Mitte des freien Bereichs (am Telefon unter der Bühne)
      const oben = klein.matches ? flug.querySelector('.buehne').getBoundingClientRect().bottom : 0;
      const punkt = oben + (vh - oben) * 0.5;
      let el = kapitel[0], p = 0;
      for (const k of kapitel) {
        const r = k.getBoundingClientRect();
        if (r.top <= punkt) { el = k; p = (punkt - r.top) / Math.max(r.height * 0.8, 1); }
      }
      p = Math.min(Math.max(p, 0), 1);
      const b = bereich[el.dataset.kapitel];
      ziel = ruhig ? ruhebild(el.dataset.kapitel) : b.von + p * (b.bis - b.von);
      if (el !== jetzt) {
        if (jetzt) jetzt.classList.remove('jetzt');
        el.classList.add('jetzt');
        jetzt = el;
        nrFeld.textContent = el.dataset.nr || '00';
        nameFeld.textContent = NAMEN[el.dataset.kapitel] || '';
      }
      rahmen.style.setProperty('--p', (ziel / (anzahl - 1)).toFixed(4));
    }

    function zeichne() {
      aktuell = ruhig ? ziel : aktuell + (ziel - aktuell) * 0.22;
      if (Math.abs(ziel - aktuell) < 0.02) aktuell = ziel;
      const i = Math.round(aktuell);
      const img = naechstes(i);
      if (img && img !== gezeichnet) {
        ctx.drawImage(img, 0, 0, leinwand.width, leinwand.height);
        gezeichnet = img;
      }
      if (aktuell !== ziel) requestAnimationFrame(zeichne); else laeuft = false;
    }
    let laeuft = false;
    const anstossen = () => { messen(); if (!laeuft) { laeuft = true; requestAnimationFrame(zeichne); } };

    addEventListener('scroll', anstossen, { passive: true });
    addEventListener('resize', () => { groesse(); anstossen(); });
    groesse();
    anstossen();
    // solange noch geladen wird, auch ohne Scrollen nachzeichnen
    const nach = setInterval(() => { if (zeiger >= liste.length) clearInterval(nach); anstossen(); }, 400);
  }
})();
