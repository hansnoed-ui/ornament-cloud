'use strict';
// Reel 23 «Was ein Muster festhält» – Spektakel-Fassung: eine Linie aus Licht im Raum. Stimme und Untertitel von Fassung 2.
// Fläche (p4m-Kacheln) → Wendel (Zeit) → Mahlangu-Wand → Körper, der fährt → Staub, Bahnen, Wurzeln (Kngwarreye) → Torusknoten (Gell) → Feed → Knoten, dieselbe Stelle.
const CX = 540;
// Sätze statt Cues: lange Sätze sind je nach Sprache in zwei Cues geteilt
const SATZ = []; window.CUES.forEach((c, i) => { if (i === 0 || /[.!?»]\s*$/.test(window.CUES[i - 1][2])) SATZ.push([]); SATZ[SATZ.length - 1].push(c); });
if (SATZ.length !== 19) throw new Error('Sätze: ' + SATZ.length);
const at = (k, j = 0) => SATZ[k][Math.min(j, SATZ[k].length - 1)][0], to = k => SATZ[k][SATZ[k].length - 1][1];
const TX = window.TX;
const PA = window.PARAS, LAST = window.CUES[window.CUES.length - 1][1];
const T = {
  schmuck: at(1), flaeche: at(2), tut: at(3), ordnet: at(4),
  mah: at(5), farbig: at(5, 1), y91: at(6), wand: at(7),
  kng: at(8), streif: at(9), wurz: at(10), taus: at(11), gell: at(12), folgt: at(13),
  kraft: at(14), haelt: at(15), feed: at(16), wandern: at(17), anders: at(18),
};
const E = { flaeche: to(2), wand: to(7), folgt: to(13), feed: to(16) };

// Farben im Lichtpuffer (linear)
const GOLD = [1.0, .72, .38], WEISS = [1, .93, .82], ROT = [1.0, .12, .05], BLAU = [.32, .5, 1.0], ASCHE = [.55, .5, .45];
const MRED = [1, .1, .04], MBLUE = [.12, .28, 1], MGELB = [1, .78, .08], MGRUEN = [.12, .75, .3], OCKER = [.95, .5, .18], ERDE = [.8, .3, .12];
const EXP = 1.5;
const TAU = Math.PI * 2;
const easeS = u => u * u * (3 - 2 * u);
// Kamerafahrt aus Stützen [Zeit, CK]: zwischen zwei Stützen weich überblendet
function camSeq(t, keys) { if (t <= keys[0][0]) return keys[0][1]; for (let k = 1; k < keys.length; k++) if (t <= keys[k][0]) { const [t0, a] = keys[k - 1], [t1, b] = keys[k]; return LK.lerpCK(a, b, easeS((t - t0) / (t1 - t0))); } return keys[keys.length - 1][1]; }

// ===== Geometrie =====
const CELL = 120, NC = 14; let KS = [];             // Kachelfläche: Segmente [x0,z0,x1,z1,Abstand zur Mitte]
let WD = [], WC = [];                               // Mahlangu-Wand: Punkte [x,y,Farbe,Feld?,Ordnung], Konturen [x0,y0,x1,y1,Ordnung]
let DUST = [], BANDS = [], ROOTS = [];              // Kngwarreye
const KP = 3, KQ = 7, KR = 400, Kr = 150, KN = 1400; let KNOT = [];   // Torusknoten (3,7)

