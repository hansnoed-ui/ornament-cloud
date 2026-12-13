'use strict';
// Musterseite, Probe: vier Szenen im Lichtkern, gebunden an das Scrollen.
// 0 Fläche (p4m-Kacheln aus Reel 23) · 1 Markt: das Probestück · 2 Heer: die Musterung · 3 Werkzeug «Abweichung»
const GOLD = [1.0, .72, .38], WEISS = [1, .93, .82], ROT = [1.0, .12, .05], ASCHE = [.55, .5, .45];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const gauss = n => (hash(n) + hash(n + 17.3) + hash(n + 91.7) + hash(n + 203.1) - 2) * 1.73;
function camSeq(LK, q, keys) { if (q <= keys[0][0]) return keys[0][1]; for (let k = 1; k < keys.length; k++) if (q <= keys[k][0]) { const [q0, a] = keys[k - 1], [q1, b] = keys[k]; return LK.lerpCK(a, b, easeS((q - q0) / (q1 - q0))); } return keys[keys.length - 1][1]; }

// ---- Kachel: Raute, achtstrahliger Stern, vier Viertelkreise in den Ecken. Linienzüge aus Punkten [x, z]
const CELL = 120;
const MOTIV = (() => { const L = [];
  L.push({ zu: true, c: 0, p: [[54, 0], [0, 54], [-54, 0], [0, -54]] });
  const st = []; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, r = k % 2 ? 18 : 42; st.push([Math.cos(a) * r, Math.sin(a) * r]); } L.push({ zu: true, c: 1, p: st });
  for (const [ex, ez] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const p = [], a0 = Math.atan2(-ez, -ex) - Math.PI / 4; for (let k = 0; k <= 4; k++) { const a = a0 + k / 4 * Math.PI / 2; p.push([ex * 60 + Math.cos(a) * 34, ez * 60 + Math.sin(a) * 34]); } L.push({ zu: false, c: 0, p }); }
  let n = 0; L.forEach(l => { l.i0 = n; n += l.p.length; }); L.n = n; return L; })();
// eine Kachel zeichnen: T bildet [x, z] der Kachel in den Raum ab; off = Verschiebung je Eckpunkt (Float32Array, 2 je Punkt) oder null
function kachel(LK, T, a, off, c0 = GOLD, c1 = WEISS) { for (const l of MOTIV) { const n = l.p.length, m = l.zu ? n : n - 1, c = l.c ? c1 : c0;
    for (let k = 0; k < m; k++) { const i = k, j = (k + 1) % n, oi = (l.i0 + i) * 2, oj = (l.i0 + j) * 2;
      const A = T(l.p[i][0] + (off ? off[oi] : 0), l.p[i][1] + (off ? off[oi + 1] : 0)), B = T(l.p[j][0] + (off ? off[oj] : 0), l.p[j][1] + (off ? off[oj + 1] : 0));
      LK.seg(A[0], A[1], A[2], B[0], B[1], B[2], c, a); } } }

// ---- Fläche: 14 × 14 Kacheln, durch eine runde Maske gesehen
const NC = 14, HALB = (NC - 1) / 2 * CELL;
function flaeche(LK, a, Rg, drift) { for (let j = 0; j < NC; j++) for (let i = 0; i < NC; i++) { const cx = i * CELL - HALB, cz = j * CELL - HALB + drift, d = Math.hypot(cx, cz), v = 1 - sstep(Rg - 170, Rg, d); if (v <= .02) continue;
    kachel(LK, (x, z) => [cx + x, 0, cz + z], a * v, null, (i + j) % 2 ? GOLD : WEISS, (i + j) % 2 ? WEISS : GOLD); } }

const SZENEN = [];
// 0 Auftakt: die Fläche; beim Scrollen senkt sich der Blick, bis er flach darüber streift
SZENEN.push({ dec: .74,
  kam: (LK, q, t) => camSeq(LK, q, [[0, LK.CK(60 + 30 * Math.sin(t * .13), 1250, 620, 0, 0, -40, 1100)], [.55, LK.CK(-120, 520, 1050, 0, 0, -200, 1050, .02)], [1, LK.CK(-220, 200, 1020, 0, 40, -420, 1000, .04)]]),
  mal: (LK, q, w, t, S) => { const Rg = mix(430, 760, sstep(0, 2.6, S.alter)), drift = (t * 7) % CELL;
    flaeche(LK, w * mix(.95, .42, sstep(0, .7, q)), Rg, drift);
    const z = 420 - ((t * 60) % 840); for (let k = 0; k < 22; k++) LK.pt(0, 0, z + k * 10, ROT, w * (k ? 1.3 * (1 - k / 22) : 0)); LK.glow(0, 0, z, ROT, w * (22 + 8 * Math.sin(t * 3.1)), 6); } });
