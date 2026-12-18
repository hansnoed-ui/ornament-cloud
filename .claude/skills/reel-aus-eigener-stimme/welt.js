'use strict';
// Brücke zu den Bildern von ornament.world: jede Szene läuft in eigener Leinwand (360×300 bei D=3 wie am Handy),
// ohne Grund, und wird weich ausgeblendet ins Reel gelegt. Etiketten der Welt aus (das Reel hat eigene Tafeln).
const WELT = {}; let WMASK = null, WTMP = null;
function weltBauen(ids, opt = {}) { const LX = window.LX; LX.etikett = () => {}; LX.ruhig = false; LX.setze('dunkel');
  const leer = document.createElement('canvas'); leer.width = 1080; leer.height = 900;
  for (const id of ids) { const S = LX.szenen.find(s => s.id === id); if (!S) throw new Error('Weltbild fehlt: ' + id);
    const o = opt[id] || {}, cv = document.createElement('canvas'); cv.width = 1080; cv.height = 900;
    const K = { W: 360, H: 300, D: 3, seite: o.seite || 14, oben: o.oben || 6, unten: o.unten || 0, cv, ctx: cv.getContext('2d'), grund: leer };
    LX.K = K; const inst = S.neu(K); inst.bauen(); WELT[id] = { K, inst, cv, t0: null }; }
  WMASK = document.createElement('canvas'); WMASK.width = 1080; WMASK.height = 900; const m = WMASK.getContext('2d');
  m.translate(-3000, 0); m.shadowColor = '#000'; m.shadowBlur = 44; m.shadowOffsetX = 3000; m.fillStyle = "#000"; m.fillRect(44, 44, 992, 812);
  WTMP = document.createElement('canvas'); WTMP.width = 1080; WTMP.height = 900; }
// zeichnet Weltbild id zur Ortszeit tl (Sekunden seit Szenenbeginn) mit Deckkraft a; y = obere Kante, s = Massstab
function welt(ctx, id, tl, a, y = 300, s = 1) { const w = WELT[id]; if (!w) return; const LX = window.LX, c = w.K.ctx; LX.K = w.K;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.shadowBlur = 0; c.clearRect(0, 0, 1080, 900);
  c.setTransform(3, 0, 0, 3, 0, 0); c.save(); w.inst.bild(Math.max(0, tl) + 1); c.restore();
  if (a <= .004) return;
  const x = WTMP.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, 1080, 900); x.drawImage(w.cv, 0, 0);
  x.globalCompositeOperation = 'destination-in'; x.drawImage(WMASK, 0, 0);
  ctx.save(); ctx.globalAlpha = a; ctx.drawImage(WTMP, 540 - 540 * s, y + 450 - 450 * s, 1080 * s, 900 * s); ctx.restore(); }
// Grund wie auf ornament.world: fast schwarz, warmes Licht oben links, feines Korn
let WGRUND = null;
function weltGrund(ctx) { if (!WGRUND) WGRUND = window.LX.grund(1080, 1350, 1); ctx.drawImage(WGRUND, 0, 0); }