function build() {
  // --- p4m-Kacheln: Raute, achtstrahliger Stern, Kreise an den Knoten
  const h = (NC - 1) / 2 * CELL;
  const add = (x0, z0, x1, z1) => KS.push([x0, z0, x1, z1, Math.hypot((x0 + x1) / 2, (z0 + z1) / 2)]);
  for (let j = 0; j < NC; j++) for (let i = 0; i < NC; i++) { const cx = i * CELL - h, cz = j * CELL - h;
    const d = [[cx + 54, cz], [cx, cz + 54], [cx - 54, cz], [cx, cz - 54]]; for (let k = 0; k < 4; k++) add(...d[k], ...d[(k + 1) % 4]);
    const st = []; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, r = k % 2 ? 18 : 42; st.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); }
    for (let k = 0; k < 16; k++) add(...st[k], ...st[(k + 1) % 16]); }
  for (let j = 0; j <= NC; j++) for (let i = 0; i <= NC; i++) { const nx = i * CELL - h - CELL / 2, nz = j * CELL - h - CELL / 2;
    for (let k = 0; k < 12; k++) { const a0 = k / 12 * TAU, a1 = (k + 1) / 12 * TAU; add(nx + Math.cos(a0) * 34, nz + Math.sin(a0) * 34, nx + Math.cos(a1) * 34, nz + Math.sin(a1) * 34); } }
  // --- Mahlangu-Wand: drei Felder, gestufter Giebel, Raute, Winkelband; Konturen bleiben dunkel
  const U = 46, PW = 8, x00 = -12 * U, y00 = -7 * U, pal = [[MRED, MBLUE, MGELB], [MGELB, MGRUEN, MRED], [MBLUE, MRED, MGRUEN]];
  const polys = [];
  for (let p = 0; p < 3; p++) { const ox = p * PW, P = (pts) => pts.map(([x, y]) => [x00 + (ox + x) * U, y00 + y * U]);
    polys.push({ c: pal[p][0], pts: P([[1, 1], [7, 1], [7, 7], [6, 7], [6, 8], [5, 8], [5, 9], [3, 9], [3, 8], [2, 8], [2, 7], [1, 7]]), o: p * 3 });
    polys.push({ c: pal[p][1], pts: P([[4, 2.2], [5.8, 4.4], [4, 6.6], [2.2, 4.4]]), o: p * 3 + 1 });
    polys.push({ c: pal[p][2], pts: P([[1, 12.8], [4, 10.2], [7, 12.8], [5.8, 12.8], [4, 11.3], [2.2, 12.8]]), o: p * 3 + 2 }); }
  const inPoly = (x, y, pts) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const dSeg = (x, y, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], u = clamp(((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy)); return Math.hypot(x - a[0] - u * vx, y - a[1] - u * vy); };
  let r = rng(2301);
  for (let y = y00; y < -y00; y += 7) for (let x = x00; x < -x00; x += 7) { const X = x + (r() - .5) * 5, Y = y + (r() - .5) * 5;
    let dmin = 1e9, cell = null; for (const pg of polys) { for (let i = 0; i < pg.pts.length; i++) dmin = Math.min(dmin, dSeg(X, Y, pg.pts[i], pg.pts[(i + 1) % pg.pts.length])); if (inPoly(X, Y, pg.pts)) cell = pg; }
    const fx = X - x00, fy = Y - y00; for (let p = 0; p <= 3; p++) dmin = Math.min(dmin, Math.abs(fx - p * PW * U)); dmin = Math.min(dmin, fy, 2 * -y00 - fy);
    if (dmin < 11) continue;                                           // schwarze Kontur
    WD.push(cell ? [X, Y, cell.c, 1, cell.o] : [X, Y, WEISS, 0, -1]); }
  polys.forEach(pg => { for (let i = 0; i < pg.pts.length; i++) WC.push([...pg.pts[i], ...pg.pts[(i + 1) % pg.pts.length], pg.o]); });
  // --- Kngwarreye: Staub, Bahnen, Wurzeln
  r = rng(2302); for (let k = 0; k < 2600; k++) { const q = r(); DUST.push([(r() - .5) * 2600, (r() - .5) * 2600, q < .55 ? ERDE : q < .85 ? OCKER : WEISS, r()]); }
  for (let b = 0; b < 6; b++) { const lines = []; for (let l = 0; l < 9; l++) { const pts = []; for (let k = 0; k <= 70; k++) { const x = -1500 + k / 70 * 3000;
      pts.push([x, 0, -820 + b * 330 + 90 * Math.sin(x * .0028 + b * 1.7) + (l - 4) * 15]); } lines.push(pts); } BANDS.push({ lines, c: b % 2 ? OCKER : WEISS }); }
  r = rng(2303); let cap = 0; const grow = (x, y, z, dx, dy, dz, born, depth) => { for (let s = 0; s < 30 && ROOTS.length < cap; s++) {
      dx += (r() - .5) * .5; dz += (r() - .5) * .5; dy = -.9 + (r() - .5) * .3; const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
      const L = 24 + r() * 10, nx = x + dx * L, ny = y + dy * L, nz = z + dz * L; ROOTS.push([x, y, z, nx, ny, nz, born, depth]); x = nx; y = ny; z = nz; born += .07;
      if (depth < 3 && r() < .09) grow(x, y, z, -dz + (r() - .5), dy, dx + (r() - .5), born, depth + 1); } };
  for (let k = 0; k < 16; k++) { cap = ROOTS.length + 200; const b = BANDS[k % 6].lines[4], p = b[8 + Math.floor(r() * 54)]; grow(p[0], 0, p[2], (r() - .5), -1, (r() - .5), r() * 1.2, 0); }
  // --- Torusknoten
  for (let k = 0; k <= KN; k++) KNOT.push(knotAt(k / KN * TAU));
}
function knotAt(ph) { const c = KR + Kr * Math.cos(KQ * ph); return [c * Math.cos(KP * ph), Kr * Math.sin(KQ * ph), c * Math.sin(KP * ph)]; }