// 1 Markt: eine Kachel hebt sich aus der Fläche und wird vorgezeigt; nach ihr wird geliefert
const SHOWY = 300, SHOWS = 2.4;
SZENEN.push({ dec: .74,
  kam: (LK, q, t) => camSeq(LK, q, [[0, LK.CK(0, 900, 900, 0, 0, 0, 1050)], [.38, LK.CK(-140, 400, 1260, 0, 270, 0, 1050)], [.62, LK.CK(-260, 420, 1250, 0, 270, -120, 1050)], [1, LK.CK(-980, 560, 980, 0, 270, -620, 1050, .02)]]),
  mal: (LK, q, w, t) => { const lift = easeS(sstep(.04, .36, q)), an = lift * Math.PI / 2, sw = .22 * Math.sin(t * .5) * lift, sc = mix(1, SHOWS, lift), cs = Math.cos(sw), sn = Math.sin(sw);
    flaeche(LK, w * mix(.5, .13, lift), 760, 0);
    const T = (x, z) => { const X = x * sc, v = -z * sc, Y = SHOWY * lift + v * Math.sin(an), Z = -v * Math.cos(an); return [X * cs + Z * sn, Y, -X * sn + Z * cs]; };
    kachel(LK, T, w * (.6 + .5 * lift)); LK.glow(0, SHOWY * lift, 0, ROT, w * 26, 6);
    for (let k = 1; k <= 8; k++) { const e = easeS(sstep(.4 + k * .055, .5 + k * .055, q)); if (e <= 0) continue; const z0 = -k * 190, x0 = (1 - e) * 520;
      kachel(LK, (x, z) => [x0 + x * SHOWS, SHOWY - z * SHOWS, z0], w * .55 * e * (1 - k * .06)); } } });
// 2 Heer: aufgestellt in Reihen; ein Rahmen aus Licht geht durch, wer besehen ist, bleibt stehen oder fällt aus der Reihe
const HC = 9, HR = 7;
SZENEN.push({ dec: .76,
  kam: (LK, q, t) => camSeq(LK, q, [[0, LK.CK(-560, 640, 1380, 0, 70, -160, 1050, .02)], [1, LK.CK(420, 500, 1330, 0, 70, -200, 1050, -.02)]]),
  mal: (LK, q, w, t) => { const sx = mix(-760, 760, sstep(.08, .9, q)), z0 = 330, z1 = z0 - (HR - 1) * 150;
    for (let j = 0; j < HR; j++) LK.seg(-620, 0, z0 - j * 150, 620, 0, z0 - j * 150, ASCHE, w * .22);
    for (let j = 0; j < HR; j++) for (let i = 0; i < HC; i++) { const x = (i - 4) * 130, z = z0 - j * 150, ich = i === 5 && j === 2, h = hash(i * 31 + j * 7 + 3), g = sstep(x - 30, x + 90, sx), raus = !ich && h < .3;
      if (raus) { const an = g * 1.35, c = Math.cos(an), s = Math.sin(an); LK.seg(x, 0, z, x - 150 * s, 150 * c, z, g > .5 ? ASCHE : WEISS, w * mix(.5, .22, g)); }
      else { LK.seg(x, 0, z, x, 150, z, ich ? WEISS : g > .5 ? GOLD : WEISS, w * mix(.5, .85, g));
        if (!ich && g > .05) { let px = x + 11, pz = z; for (let k = 1; k <= 8; k++) { const a = k / 8 * TAU, qx = x + 11 * Math.cos(a), qz = z + 11 * Math.sin(a); LK.seg(px, 150, pz, qx, 150, qz, GOLD, w * .6 * g); px = qx; pz = qz; } } }
      if (ich) LK.glow(x, 162, z, ROT, w * (24 + 6 * Math.sin(t * 3.1)), 6); }
    const a = w * .55 * sstep(.03, .1, q) * (1 - sstep(.9, .98, q)); if (a > 0) { LK.seg(sx, 0, z0 + 90, sx, 0, z1 - 90, WEISS, a); LK.seg(sx, 230, z0 + 90, sx, 230, z1 - 90, WEISS, a); LK.seg(sx, 0, z0 + 90, sx, 230, z0 + 90, WEISS, a); LK.seg(sx, 0, z1 - 90, sx, 230, z1 - 90, WEISS, a); } } });
// 3 Werkzeug «Abweichung»: jede Kachel übernimmt die Form der vorigen und verändert sie um den Wert des Reglers
const AC = 7, AR = 8, AB = { d: .28, saat: 7, off: null };
function abweichen() { const n = MOTIV.n * 2, d = AB.d, out = [], lauf = new Float32Array(n);
  for (let k = 0; k < AC * AR; k++) { const o = new Float32Array(n); for (let i = 0; i < n; i++) { const s = AB.saat * 1000 + k * 97 + i; if (k) lauf[i] += Math.pow(d, 1.8) * 12 * gauss(s); o[i] = lauf[i] + d * d * d * 46 * gauss(s + .5); } out.push(o); }
  AB.off = out; }
abweichen();
SZENEN.push({ dec: .74,
  kam: (LK, q, t, S) => { const s = Math.min(LK.W * .9 / (AC * CELL), LK.H * S.buehne * .92 / (AR * CELL)), z = 1100 * LK.u / s, ty = (S.cy - S.buehne / 2 - .015) * LK.H / s; return LK.CK(0, z, ty + 90, 0, 0, ty, 1100); },
  mal: (LK, q, w, t) => { for (let r = 0; r < AR; r++) for (let c = 0; c < AC; c++) { const k = r * AC + c, cx = (c - (AC - 1) / 2) * CELL, cz = (r - (AR - 1) / 2) * CELL;
      kachel(LK, (x, z) => [cx + x, 0, cz + z], w * mix(.4, .22, AB.d * AB.d), AB.off[k], (r + c) % 2 ? GOLD : WEISS, (r + c) % 2 ? WEISS : GOLD); }
    const k = Math.floor((t * 5) % (AC * AR)), c = k % AC, r = Math.floor(k / AC); LK.glow((c - (AC - 1) / 2) * CELL, 0, (r - (AR - 1) / 2) * CELL, ROT, w * 20, 5); } });