// ===== Szenen: [gewicht(t), kamera(t), zeichnen(t, w)] =====
const S = [];
// 1+2 Fläche aus Kacheln, die Kamera streift darüber; dann faltet sie sich zur Wendel: Reihe um Reihe wird Zeit
const flat = (x, z, f) => { if (f <= 0) return [x, 0, z]; const ph = z / 300 + 1.2, rad = 520 + x * .38; return [mix(x, rad * Math.cos(ph), f), mix(0, z * .42 + 60, f), mix(z, rad * Math.sin(ph), f)]; };
S.push([t => 1 - sstep(T.mah - .6, T.mah + 1.2, t),
  t => camSeq(t, [[0, LK.CK(0, 1900, 260, 0, 0, 0, 1100)], [T.schmuck, LK.CK(80, 1400, 900, 0, 0, -60, 1100)], [E.flaeche, LK.CK(-260, 170, 1150, 0, 40, -500, 1000, .05)],
    [T.tut + .6, LK.CK(-120, 260, 1250, 0, 60, -700, 1000, .02)], [T.ordnet + 1.5, LK.CK(1400, 700, 1300, 0, 60, 0, 1050)], [T.mah + 1.2, LK.CK(1700, 300, -400, 0, 80, 0, 1050)]]),
  (t, w) => { const Rg = mix(40, 1250, sstep(.5, E.flaeche + 1.5, t)), f = easeS(sstep(T.tut + .3, T.ordnet + 1.8, t)), drift = 70 * sstep(T.flaeche, T.tut, t) * (t - T.flaeche);
    for (const [x0, z0, x1, z1, d] of KS) { const v = 1 - sstep(Rg - 160, Rg, d); if (v <= .01) continue;
      LK.seg(...flat(x0, z0 + drift * (1 - f), f), ...flat(x1, z1 + drift * (1 - f), f), d % 3 < 1.5 ? GOLD : WEISS, w * .55 * v); }
    const run = sstep(T.ordnet - .2, T.mah, t); if (run > 0) for (let k = 0; k < 26; k++) { const z = mix(-840, 840, run) - k * 12; if (z < -840) break;
      const beat = .55 + .45 * Math.cos((t - T.ordnet) * TAU * 1.6); LK.pt(...flat(0, z, f), ROT, w * (k ? 1.4 * (1 - k / 26) : 30 * beat)); } }]);
// 3+4 Mahlangu: die Wand; dann legt sich das Muster um einen Körper, der fährt
const WY = 322;
const body = (x, y, wrap, dx) => { if (wrap <= 0) return [x, y, 0]; const th = y / WY * Math.PI * .94, tp = Math.pow(Math.max(0, 1 - Math.pow(x / 590, 2)), .35);
  return [mix(x, x * .92 + dx, wrap), mix(y, 175 * Math.cos(th) * tp + 20, wrap), mix(0, 250 * Math.sin(th) * tp, wrap)]; };
const DRIVE = () => T.wand - 1.2;
S.push([t => sstep(T.mah - .6, T.mah + 1, t) * (1 - sstep(T.kng - .8, T.kng + .8, t)),
  t => { const dx = -420 * Math.max(0, t - DRIVE()); const k = camSeq(t, [[T.mah, LK.CK(-260, 120, 1500, 0, 0, 0, 1050, -.03)], [T.y91 - .5, LK.CK(180, 60, 1250, 0, 0, 0, 1050, .02)],
      [T.y91 + 3.5, LK.CK(900, 520, 1300, 0, 30, 0, 1050)], [DRIVE() + 3, LK.CK(1200, 220, 900, -300, 30, 0, 1050, .04)]]); k.px += dx * .82; k.tx += dx * .9; return k; },
  (t, w) => { const brush = sstep(T.mah + .2, T.mah + 6.5, t), fill = sstep(T.farbig - .3, T.farbig + 2.5, t), wrap = easeS(sstep(T.y91 + .6, T.y91 + 3.8, t)), dx = -420 * Math.max(0, t - DRIVE());
    const nW = WC.length; WC.forEach(([x0, y0, x1, y1, o], k) => { const v = clamp((brush * nW - k) * .9); if (v <= 0) return; LK.seg(...body(x0, y0, wrap, dx), ...body(x1, y1, wrap, dx), WEISS, w * .16 * v * (1 - fill * .7)); });
    if (brush < 1) { const k = Math.min(nW - 1, Math.floor(brush * nW)), u = brush * nW - k, [x0, y0, x1, y1] = WC[k]; LK.glow(...body(mix(x0, x1, u), mix(y0, y1, u), wrap, dx), WEISS, w * 26, 5); }
    for (const [x, y, c, f, o] of WD) { const a = f ? fill * sstep(o / 9 * .6, o / 9 * .6 + .4, fill) * .55 : .1 + .1 * brush; if (a <= .005) continue; LK.pt(...body(x, y, wrap, dx), c, w * a); }
    const road = sstep(DRIVE() - .4, DRIVE() + .6, t); if (road > 0) for (let k = 0; k < 60; k++) { const x = ((k * 140 - dx) % 8400 + 8400) % 8400 - 4200 + dx; LK.seg(x, -240, 420, x + 70, -240, 420, ASCHE, w * road * .5); } }]);
// 5–7 Kngwarreye: Land von oben, breite Bahnen, dann Wurzeln unter der Erde
S.push([t => sstep(T.kng - .8, T.kng + .8, t) * (1 - sstep(T.gell - .6, T.gell + 1, t)),
  t => camSeq(t, [[T.kng - .8, LK.CK(-300, 1500, 1000, 0, 0, -200, 1050, .04)], [T.streif, LK.CK(200, 1300, 1300, 0, 0, -100, 1050, -.03)], [T.wurz + .5, LK.CK(500, 700, 1700, 0, -150, 0, 1050)],
    [T.taus, LK.CK(1100, -520, 1100, 0, -380, 0, 1050, .05)], [T.gell + 1, LK.CK(300, -900, 1250, 0, -420, 0, 1050, .08)]]),
  (t, w) => { const dim = 1 - .6 * sstep(T.wurz, T.wurz + 2, t);
    for (const [x, z, c, q] of DUST) LK.glow(x, 0, z, c, w * dim * (2.4 + 1.6 * Math.sin(t * 1.3 + q * 40)), 4);
    BANDS.forEach((B, b) => { const p = sstep(T.streif + .2 + b * .45, T.streif + 3 + b * .45, t); if (p <= 0) return;
      B.lines.forEach(L => { const n = Math.floor(p * (L.length - 1)); for (let k = 0; k < n; k++) LK.seg(...L[k], ...L[k + 1], B.c, w * .42 * (1 - .5 * sstep(T.taus, T.gell, t))); }); });
    const g = t - T.wurz; if (g > 0) { const sp = 1 + .5 * sstep(T.taus, T.taus + 1, t);
      for (const [x0, y0, z0, x1, y1, z1, born, d] of ROOTS) { const u = clamp((g * sp - born) * 3); if (u <= 0) continue;
        LK.seg(x0, y0, z0, mix(x0, x1, u), mix(y0, y1, u), mix(z0, z1, u), d % 2 ? GOLD : WEISS, w * (.9 - d * .12));
        if (t > T.taus && u >= 1 && born > g * sp - .4) LK.pt(x1, y1, z1, OCKER, w * 3); } } }]);
// 8 Torusknoten (Gell): ein Kopf läuft die Linie entlang, die Kamera folgt und verliert ihn
const LAP = 7.5;   // Sekunden je Umlauf
const head = t => ((t - T.gell) / LAP) * TAU;
const LAPC = [GOLD, [1, .62, .62], [.62, .72, 1], WEISS, [.85, 1, .7]];
const knotCam = t => { const ph = head(t), H = knotAt(ph), A = knotAt(ph + .25), l = Math.hypot(H[0], H[2]) || 1;
  const follow = LK.CK(H[0] / l * (KR + 620), H[1] + 260, H[2] / l * (KR + 620), A[0], A[1], A[2], 1050, .1 * Math.sin(t * .5));
  const over = LK.CK(1150 * Math.sin(t * .05), 820, 1150 * Math.cos(t * .05), 0, 0, 0, 1050);
  const fw = sstep(T.gell + .6, T.gell + 3, t) * (1 - sstep(E.folgt - 1.8, T.kraft + .3, t)) + sstep(T.wandern, T.wandern + 2.5, t) * (1 - sstep(LAST - .4, LAST + 1.2, t)) * .7;
  return LK.lerpCK(over, follow, fw); };
S.push([t => sstep(T.gell - .6, T.gell + 1, t) * (1 - sstep(T.feed - .3, T.feed + .9, t)) + sstep(T.wandern - 1, T.wandern + .6, t),
  knotCam,
  (t, w) => { const ph = head(t), lap = Math.max(0, Math.floor(ph / TAU)), pos = ((ph % TAU) + TAU) % TAU, kh = Math.floor(pos / TAU * KN);
    const c0 = LAPC[lap % LAPC.length], c1 = LAPC[(lap + 1) % LAPC.length], draw = sstep(T.gell - .4, T.gell + 2.4, t);
    for (let k = 0; k < KN; k++) { if (k / KN > draw) break; const passed = k <= kh, c = passed ? c1 : c0; LK.seg(...KNOT[k], ...KNOT[k + 1], lap === 0 && !passed ? GOLD : c, w * .5); }
    if (t > T.gell + .5) { for (let k = 0; k < 70; k++) { const i = (kh - k + KN) % KN; LK.seg(...KNOT[i], ...KNOT[i + 1], ROT, w * 1.6 * (1 - k / 70)); }
      LK.glow(...knotAt(ph), ROT, w * 30, 6); } }]);
// 9 Feed: Rechtecke ziehen gerade nach oben, eins nach dem andern
const CARDH = 760;
const swipe = t => { const s = Math.max(0, t - T.feed + .3) / 1.05, n = Math.floor(s), u = s - n; return (n + easeS(clamp(u * 1.8))) * CARDH; };
S.push([t => sstep(T.feed - .3, T.feed + .5, t) * (1 - sstep(T.wandern - 1, T.wandern + .2, t)),
  t => LK.CK(0, 0, 1500, 0, 0, 0, 1100),
  (t, w) => { const off = swipe(t), C = [.55, .7, 1];
    for (let k = -1; k < 4; k++) { const n = Math.floor(off / CARDH) + k, y = -n * CARDH + off - 40, wd = 270, ht = 340;
      const rect = (x0, y0, x1, y1, a) => { LK.seg(x0, y0, 0, x1, y0, 0, C, a); LK.seg(x1, y0, 0, x1, y1, 0, C, a); LK.seg(x1, y1, 0, x0, y1, 0, C, a); LK.seg(x0, y1, 0, x0, y0, 0, C, a); };
      rect(-wd, y - ht, wd, y + ht, w * 3.6); rect(-wd + 24, y - 10, wd - 24, y + ht - 24, w * 2);
      for (let l = 0; l < 3; l++) LK.seg(-wd + 24, y - 60 - l * 50, 0, wd - 24 - (l === 2 ? 180 : 0), y - 60 - l * 50, 0, C, w * 1);
      const hs = rng(n * 977 + 5); for (let q = 0; q < 90; q++) LK.pt(-wd + 30 + hs() * (2 * wd - 60), y + hs() * (ht - 40), 0, C, w * .8); } }]);

// ===== Bild für Bild =====
let LASTI = -99;
const DEC = t => .74 + .14 * win(t, DRIVE(), T.kng, .5, .5) - .08 * win(t, T.gell + .5, E.folgt, 1, 1) - .1 * win(t, T.feed, T.wandern, .3, .3);
function step(t) { LK.decay(DEC(t)); for (const [wf, cf, df] of S) { const w = wf(t); if (w <= .003) continue; LK.useCam(cf(t)); df(t, w); } }

// Adresse wie in sieben-x.js / lg-x.js
function glowDot(ctx, x, y, r, col, a) { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 5); g.addColorStop(0, rgba(col, .55 * a)); g.addColorStop(1, rgba(col, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 5, 0, 6.2832); ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = rgba(col, 1); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); ctx.restore(); }
function wordmark(ctx, cx, y, size, a) { if (a <= 0.004) return; size *= .8; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'left'; ctx.font = `300 ${size}px "Hanken Grotesk"`; spaced(ctx, -size * .035);
  const w1 = ctx.measureText('ornament').width, gap = size * .17, w2 = ctx.measureText('cloud/world').width, x0 = cx - (w1 + gap + w2) / 2;
  ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 20; ctx.fillStyle = rgba(IVORY, .97); ctx.fillText('ornament', x0, y); ctx.fillText('cloud/world', x0 + w1 + gap, y);
  const base = y + ctx.measureText('n').actualBoundingBoxDescent, r = size * .058; ctx.restore(); glowDot(ctx, x0 + w1 + gap / 2, base - r * 1.25, r, ROUGE, a); }
function hof(ctx, a, y) { if (a <= .004) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, y); ctx.scale(1.9, 1); const g = ctx.createRadialGradient(0, 0, 6, 0, 0, 230);
  g.addColorStop(0, 'rgba(18,13,10,0.85)'); g.addColorStop(1, 'rgba(18,13,10,0)'); ctx.fillStyle = g; ctx.fillRect(-W, -160, 2 * W, 330); ctx.restore(); }
const godard0 = godard; godard = (ctx, w, g, a, y, sz) => { if (y < 400) hof(ctx, a, y - 10); godard0(ctx, w, g, a, y, sz); };
const tag0 = tag; tag = (ctx, x, y, cap, fr, a) => { if (y < 400) hof(ctx, a * .7, y + 10); tag0(ctx, x, y, cap, fr, a); };

window.BUILD = async () => { LK.init(); build(); await document.fonts.load('300 77px "Hanken Grotesk"'); };
window.SCENE = (ctx, t, i) => {
  if (i !== LASTI + 1) { LK.clear(); for (let k = Math.max(0, i - 16); k < i; k++) step(k / 30); }
  step(t); LASTI = i; LK.finish(ctx, EXP); if (location.search.includes('cover')) return;
  godard(ctx, TX.t0[0], TX.t0[1], win(t, 1.2, T.schmuck + 1.2, 1, 1), 250, 96);
  tag(ctx, CX, 250, TX.t1[0], TX.t1[1], win(t, T.schmuck + 1.4, T.flaeche + .4, .6, .6));
  tag(ctx, CX, 250, TX.t2[0], TX.t2[1], win(t, T.flaeche + 1.2, PA[1][1] + .6, .6, .6));
  tag(ctx, CX, 260, TX.t3[0], TX.t3[1], win(t, T.tut + .4, T.ordnet + .4, .6, .6));
  tag(ctx, CX, 260, TX.t4[0], TX.t4[1], win(t, T.ordnet + .8, T.mah + .6, .6, .6));
  tag(ctx, CX, 260, TX.t5[0], TX.t5[1], win(t, T.mah + 1.2, T.y91 - .2, .6, .6));
  yearCard(ctx, t, T.y91 + .2, T.wand, '1991', 'ESTHER MAHLANGU', TX.y91);
  tag(ctx, CX, 260, TX.t6[0], TX.t6[1], win(t, T.wand + .2, PA[2][1] + 1, .5, .8));
  yearCard(ctx, t, T.kng + .2, T.streif + .4, '1988', 'EMILY KAME KNGWARREYE', TX.y88);
  tag(ctx, CX, 260, TX.t7[0], TX.t7[1], win(t, T.streif + 1.2, T.wurz, .6, .6));
  tag(ctx, CX, 260, TX.t8[0], TX.t8[1], win(t, T.wurz + .6, T.taus, .6, .6));
  tag(ctx, CX, 260, TX.t9[0], TX.t9[1], win(t, T.taus + .4, T.gell + .4, .6, .6));
  yearCard(ctx, t, T.gell + .2, T.folgt, '1998', 'ALFRED GELL', TX.y98);
  tag(ctx, CX, 1120, TX.t10[0], TX.t10[1], win(t, E.folgt - 1, PA[3][1] + 1, .5, .8));
  godard(ctx, TX.t11[0], TX.t11[1], win(t, T.kraft, T.haelt + 2, .6, .8), 250, 84);
  tag(ctx, CX, 250, TX.t12[0], TX.t12[1], win(t, T.feed + 1, E.feed + .2, .5, .5));
  tag(ctx, CX, 250, TX.t13[0], TX.t13[1], win(t, T.wandern + .6, LAST + 1, .5, .6));
  const e = sstep(LAST + .9, LAST + 2.1, t); if (e > 0) { ctx.save(); ctx.fillStyle = rgba(NOIR, e * .6); ctx.fillRect(0, 0, W, H); ctx.restore();
    godard(ctx, TX.t14[0], TX.t14[1], e, 600, 104);
    ctx.save(); ctx.globalAlpha = e * sstep(LAST + 1.5, LAST + 2.7, t); ctx.textAlign = 'center'; ctx.fillStyle = rgba(IVORY, .7); ctx.font = '400 30px "Barlow Condensed"'; spaced(ctx, 6);
    TX.namen.forEach((n, k) => ctx.fillText(n.toUpperCase(), W / 2, 790 + k * 44)); ctx.restore();
    wordmark(ctx, W / 2, 1040, 96, e * sstep(LAST + 1.8, LAST + 3, t)); }
};
