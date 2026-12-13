'use strict';
// Musterseite, Probe: vier Szenen im Lichtkern, gebunden an das Scrollen.
// 0 Fläche (p4m-Kacheln aus Reel 23) · 1 Markt: das Probestück · 2 Heer: die Musterung · 3 Werkzeug «Abweichung»
const GOLD = [1.0, .72, .38], WEISS = [1, .93, .82], ROT = [1.0, .12, .05], ASCHE = [.55, .5, .45];
const mixc = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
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
// 4 Raster (Station 8): Masse als Ornament, nur von oben lesbar → Raster in drei Gängen über die Menge → Muster, die die Maschine selbst zieht
const KALT = [.5, .68, 1.0];
const RA = (() => { const P = []; for (let k = 0; k < 13; k++) { const n = 16 * (k + 1); for (let j = 0; j < n; j++) { const i = P.length, th = j / n * TAU, rr = Math.sqrt(hash(i * 3.1 + 1)) * 700, ra = hash(i * 5.7 + 2) * TAU;
      P.push({ k, th, r0: 55 + 50 * k, x: rr * Math.cos(ra), z: rr * Math.sin(ra), c: [hash(i * 7.3 + 3) < .38, hash(i * 9.1 + 4) < .36, hash(i * 11.7 + 5) < .34], ph: hash(i * 13.3 + 6) * TAU, nb: [] }); } }
  const ich = 700; P[ich].x = 130; P[ich].z = -40; P[ich].c = [true, true, true];
  P.forEach((p, i) => { let a = -1, b = -1, da = 1e9, db = 1e9; for (let j = 0; j < P.length; j++) { if (j === i) continue; const d = (P[j].x - p.x) ** 2 + (P[j].z - p.z) ** 2; if (d < da) { b = a; db = da; a = j; da = d; } else if (d < db) { b = j; db = d; } } p.nb = [a, b]; });
  return { P, ich, A: [.38, .47, .56], D: [[0, 1], [1, 0], [.7071, .7071]] }; })();
SZENEN.push({ dec: .74,
  kam: (LK, q, t) => { const hoch = LK.W < LK.H ? 1720 : 1500, dr = .12 * Math.sin(t * .11);
    return camSeq(LK, q, [[0, LK.CK(0, 230, 1500, 0, 0, -80, 1050)], [.05, LK.CK(0, 300, 1500, 0, 0, -80, 1050)], [.15, LK.CK(0, hoch, 200, 0, 0, 0, 1100)], [.3, LK.CK(40, hoch, 200, 0, 0, 0, 1100, .06)], [.4, LK.CK(-260, 1050, 1180, 0, 0, -60, 1050)],
      [.66, LK.CK(160, 980, 1220, 0, 0, -60, 1050)], [.82, LK.CK(380 + 300 * dr, 640, 1180, 0, 0, -80, 1050)], [1, LK.CK(760, 440, 980, 0, 20, -80, 1050, .03)]]); },
  mal: (LK, q, w, t) => { const m = easeS(sstep(.24, .36, q)), frei = sstep(.7, .8, q), rahm = sstep(.62, .68, q) * (1 - .6 * frei), R = 780;
    const pg = RA.A.map(a => mix(-R, R, sstep(a, a + .08, q)));
    // Rasterlinien, die jeder Gang zurücklässt, und die Linie, die gerade läuft
    RA.D.forEach(([dx, dz], g) => { if (q < RA.A[g]) return; const al = w * (1 - .75 * frei);
      const lin = (p, a) => { const h = Math.sqrt(Math.max(0, R * R - p * p)); LK.seg(dx * p - dz * h, 0, dz * p + dx * h, dx * p + dz * h, 0, dz * p - dx * h, WEISS, a); };
      for (let p = -720; p < pg[g]; p += 90) lin(p, al * .16); if (pg[g] < R - 1) lin(pg[g], al * .75); });
    const P = RA.P, X = new Float32Array(P.length), Z = new Float32Array(P.length); const flach = mix(.35, 1, sstep(.04, .15, q));
    for (let i = 0; i < P.length; i++) { const p = P[i], rr = p.r0 * (1 + .1 * Math.cos(8 * p.th)) * (1 + .05 * Math.sin(t * 1.6 - p.k * .5)), th = p.th + (p.k % 2 ? 1 : -1) * t * .05;
      const x = mix(rr * Math.cos(th), p.x + 5 * Math.sin(t * .7 + p.ph), m), z = mix(rr * Math.sin(th), p.z + 5 * Math.cos(t * .6 + p.ph), m); X[i] = x; Z[i] = z;
      let aus = 0; for (let g = 0; g < 3; g++) if (!p.c[g]) aus = Math.max(aus, sstep(-20, 30, pg[g] - (x * RA.D[g][0] + z * RA.D[g][1])) * (q >= RA.A[g] ? 1 : 0));
      const ich = i === RA.ich, hell = mix(1, .16 + .2 * frei, aus), ho = mix(30, 14, aus), treffer = p.c[0] && p.c[1] && p.c[2];
      LK.seg(x, 0, z, x, ho, z, aus > .5 ? ASCHE : q > RA.A[0] + .08 && !aus ? GOLD : WEISS, w * .62 * hell * flach);
      if (treffer && rahm > 0) { const s = 24; LK.seg(x - s, 0, z - s, x + s, 0, z - s, GOLD, w * .7 * rahm); LK.seg(x + s, 0, z - s, x + s, 0, z + s, GOLD, w * .7 * rahm); LK.seg(x + s, 0, z + s, x - s, 0, z + s, GOLD, w * .7 * rahm); LK.seg(x - s, 0, z + s, x - s, 0, z - s, GOLD, w * .7 * rahm); }
      if (ich) LK.glow(x, ho + 8, z, ROT, w * (24 + 6 * Math.sin(t * 3.1)), 6); }
    // Muster, die niemand angelegt hat: Linien zwischen Nachbarn, die kommen und gehen
    if (frei > 0) for (let i = 0; i < P.length; i++) for (let n = 0; n < 2; n++) { const j = P[i].nb[n], a = Math.pow(Math.max(0, Math.sin(t * .8 + P[i].ph + n * 2.1)), 4) * frei; if (a < .05) continue; LK.seg(X[i], 8, Z[i], X[j], 8, Z[j], KALT, w * .55 * a); } } });
// 5 Roman (Station 6): das Motiv wird Beweggrund. Die Kachel zieht sich in einen Punkt zusammen, der läuft und eine Linie zieht (die Geschichte,
// «wie in Schlangenlinien»); jede Runde färbt die Linie neu (der Charakter ändert sich); am Ende zerfällt sie in Punkte, die auf ein Raster fallen.
const KN_P = 3, KN_Q = 7, KN_R = 400, KN_r = 150, KN_N = 1100, KN_B = -420;
const knoten = ph => { const c = KN_R + KN_r * Math.cos(KN_Q * ph); return [c * Math.cos(KN_P * ph), KN_r * Math.sin(KN_Q * ph), c * Math.sin(KN_P * ph)]; };
const KNOT = []; for (let k = 0; k <= KN_N; k++) KNOT.push(knoten(k / KN_N * TAU));
const RUNDE = [GOLD, [1, .62, .62], [.62, .72, 1], WEISS], FAHL = [.8, .76, .7];
SZENEN.push({ dec: .74,
  kam: (LK, q, t) => { const a = Math.PI / 2 + q * 2.4 + .05 * Math.sin(t * .2), ab = sstep(.74, .95, q), R = mix(1550, 1300, q); return LK.CK(R * Math.sin(a), mix(mix(380, 720, sstep(.2, .6, q)), 1000, ab), R * Math.cos(a), 0, mix(0, KN_B + 80, ab), 0, 1050); },
  mal: (LK, q, w, t) => { const zeig = 1 - sstep(.1, .22, q), ph = sstep(.18, .7, q) * 2.7 * TAU, zer = sstep(.72, .9, q);
    if (zeig > .01) { const sc = 2.6 * zeig; kachel(LK, (x, z) => [KN_R + KN_r, -z * sc, -x * sc], w * .75 * zeig); }
    const F = (p, f) => f <= 0 ? p : [mix(p[0], Math.round(p[0] / 70) * 70, f), mix(p[1], KN_B, f * f), mix(p[2], Math.round(p[2] / 70) * 70, f)];
    if (zer > .2) { const al = w * .1 * sstep(.2, .7, zer); for (let g = -630; g <= 630; g += 70) { LK.seg(g, KN_B, -630, g, KN_B, 630, WEISS, al); LK.seg(-630, KN_B, g, 630, KN_B, g, WEISS, al); } }
    for (let k = 0; k < KN_N; k++) { const p0 = k / KN_N * TAU; if (ph < p0) break; const rd = Math.floor((ph - p0) / TAU), f = sstep(0, 1, zer * 1.7 - hash(k * 1.7 + 9) * .7);
      const c = mixc(RUNDE[rd % RUNDE.length], FAHL, zer), A = F(KNOT[k], f), u = 1 - zer;
      if (u > .04) { const B = F([mix(KNOT[k][0], KNOT[k + 1][0], u), mix(KNOT[k][1], KNOT[k + 1][1], u), mix(KNOT[k][2], KNOT[k + 1][2], u)], f); LK.seg(A[0], A[1], A[2], B[0], B[1], B[2], c, w * .36); }
      else if (k % 2 === 0) LK.pt(A[0], A[1], A[2], c, w * 2.4); }
    const fk = sstep(.82, .97, q), Hd = F(knoten(ph), fk);
    if (q > .18 && zer < 1) for (let k = 1; k < 60; k++) { const a = knoten(ph - k * .006), b = knoten(ph - (k + 1) * .006); LK.seg(a[0], a[1], a[2], b[0], b[1], b[2], ROT, w * 1.5 * (1 - k / 60) * (1 - zer)); }
    LK.glow(Hd[0], Hd[1] + 6 * fk, Hd[2], ROT, w * (26 + 6 * Math.sin(t * 3.1)), 6); } });
// 6 Maschine (Station 7): viele Stücke werden gezeigt, jedes etwas anders → übereinandergelegt tritt hervor, was ihnen gemeinsam ist →
// dann nur noch Rauschen, und die Figur erscheint trotzdem darin (Apophänie)
const MA = (() => { const n = MOTIV.n * 2, S = []; for (let k = 0; k < 14; k++) { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = 3.4 * gauss(k * 131 + i * 1.9 + 40); S.push(o); }
  const R = []; for (let i = 0; i < 460; i++) { const rr = Math.sqrt(hash(i * 2.3 + 70)) * 440, a = hash(i * 3.7 + 71) * TAU; R.push([rr * Math.cos(a), rr * Math.sin(a), hash(i * 5.1 + 72) * TAU]); }
  // die Figur im Rauschen: zu jedem Eckpunkt von Raute und Stern der nächste Rauschpunkt
  const sc = 5, F = MOTIV.slice(0, 2).map(l => l.p.map(([x, z]) => { let b = 0, d = 1e9; R.forEach((r, i) => { const e = (r[0] - x * sc) ** 2 + (r[1] + z * sc) ** 2; if (e < d) { d = e; b = i; } }); return b; }));
  return { S, R, F, sc }; })();
SZENEN.push({ dec: .74,
  kam: (LK, q, t) => camSeq(LK, q, [[0, LK.CK(1700, 460, 1000, 0, 60, -1900, 1050)], [.26, LK.CK(1450, 400, 1150, 0, 60, -1600, 1050)], [.5, LK.CK(40 * Math.sin(t * .2), 60, 1420, 0, 60, 0, 1050)], [1, LK.CK(-60, 60, 1380, 0, 60, 0, 1050, .02)]]),
  mal: (LK, q, w, t) => { const zus = easeS(sstep(.28, .5, q)), weg = sstep(.6, .72, q), sc = MA.sc, N = MA.S.length, Y = 60;
    const zeige = Math.min(N - 1, Math.floor(sstep(.02, .27, q) * N));
    if (weg < 1) { for (let k = 0; k < N; k++) { const z0 = -k * 290 * (1 - zus), a = w * mix(.42, .1, zus) * (1 - weg) * (k <= zeige || zus > 0 ? 1 : .3);
        kachel(LK, (x, z) => [x * sc, Y - z * sc, z0], a, MA.S[k], k % 2 ? GOLD : WEISS, k % 2 ? WEISS : GOLD); }
      if (zus < .05) LK.glow(0, Y, -zeige * 290, ROT, w * 26, 6);
      const mit = sstep(.42, .58, q) * (1 - weg); if (mit > 0) kachel(LK, (x, z) => [x * sc, Y - z * sc, 2], w * .85 * mit, null, GOLD, GOLD); }
    const rau = sstep(.6, .7, q); if (rau > 0) { for (const [x, y, p] of MA.R) LK.glow(x, Y + y, 0, WEISS, w * rau * (2.2 + 1.8 * Math.sin(t * 2.3 + p)), 3);
      const fig = sstep(.74, .88, q); if (fig > 0) MA.F.forEach((l, li) => { for (let i = 0; i < l.length; i++) { if (i / l.length > fig * 1.05) break; const A = MA.R[l[i]], B = MA.R[l[(i + 1) % l.length]]; LK.seg(A[0], Y + A[1], 0, B[0], Y + B[1], 0, KALT, w * .8); } });
      const I = MA.R[MA.F[1][0]]; LK.glow(I[0], Y + I[1], 0, ROT, w * (24 + 6 * Math.sin(t * 3.1)), 6); } } });
// 7 Welt (Station 9): ein Motiv wandert von Halt zu Halt und bleibt an jedem als Abdruck liegen, jedes Mal etwas anders. Die 25 Halte
// gehören zu den 25 Sammlungsstücken im Text: S.welt.U ist der Halt, an dem gerade gelesen wird (0…24), S.welt.P der Weg zur Tafel (0…1).
// → die Abdrücke werden auf eine Tafel gelegt (Jones' Grammatik) → ein roter Faden zieht durch die Tafel (Riegls Zusammenhang)
const WE = (() => { const N = 25, n = MOTIV.n * 2, off = [], lauf = new Float32Array(n); for (let k = 0; k < N; k++) { const o = new Float32Array(n); for (let i = 0; i < n; i++) { if (k) lauf[i] += 1.7 * gauss(k * 71 + i * 2.3 + 300); o[i] = lauf[i]; } off.push(o); }
  const weg = u => [mix(-1500, 1000, u) + 380 * Math.sin(u * TAU * 2.1), 0, mix(-6500, 460, u)];
  const pal = [GOLD, [1, .64, .5], [.92, .56, .82], [.62, .68, 1], [.62, .9, .9], WEISS], farbe = []; for (let k = 0; k < N; k++) { const f = k / (N - 1) * (pal.length - 1), i = Math.min(pal.length - 2, Math.floor(f)); farbe.push(mixc(pal[i], pal[i + 1], f - i)); }
  const tafel = k => [(k % 5 - 2) * 190, 767 - Math.floor(k / 5) * 190]; return { N, off, weg, farbe, tafel }; })();
const weltLage = (q, S) => S && S.welt ? { u: S.welt.U / (WE.N - 1), p: S.welt.P } : { u: sstep(.03, .5, q), p: sstep(.52, 1, q) };
SZENEN.push({ dec: .74,
  kam: (LK, q, t, S) => { const L = weltLage(q, S), h = WE.weg(L.u), m = easeS(sstep(.04, .4, L.p)), kipp = sstep(.7, 1, L.p);
    return LK.lerpCK(LK.CK(h[0] + 240, 1050, h[2] + 700, h[0] - 40, 0, h[2] - 260, 1050), LK.CK(260 * kipp + 30 * Math.sin(t * .2), 387, 1800, 0, 387, 0, 1050), m); },
  mal: (LK, q, w, t, S) => { const L = weltLage(q, S), u = L.u, p = L.p, h = WE.weg(u), N = WE.N;
    const spur = 1 - sstep(.06, .3, p); if (spur > 0) { let a = WE.weg(0); for (let i = 1; i <= 140; i++) { const b = WE.weg(i / 140 * u); LK.seg(a[0], 0, a[2], b[0], 0, b[2], ASCHE, w * .5 * spur); a = b; } }
    for (let k = 0; k < N; k++) { const da = sstep(k / (N - 1) - .02, k / (N - 1) + .008, u + (k === 0 ? .03 : 0)); if (da <= 0) continue;
      const m = easeS(sstep(.06 + k * .009, .36 + k * .009, p)), o = WE.weg(k / (N - 1)), [tx, ty] = WE.tafel(k), dr = k * .11, c = Math.cos(dr), s = Math.sin(dr), hub = Math.sin(m * Math.PI) * 220;
      kachel(LK, (x, z) => { const fx = o[0] + (x * c - z * s) * 2.3, fz = o[2] + (x * s + z * c) * 2.3; return [mix(fx, tx + x * 1.34, m), mix(0, ty - z * 1.34, m) + hub, mix(fz, 0, m)]; }, w * .6 * da, WE.off[k], WE.farbe[k], WE.farbe[k]); }
    const rahmen = sstep(.42, .55, p); if (rahmen > 0) { const a = w * .3 * rahmen; LK.seg(-490, -103, 0, 490, -103, 0, WEISS, a); LK.seg(490, -103, 0, 490, 877, 0, WEISS, a); LK.seg(490, 877, 0, -490, 877, 0, WEISS, a); LK.seg(-490, 877, 0, -490, -103, 0, WEISS, a); }
    const faden = sstep(.58, .9, p) * (N - 1); let kopf = h;
    if (faden > 0) { for (let k = 0; k < N - 1; k++) { const f = clamp(faden - k); if (f <= 0) break; const A = WE.tafel(k), B = WE.tafel(k + 1); LK.seg(A[0], A[1], 6, mix(A[0], B[0], f), mix(A[1], B[1], f), 6, ROT, w * 1.2); kopf = [mix(A[0], B[0], f), mix(A[1], B[1], f), 6]; } }
    else if (p > .06) { const o = WE.weg(1), m = easeS(sstep(.06, .4, p)), T0 = WE.tafel(0); kopf = [mix(o[0], T0[0], m), mix(0, T0[1], m), mix(o[2], 6, m)]; }
    LK.glow(kopf[0], kopf[1], kopf[2], ROT, w * (24 + 6 * Math.sin(t * 3.1)), 6); } });
// 8 Webstuhl (Station 4): die Kachel wird auf Punktpapier übertragen, Quadrat um Quadrat → die Quadrate werden Löcher einer Karte,
// ein roter Punkt liest Zeile um Zeile → darunter wächst der Stoff: dieselbe Figur, dreimal nebeneinander und immer wieder (Rapport)
const WB = (() => { const G = 24, B = []; const d2 = (x, z, a, b) => { const vx = b[0] - a[0], vz = b[1] - a[1], u = clamp(((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz)); return Math.hypot(x - a[0] - u * vx, z - a[1] - u * vz); };
  for (let r = 0; r < G; r++) { const row = []; for (let c = 0; c < G; c++) { const x = (c + .5) / G * CELL - 60, z = (r + .5) / G * CELL - 60; let m = 9;
      for (const l of MOTIV) { const n = l.p.length, e = l.zu ? n : n - 1; for (let k = 0; k < e; k++) m = Math.min(m, d2(x, z, l.p[k], l.p[(k + 1) % n])); } row.push(m < 2.7 ? 1 : 0); } B.push(row); }
  return { G, B }; })();
SZENEN.push({ dec: .74,
  kam: (LK, q, t) => camSeq(LK, q, [[0, LK.CK(160, 60, 1180, 0, 0, 0, 1050, .02)], [.5, LK.CK(-60, 20, 1200, 0, 0, 0, 1050)], [.64, LK.CK(0, -40, 1560, 0, -70, 0, 1050)], [1, LK.CK(120 + 30 * Math.sin(t * .2), -60, 1500, 0, -70, 0, 1050, -.015)]]),
  mal: (LK, q, w, t) => { const G = WB.G, m = easeS(sstep(.5, .62, q)), sc = mix(1, .42, m), Y = mix(0, 345, m), Z = 30 * sc, auf = sstep(.04, .3, q), loch = sstep(.3, .44, q);
    const vek = 1 - sstep(.12, .3, q); if (vek > .01) kachel(LK, (x, z) => [x * 6, -z * 6, 0], w * .55 * vek);
    const lies = q < .56 ? sstep(.34, .52, q) * G : (sstep(.6, .95, q) * G * 2) % G, lr = Math.min(G - 1, Math.floor(lies));
    for (let r = 0; r < G; r++) for (let c = 0; c < G; c++) { const x = (c + .5 - G / 2) * Z, y = Y - (r + .5 - G / 2) * Z, da = clamp(auf * (G + 6) - r - (c / G) * 3);
      if (!WB.B[r][c]) { if (da > 0 && m < .9) LK.pt(x, y, 0, ASCHE, w * 1.1 * da * (1 - m)); continue; } if (da <= 0) continue;
      const h = Z * mix(.42, .2, loch), a = w * mix(.5, .7, loch) * da * (r === lr && loch > .5 ? 1.7 : 1), col = (r + c) % 2 ? GOLD : WEISS;
      if (loch < .5) { LK.seg(x - h, y - h, 0, x + h, y - h, 0, col, a); LK.seg(x + h, y - h, 0, x + h, y + h, 0, col, a); LK.seg(x + h, y + h, 0, x - h, y + h, 0, col, a); LK.seg(x - h, y + h, 0, x - h, y - h, 0, col, a); }
      else { LK.seg(x - h, y, 0, x, y - h, 0, col, a); LK.seg(x, y - h, 0, x + h, y, 0, col, a); LK.seg(x + h, y, 0, x, y + h, 0, col, a); LK.seg(x, y + h, 0, x - h, y, 0, col, a); } }
    const rahmen = loch * w * .3, hb = G / 2 * Z + 6 * sc; if (rahmen > 0) { LK.seg(-hb, Y - hb, 0, hb, Y - hb, 0, WEISS, rahmen); LK.seg(hb, Y - hb, 0, hb, Y + hb, 0, WEISS, rahmen); LK.seg(hb, Y + hb, 0, -hb, Y + hb, 0, WEISS, rahmen); LK.seg(-hb, Y + hb, 0, -hb, Y - hb, 0, WEISS, rahmen); }
    let kopf = [(-G / 2 - 1) * Z, Y - (lr + .5 - G / 2) * Z, 0];
    // Stoff: drei Rapporte nebeneinander, zwei untereinander; Kette senkrecht, der Schuss liegt, wo die Karte ein Loch hat
    const stoff = sstep(.6, .95, q) * G * 2; if (m > .5) { const S = 13.6, x0 = -1.5 * G * S, y0 = 150, voll = Math.floor(stoff), al = w * sstep(.5, 1, m);
      for (let c = 0; c <= G * 3; c += 1) LK.seg(x0 + c * S, y0, 0, x0 + c * S, y0 - Math.max(1, stoff) * S, 0, ASCHE, al * .16);
      for (let r = 0; r <= Math.min(G * 2 - 1, voll); r++) { const row = WB.B[r % G], y = y0 - (r + .5) * S, neu = r === voll, f = neu ? stoff - voll : 1;
        for (let k = 0; k < 3; k++) for (let c = 0; c < G; c++) { if (!row[c] || (neu && (k * G + c) / (G * 3) > f)) continue; const x = x0 + (k * G + c) * S; LK.seg(x + 1.5, y, 0, x + S - 1.5, y, 0, k === 1 ? GOLD : WEISS, al * (neu ? 1.2 : .62)); } }
      if (stoff > 0 && stoff < G * 2) kopf = [x0 + (stoff - voll) * G * 3 * S, y0 - (voll + .5) * S, 0]; }
    if (q > .32) LK.glow(kopf[0], kopf[1], kopf[2], ROT, w * (24 + 6 * Math.sin(t * 3.1)), 5); else LK.glow(0, 0, 4, ROT, w * 22 * vek, 5); } });
// 9 Lehre (Station 5): aus einem einzigen Strich wird durch Regeln das Muster: spiegeln, drehen, verschieben (Grammatik) →
// dann ein Muster ohne Zeichner: zwei Stoffe, die aufeinander wirken und sich ausbreiten (Turing 1952), als Feld von Lichtpunkten
const LE = (() => { const T = []; for (const l of MOTIV) { const n = l.p.length, e = l.zu ? n : n - 1; for (let k = 0; k < e; k++) { const a = l.p[k], b = l.p[(k + 1) % n];
      for (let i = 0; i < 6; i++) { const u0 = i / 6, u1 = (i + 1) / 6, x0 = mix(a[0], b[0], u0), z0 = mix(a[1], b[1], u0), x1 = mix(a[0], b[0], u1), z1 = mix(a[1], b[1], u1);
        let w = Math.atan2(-(z0 + z1) / 2, (x0 + x1) / 2); if (w < 0) w += TAU; T.push([x0, z0, x1, z1, Math.min(7, Math.floor(w / (Math.PI / 4))), l.c]); } } }
  // Reaktion und Diffusion (Gray-Scott), in kleinen Portionen vorgerechnet, damit die Seite dabei nicht stockt
  const N = 48, U = new Float32Array(N * N).fill(1), V = new Float32Array(N * N), U2 = new Float32Array(N * N), V2 = new Float32Array(N * N), B = [];
  for (let s = 0; s < 9; s++) { const cx = 6 + Math.floor(hash(s * 3.3 + 80) * (N - 12)), cy = 6 + Math.floor(hash(s * 5.9 + 81) * (N - 12)); for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { V[(cy + y) * N + cx + x] = 1; U[(cy + y) * N + cx + x] = .5; } }
  let u = U, v = V, un = U2, vn = V2, schritt = 0; const ENDE = 4200, JE = 210;
  const bild = () => { const b = new Uint8Array(N * N); for (let i = 0; i < b.length; i++) b[i] = Math.min(255, v[i] * 640); B.push(b); }; bild();
  function rechne() { for (let r = 0; r < 42 && schritt < ENDE; r++, schritt++) { for (let y = 0; y < N; y++) { const ym = (y + N - 1) % N * N, yp = (y + 1) % N * N, y0 = y * N; for (let x = 0; x < N; x++) { const xm = (x + N - 1) % N, xp = (x + 1) % N, i = y0 + x, a = u[i], b = v[i];
          const lu = u[y0 + xm] + u[y0 + xp] + u[ym + x] + u[yp + x] - 4 * a, lv = v[y0 + xm] + v[y0 + xp] + v[ym + x] + v[yp + x] - 4 * b, abb = a * b * b;
          un[i] = a + (.16 * lu - abb + .029 * (1 - a)); vn[i] = b + (.08 * lv + abb - .086 * b); } } let t = u; u = un; un = t; t = v; v = vn; vn = t; if ((schritt + 1) % JE === 0) bild(); }
    if (schritt < ENDE) (window.requestIdleCallback || (f => setTimeout(f, 30)))(rechne, { timeout: 400 }); }
  if (typeof window !== 'undefined') setTimeout(rechne, 1500);
  return { T, N, B }; })();
SZENEN.push({ dec: .74,
  kam: (LK, q, t) => camSeq(LK, q, [[0, LK.CK(120, 40, 1180, 0, 0, 0, 1050, .02)], [.3, LK.CK(-80, 20, 1220, 0, 0, 0, 1050)], [.5, LK.CK(0, 0, 1480, 0, 0, 0, 1050)], [1, LK.CK(160 + 40 * Math.sin(t * .2), -220, 1420, 0, 0, 0, 1050, -.02)]]),
  mal: (LK, q, w, t) => { const sc = mix(4.2, 1.55, easeS(sstep(.32, .48, q))), sek = q < .14 ? 1 : q < .22 ? 2 : 2 + Math.min(6, Math.floor(sstep(.22, .34, q) * 3 + .001) * 2), ring = sstep(.36, .5, q) * 3, turing = sstep(.5, .62, q), al = w * mix(.6, .1, turing);
    const neu = q < .14 ? sstep(.02, .13, q) : q < .22 ? sstep(.14, .21, q) : 1;
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const rg = Math.max(Math.abs(i), Math.abs(j)), da = rg === 0 ? 1 : clamp(ring - rg + 1); if (da <= 0) continue; const ox = i * CELL * sc, oy = j * CELL * sc;
      for (const [x0, z0, x1, z1, s, c] of LE.T) { if (rg === 0 && s >= sek) continue; const f = rg === 0 && s === sek - 1 && q < .22 ? neu : 1; if (f <= 0) continue;
        LK.seg(ox + x0 * sc, oy - z0 * sc, 0, ox + mix(x0, x1, f) * sc, oy - mix(z0, z1, f) * sc, 0, c ? WEISS : GOLD, al * da * (rg === 0 && q < .34 && s === 0 ? 1.5 : 1)); } }
    // Achsen: die Regeln
    const ax = sstep(.1, .16, q) * (1 - sstep(.36, .46, q)) * w * .3, L = 86 * sc; if (ax > 0) for (let k = 0; k < (q < .22 ? 2 : 4); k++) { const a = k * Math.PI / 4; LK.seg(-L * Math.cos(a), -L * Math.sin(a), 0, L * Math.cos(a), L * Math.sin(a), 0, ASCHE, ax); }
    if (q < .5) { const P = LE.T[0], sp = [mix(P[0], P[2], neu) * sc, -mix(P[1], P[3], neu) * sc]; LK.glow(q < .14 ? sp[0] : 0, q < .14 ? sp[1] : 0, 4, ROT, w * (24 + 6 * Math.sin(t * 3.1)), 5); }
    if (turing > 0 && LE.B.length) { const N = LE.N, Z = 7 * CELL * 1.55 / N, fi = sstep(.6, .96, q) * (LE.B.length - 1), i0 = Math.floor(fi), i1 = Math.min(LE.B.length - 1, i0 + 1), fr = fi - i0, A = LE.B[i0], C = LE.B[i1];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = mix(A[y * N + x], C[y * N + x], fr) / 255; if (v < .16) continue; LK.glow((x + .5 - N / 2) * Z, (N / 2 - y - .5) * Z, 2, v > .55 ? GOLD : WEISS, w * turing * 7 * v, 3.2); }
      LK.glow(0, 0, 4, ROT, w * turing * (22 + 6 * Math.sin(t * 3.1)), 5); } } });
// 10 Hand (Station 1): Striche, einer nach dem andern (ritzen) → Bänder über und unter einander, abwechselnd hell und golden (flechten) →
// breite Bahnen und darunter Wurzeln, die sich verzweigen (die Körperstreifen aus Reel 23)
const HA = (() => { const strich = (i, quer) => { const P = [], x0 = (i - 4) * 62 + (quer ? 120 : -120); for (let k = 0; k <= 24; k++) { const u = k / 24, wob = 7 * Math.sin(u * 5 + i * 1.7 + (quer ? 2 : 0)) + 5 * gauss(i * 31 + k * 3.1 + (quer ? 500 : 0));
        P.push([x0 + (quer ? -1 : 1) * mix(-120, 120, u) + wob, mix(250, -250, u) + 6 * gauss(i * 17 + k + 900)]); } return P; };
  const S = []; for (let i = 0; i < 9; i++) S.push(strich(i, false)); for (let i = 0; i < 9; i++) S.push(strich(i, true));
  const B = []; for (let b = 0; b < 6; b++) { const L = []; for (let l = 0; l < 7; l++) { const P = []; for (let k = 0; k <= 60; k++) { const x = -1250 + k / 60 * 2500; P.push([x, 0, -560 + b * 210 + 80 * Math.sin(x * .0028 + b * 1.7) + (l - 3) * 14]); } L.push(P); } B.push(L); }
  let saat = 2303; const zf = () => { saat |= 0; saat = saat + 0x6D2B79F5 | 0; let t = Math.imul(saat ^ saat >>> 15, 1 | saat); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const R = []; let grenze = 0; const wachs = (x, y, z, dx, dy, dz, geb, tiefe) => { for (let s = 0; s < 26 && R.length < grenze; s++) { dx += (zf() - .5) * .5; dz += (zf() - .5) * .5; dy = -.9 + (zf() - .5) * .3; const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
      const len = 24 + zf() * 10, nx = x + dx * len, ny = y + dy * len, nz = z + dz * len; R.push([x, y, z, nx, ny, nz, geb, tiefe]); x = nx; y = ny; z = nz; geb += .035; if (tiefe < 3 && zf() < .09) wachs(x, y, z, -dz + (zf() - .5), dy, dx + (zf() - .5), geb, tiefe + 1); } };
  for (let k = 0; k < 14; k++) { grenze = R.length + 150; const p = B[k % 6][3][6 + Math.floor(zf() * 48)]; wachs(p[0], 0, p[2], zf() - .5, -1, zf() - .5, zf() * .25, 0); }
  return { S, B, R }; })();
SZENEN.push({ dec: .74,
  kam: (LK, q, t) => camSeq(LK, q, [[0, LK.CK(90, 30, 1100, 0, 0, 0, 1050, .02)], [.34, LK.CK(-40, 10, 1150, 0, 0, 0, 1050)], [.6, LK.CK(40, 0, 1220, 0, 0, 0, 1050, -.01)], [.7, LK.CK(-260, 1250, 1250, 0, 0, -80, 1050, .03)],
    [.84, LK.CK(480, 620, 1650, 0, -160, 0, 1050)], [1, LK.CK(1050 + 40 * Math.sin(t * .2), -500, 1100, 0, -360, 0, 1050, .05)]]),
  mal: (LK, q, w, t) => { const ritz = 1 - sstep(.32, .4, q), flecht = sstep(.34, .42, q) * (1 - sstep(.62, .7, q)), bahn = sstep(.64, .72, q); let kopf = null;
    if (ritz > 0) { const f = sstep(.02, .32, q) * 18; for (let i = 0; i < 18 && i < f; i++) { const P = HA.S[i], u = clamp(f - i), n = Math.floor(u * 24);
        for (let k = 0; k < n; k++) LK.seg(P[k][0], P[k][1], 0, P[k + 1][0], P[k + 1][1], 0, i < 9 ? WEISS : GOLD, w * .62 * ritz); if (u < 1) kopf = [P[n][0], P[n][1], 4]; } }
    if (flecht > 0) { const N = 8, A = 62, H = N * A / 2, sch = sstep(.36, .6, q) * N, al = w * .6 * flecht;
      for (let j = 0; j < N; j++) { const x = (j + .5) * A - H; for (let i = 0; i <= N; i++) { const y0 = H - i * A + A * .5, y1 = y0 - A, oben = i < N && (i + j) % 2 === 1 && i < sch; // Kette liegt oben, wo kein Schuss darüber geht
          for (const o of [-9, 0, 9]) { if (i === 0) LK.seg(x + o, H + 40, 0, x + o, H - A * .5 + 13, 0, WEISS, al); if (i < N) { const mitte = H - (i + .5) * A, drueber = i < sch && (i + j) % 2 === 0;
              if (!drueber) LK.seg(x + o, mitte + 13, 0, x + o, mitte - 13, 0, WEISS, al); LK.seg(x + o, mitte - 13, 0, x + o, mitte - A + 13, 0, WEISS, al); } } } }
      for (let i = 0; i < N && i < sch; i++) { const y = H - (i + .5) * A, u = clamp(sch - i), xe = mix(-H - 40, H + 40, u), c = i % 2 ? GOLD : WEISS;
        for (let j = -1; j < N; j++) { const xa = j < 0 ? -H - 40 : (j + .5) * A - H + ((i + j) % 2 === 0 ? -13 : 13), xb = j === N - 1 ? H + 40 : (j + 1.5) * A - H + ((i + j + 1) % 2 === 0 ? -13 : 13), a0 = Math.min(xa, xe), b0 = Math.min(xb, xe); if (b0 <= a0) continue;
          for (const o of [-9, 0, 9]) LK.seg(a0, y + o, 2, b0, y + o, 2, c, al * 1.1); }
        for (let j = 0; j < N; j++) if ((i + j) % 2 === 0) { const xa = (j + .5) * A - H - 13, xb = xa + 26; if (xa < xe) for (const o of [-9, 0, 9]) LK.seg(xa, y + o, 2, Math.min(xb, xe), y + o, 2, c, al * 1.1); }
        if (u < 1) kopf = [xe, y, 6]; } }
    if (bahn > 0) { HA.B.forEach((L, b) => { const p = sstep(.66 + b * .012, .8 + b * .012, q); if (p <= 0) return; L.forEach(P => { const n = Math.floor(p * 60); for (let k = 0; k < n; k++) LK.seg(P[k][0], 0, P[k][2], P[k + 1][0], 0, P[k + 1][2], b % 2 ? GOLD : WEISS, w * .24 * bahn * (1 - .45 * sstep(.86, 1, q))); }); });
      const g = sstep(.78, .99, q) * 2.2; if (g > 0) for (const [x0, y0, z0, x1, y1, z1, geb, tf] of HA.R) { const u = clamp((g - geb) * 4); if (u <= 0) continue; LK.seg(x0, y0, z0, mix(x0, x1, u), mix(y0, y1, u), mix(z0, z1, u), tf % 2 ? GOLD : WEISS, w * (.85 - tf * .12) * bahn); }
      const P = HA.B[2][3], n = Math.min(60, Math.floor(sstep(.66, .84, q) * 60)); kopf = [P[n][0], 6, P[n][2]]; }
    if (!kopf) kopf = [0, 0, 4]; LK.glow(kopf[0], kopf[1], kopf[2], ROT, w * (24 + 6 * Math.sin(t * 3.1)), 5); } });
// 11 Werkzeug «Spur»: Die Striche aus dem Zeichenfeld (in Zellkoordinaten −1…1) werden nach einer Regel wiederholt.
// Regeln auf dem Quadratgitter: nur verschieben · dazu spiegeln (zwei Achsen) · dazu drehen (Vierteldrehungen) · alles (acht Bilder je Zelle)
const SP = { regel: 'alles', striche: [], n: 4,
  ops: { verschieben: [[1, 0, 0, 1]], spiegeln: [[1, 0, 0, 1], [-1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, -1]], drehen: [[1, 0, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0]],
    alles: [[1, 0, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0], [-1, 0, 0, 1], [1, 0, 0, -1], [0, 1, 1, 0], [0, -1, -1, 0]] } };
// Anfang: ein Haken und ein kurzer Bogen, damit das Feld nicht leer ist
SP.striche = [(() => { const P = []; for (let k = 0; k <= 22; k++) { const u = k / 22; P.push([.12 + .62 * u, .78 - .55 * u - .32 * Math.sin(u * Math.PI)]); } return P; })(), (() => { const P = []; for (let k = 0; k <= 10; k++) { const a = k / 10 * 1.7 + .2; P.push([.2 + .2 * Math.cos(a), .3 + .2 * Math.sin(a)]); } return P; })()];
SZENEN.push({ dec: .74,
  kam: (LK, q, t, S) => { const A = 2 * 150 * SP.n, s = Math.min(LK.W * .92 / A, LK.H * S.buehne * .92 / A), z = 1100 * LK.u / s, ty = (S.cy - S.buehne / 2 - .015) * LK.H / s; return LK.CK(0, z, ty + 90, 0, 0, ty, 1100); },
  mal: (LK, q, w, t) => { const h = 150, n = SP.n, O = SP.ops[SP.regel], a = w * .5;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const cx = (c - (n - 1) / 2) * 2 * h, cz = (r - (n - 1) / 2) * 2 * h;
      O.forEach((o, oi) => { const col = oi % 2 ? GOLD : WEISS; for (const P of SP.striche) for (let k = 1; k < P.length; k++) { const x0 = P[k - 1][0], y0 = P[k - 1][1], x1 = P[k][0], y1 = P[k][1];
          LK.seg(cx + (o[0] * x0 + o[1] * y0) * h, 0, cz + (o[2] * x0 + o[3] * y0) * h, cx + (o[0] * x1 + o[1] * y1) * h, 0, cz + (o[2] * x1 + o[3] * y1) * h, col, a); } }); }
    const L = SP.striche[SP.striche.length - 1]; if (L && L.length) { const e = L[L.length - 1], c0 = (1 - (n - 1) / 2) * 2 * h; LK.glow(c0 + e[0] * h, 0, c0 + e[1] * h, ROT, w * (22 + 6 * Math.sin(t * 3.1)), 5); } } });
// 12 Werkzeug «Webstuhl»: Das Kartenfeld (zwölf Karten zu zwölf Stellen, 1 = Loch) wird Karte um Karte gelesen, je Schuss eine.
// Nach Menabrea 1843 nimmt die geschlossene Karte den Stab mit und hebt den Kettfaden; durch ein Loch geht der Stab, der Faden bleibt liegen.
// Im Bild: gehobene Kette golden und senkrecht, sonst liegt der Schuss quer. Das Tuch steht still (36 Reihen, drei Rapporte), der rote Punkt
// schreibt Reihe um Reihe und beginnt unten angekommen wieder oben: Wer die Karten ändert, sieht es ab der Reihe, die gerade entsteht.
// S.still (Bild mitnehmen, ruhige Fassung): das fertige Tuch aus den Karten, ohne Lauf.
const WS = (() => { const G = 12, REP = 3, R = 36, K = []; for (let r = 0; r < G; r++) K.push(new Uint8Array(G));
  const V = { raute: (r, c) => (Math.abs(c - 5.5) + Math.abs(r - 5.5)) % 4 < 2, koeper: (r, c) => (((c - r) % 4) + 4) % 4 < 2, leinwand: (r, c) => (r + c) % 2 === 0, leer: () => false };
  const o = { G, REP, R, K, stoff: new Array(R).fill(null), wann: new Array(R).fill(0), pos: 0, karte: 0, f: 0, n: 0, tl: 0,
    vorlage(name) { for (let r = 0; r < G; r++) for (let c = 0; c < G; c++) K[r][c] = V[name](r, c) ? 1 : 0; },
    schritt(t) { const dt = clamp(t - o.tl, 0, .1); o.tl = t; o.f += dt * 3; while (o.f >= 1) { o.f -= 1; o.stoff[o.pos] = K[o.karte].slice(); o.wann[o.pos] = o.n; o.pos = (o.pos + 1) % R; o.karte = o.pos % G; o.n++; } } };
  o.vorlage('raute'); return o; })();
SZENEN.push({ dec: .74,
  kam: (LK, q, t, S) => { const A = 1090, s = Math.min(LK.W * .92 / A, LK.H * S.buehne * .92 / A), z = 1100 * LK.u / s, ty = (S.cy - S.buehne / 2 - .015) * LK.H / s; return LK.CK(0, z, ty + 90, 0, 0, ty, 1100); },
  mal: (LK, q, w, t, S) => { const G = WS.G, C = G * WS.REP, R = WS.R, s = 25, x0 = -C * s / 2, zt = -R * s / 2 + 2 * s, still = !!(S && S.still); if (!still) WS.schritt(t);
    const f = still ? 1 : WS.f, akt = WS.K[WS.karte], rueck = WS.n % 2 === 1;
    // eine Reihe: teil = 0 ganz · 1 nur was der Schuss schon gelegt hat · 2 nur was noch vor ihm liegt
    const zeile = (row, z, a, teil) => { for (let c = 0; c < C; c++) { if (teil) { const neu = (rueck ? C - c - .5 : c + .5) / C <= f; if (neu !== (teil === 1)) continue; } const x = x0 + (c + .5) * s;
        if (row[c % G]) LK.seg(x - .42 * s, 0, z, x + .42 * s, 0, z, WEISS, a * .55); else LK.seg(x, 0, z - .42 * s, x, 0, z + .42 * s, GOLD, a); } };
    // Kette: über dem Tuch laufen die Fäden ein; die gehobenen (Karte geschlossen) leuchten
    for (let c = 0; c < C; c++) { const x = x0 + (c + .5) * s, auf = !still && !akt[c % G]; LK.seg(x, 0, zt - 4 * s, x, 0, zt - 1.5 * s, auf ? GOLD : ASCHE, w * (auf ? .5 : .16)); }
    if (still) { for (let i = 0; i < R; i++) zeile(WS.K[i % G], zt + i * s, w * .62, 0); LK.glow(x0 + C * s + 14, 0, zt + (R - 1) * s, ROT, w * 22, 5); return; }
    for (let i = 0; i < R; i++) { const row = WS.stoff[i], z = zt + i * s, a = w * mix(.74, .34, clamp((WS.n - WS.wann[i]) / R)); if (i === WS.pos) { if (row) zeile(row, z, w * .3, 2); zeile(akt, z, w * .9, 1); } else if (row) zeile(row, z, a, 0); }
    LK.glow(x0 + (rueck ? 1 - f : f) * C * s, 0, zt + WS.pos * s, ROT, w * (22 + 6 * Math.sin(t * 3.1)), 5); } });
// 13 Werkzeug «Wachstum»: Reaktion und Diffusion nach Gray und Scott auf einem Feld von 64 × 64 Zellen (Rand an Rand geschlossen), live gerechnet.
// Zwei Zahlen: F (Zufuhr des einen Stoffs) und k (Abbau des andern). Das Feld bleibt stehen, wenn sich die Zahlen ändern, und wächst unter den
// neuen weiter. Dieselben Zahlen geben darum nicht immer dasselbe Bild: Flecken bleiben bei den Zahlen der Streifen Flecken, frisch gesät werden es Streifen.
// S.still (Bild mitnehmen, ruhige Fassung): das Feld, wie es steht, ohne weiterzurechnen; die Seite rechnet dann mit WA.vor() auf Vorrat.
const WA = (() => { const N = 64, M = N * N; let u = new Float32Array(M), v = new Float32Array(M), un = new Float32Array(M), vn = new Float32Array(M);
  const o = { N, F: .030, k: .061, Fz: .030, kz: .061, saat: 0, tl: 0, ort: [0, 0], feld: () => v,
    saeen() { u.fill(1); v.fill(0); o.saat++; for (let s = 0; s < 10; s++) { const cx = 4 + Math.floor(hash(o.saat * 17.3 + s * 3.1) * (N - 8)), cy = 4 + Math.floor(hash(o.saat * 29.7 + s * 5.9 + 81) * (N - 8)); if (!s) o.ort = [cx, cy];
        for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { v[(cy + y) * N + cx + x] = 1; u[(cy + y) * N + cx + x] = .5; } } },
    vor(n) { const F = o.F, fk = o.F + o.k; for (let r = 0; r < n; r++) { for (let y = 0; y < N; y++) { const ym = (y + N - 1) % N * N, yp = (y + 1) % N * N, y0 = y * N; for (let x = 0; x < N; x++) { const xm = (x + N - 1) % N, xp = (x + 1) % N, i = y0 + x, a = u[i], b = v[i], abb = a * b * b;
            un[i] = a + .16 * (u[y0 + xm] + u[y0 + xp] + u[ym + x] + u[yp + x] - 4 * a) - abb + F * (1 - a); vn[i] = b + .08 * (v[y0 + xm] + v[y0 + xp] + v[ym + x] + v[yp + x] - 4 * b) + abb - fk * b; } } let t = u; u = un; un = t; t = v; v = vn; vn = t; } },
    // die Zahlen gleiten zum Ziel der Regler (ein Sprung löscht das Feld oft aus, ein Gleiten nicht; in Python nachgerechnet, 13.12.2026)
    schritt(t) { const dt = clamp(t - o.tl, 0, .1), n = Math.round(dt * 420); o.tl = t; o.F += clamp(o.Fz - o.F, -2.5e-5 * n, 2.5e-5 * n); o.k += clamp(o.kz - o.k, -1e-5 * n, 1e-5 * n); o.vor(n); },
    // erloschen (nichts mehr da) · gleich (der Stoff füllt alles, kein Muster) · muster
    lage() { let m = 0, q = 0; for (let i = 0; i < M; i++) { m += v[i]; q += v[i] * v[i]; } m /= M; return q / M - m * m > 2e-5 ? 'muster' : m < .02 ? 'erloschen' : 'gleich'; } };
  o.saeen(); return o; })();
SZENEN.push({ dec: .74,
  kam: (LK, q, t, S) => { const A = 1130, s = Math.min(LK.W * .92 / A, LK.H * S.buehne * .92 / A), z = 1100 * LK.u / s, ty = (S.cy - S.buehne / 2 - .015) * LK.H / s; return LK.CK(0, z, ty + 90, 0, 0, ty, 1100); },
  mal: (LK, q, w, t, S) => { if (!(S && S.still)) WA.schritt(t); const N = WA.N, Z = 15.5, v = WA.feld(), h = N / 2;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const b = Math.min(1, v[y * N + x] * 2.5); if (b < .16) continue; const X = (x + .5 - h) * Z, Y = (y + .5 - h) * Z, c = b > .55 ? GOLD : WEISS, al = w * b; LK.pt(X, 0, Y, c, al * 1.5); LK.pt(X - 2.4, 0, Y, c, al * .55); LK.pt(X + 2.4, 0, Y, c, al * .55); LK.pt(X, 0, Y - 2.4, c, al * .55); LK.pt(X, 0, Y + 2.4, c, al * .55); }
    LK.glow((WA.ort[0] + .5 - h) * Z, 0, (WA.ort[1] + .5 - h) * Z, ROT, w * (22 + 6 * Math.sin(t * 3.1)), 5); } });
// 14 Werkzeug «Was sieht die Maschine?»: eine kleine, durchschaubare Mustererkennung. Von fünf Formen hat sie je 150 verwackelte Beispiele gesehen,
// die die Seite selbst erzeugt, und sich je den Durchschnitt gemerkt. Eine Zeichnung wird zurechtgerückt (Rahmen um die Striche, auf 16 × 16 Felder
// gerastert) und mit den fünf Durchschnitten verglichen (Korrelation nach Pearson). Erkannt ist, was über der Schwelle liegt und vorn ist.
// Die Schwelle ist verstellbar (o.schwelle, Regler der Seite; Anfang 0.42): je tiefer, desto eher sieht die Maschine auch in zufälligen Punkten eine Form.
// Störung: zusätzliche Punkte im Raster der Maschine, gezielt (dort, wo sie den Vorsprung der erkannten Form am meisten verkleinern) oder zufällig.
// Nachgerechnet am 13.12.2026 (je 400 neue Beispiele): 385, 381, 398, 368, 400 richtig; ein Quadrat und ein liegendes Kreuz erkennt sie nicht (nie gezeigt);
// in zufälligen Punkten sah sie bei dieser Schwelle nie etwas; gezielt genügen im Mittel 7 bis 14 Störpunkte, zufällig braucht es 21 bis 53.
const MS = (() => { const G = 16, M = G * G, NAMEN = ['Kreis', 'Kreuz', 'Dreieck', 'Streifen', 'Zickzack'], MIT = ['einen Kreis', 'ein Kreuz', 'ein Dreieck', 'Streifen', 'ein Zickzack'], SCHWELLE = .42;
  // Striche (Listen von [x, y], beliebige Einheit) → Raster: Rahmen auf die Mitte, Seitenverhältnis bleibt, weicher Pinsel
  function raster(striche) { const x = new Float32Array(M); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, n = 0; for (const P of striche) for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); n++; }
    if (n < 2) return { x, rahmen: null }; const d = Math.max(x1 - x0, y1 - y0, 1e-6), s = 11.5 / d, ox = 8 - (x0 + x1) / 2 * s, oy = 8 - (y0 + y1) / 2 * s;
    for (const P of striche) for (let k = 1; k < P.length; k++) { const ax = P[k - 1][0] * s + ox, ay = P[k - 1][1] * s + oy, bx = P[k][0] * s + ox, by = P[k][1] * s + oy, L = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 3));
      for (let i = 0; i <= L; i++) { const px = mix(ax, bx, i / L), py = mix(ay, by, i / L), cx = Math.floor(px), cy = Math.floor(py); for (let j = -1; j <= 1; j++) for (let h = -1; h <= 1; h++) { const gx = cx + h, gy = cy + j; if (gx < 0 || gy < 0 || gx >= G || gy >= G) continue; const r2 = (gx + .5 - px) ** 2 + (gy + .5 - py) ** 2, v = Math.exp(-r2 / .5); if (v > x[gy * G + gx]) x[gy * G + gx] = v; } } }
    return { x, rahmen: { s, ox, oy } }; }
  // die fünf Formen als Linienzüge, mit Zufall z() in −1…1: gedreht, gestaucht, verwackelt
  function form(c, z) { const P = [], dr = z() * .22, sx = 1 + z() * .22, sy = 1 + z() * .22, wk = .035 + .03 * Math.abs(z()), T = (x, y) => { const X = x * sx + z() * wk, Y = y * sy + z() * wk, co = Math.cos(dr), si = Math.sin(dr); return [X * co - Y * si, X * si + Y * co]; };
    const zug = (E, zu) => { const Q = [], n = zu ? E.length : E.length - 1; for (let k = 0; k < n; k++) { const a = E[k], b = E[(k + 1) % E.length]; for (let i = 0; i < 8; i++) Q.push(T(mix(a[0], b[0], i / 8), mix(a[1], b[1], i / 8))); } const e = zu ? E[0] : E[E.length - 1]; Q.push(T(e[0], e[1])); return Q; };
    if (c === 0) { const Q = [], a0 = z() * 3; for (let k = 0; k <= 34; k++) { const a = a0 + k / 32 * TAU; Q.push(T(Math.cos(a), Math.sin(a))); } P.push(Q); }
    else if (c === 1) { const v = z() * .25, h = z() * .25; /* nur das stehende Kreuz */ P.push(zug([[-1, h], [1, h]])); P.push(zug([[v, -1], [v, 1]])); }
    else if (c === 2) P.push(zug([[0, -1], [1, .8], [-1, .8]], true));
    else if (c === 3) { for (const y of [-.8, 0, .8]) P.push(zug([[-1, y + z() * .08], [1, y + z() * .08]])); }
    else { const n = 3 + (z() > .2 ? 1 : 0), E = []; for (let k = 0; k <= n * 2; k++) E.push([-1 + k / n, k % 2 ? -.55 : .55]); P.push(zug(E)); }
    return P; }
  const MU = [], MU0 = []; for (let c = 0; c < 5; c++) { const m = new Float32Array(M); let s = c * 1000 + 7; const z = () => hash(s++) * 2 - 1; for (let k = 0; k < 150; k++) { const r = raster(form(c, z)).x; for (let i = 0; i < M; i++) m[i] += r[i] / 150; } MU.push(m); let a = 0; for (let i = 0; i < M; i++) a += m[i]; a /= M; const m0 = new Float32Array(M); let q = 0; for (let i = 0; i < M; i++) { m0[i] = m[i] - a; q += m0[i] * m0[i]; } q = Math.sqrt(q); for (let i = 0; i < M; i++) m0[i] /= q; MU0.push(m0); }
  // Vergleich: Korrelation des Bildes mit jedem Durchschnitt
  function werte(x) { let a = 0, q = 0; for (let i = 0; i < M; i++) a += x[i]; a /= M; for (let i = 0; i < M; i++) q += (x[i] - a) ** 2; q = Math.sqrt(q); const W = []; for (let c = 0; c < 5; c++) { let s = 0; if (q > 1e-6) { const m = MU0[c]; for (let i = 0; i < M; i++) s += (x[i] - a) * m[i]; s /= q; } W.push(s); } return W; }
  const o = { G, M, NAMEN, MIT, SCHWELLE, schwelle: SCHWELLE, MU, MU0, raster, form, werte, striche: [], stoer: new Uint8Array(M), nStoer: 0, x: new Float32Array(M), bild: new Float32Array(M), W: [0, 0, 0, 0, 0], sieht: -1, ohne: -1, rahmen: null, saat: 0,
    // Bild der Maschine: Raster der Zeichnung, dazu die Störpunkte
    schau() { const r = raster(o.striche); o.rahmen = r.rahmen; o.x = r.x; const b = o.bild = Float32Array.from(r.x); for (let i = 0; i < M; i++) if (o.stoer[i]) b[i] = 1; const W0 = werte(r.x), W = o.W = werte(b);
      const vorn = W => { let k = 0; for (let c = 1; c < 5; c++) if (W[c] > W[k]) k = c; return W[k] >= o.schwelle ? k : -1; }; o.ohne = vorn(W0); o.sieht = vorn(W); return o; },
    // gezielt: n Punkte dorthin, wo sie den Vorsprung der Form am meisten verkleinern, die die Maschine ohne Störung sieht (sonst der vordersten)
    gezielt(n) { let ziel = o.ohne; if (ziel < 0) { ziel = 0; for (let c = 1; c < 5; c++) if (o.W[c] > o.W[ziel]) ziel = c; } for (let r = 0; r < n; r++) { let best = -1, bw = 9; const b = Float32Array.from(o.bild);
        for (let i = 0; i < M; i++) { if (b[i] > .35) continue; const alt = b[i]; b[i] = 1; const W = werte(b); b[i] = alt; let fr = -9; for (let c = 0; c < 5; c++) if (c !== ziel && W[c] > fr) fr = W[c]; const w = W[ziel] - fr; if (w < bw) { bw = w; best = i; } } if (best < 0) break; o.stoer[best] = 1; o.nStoer++; o.schau(); } },
    zufall(n) { for (let r = 0; r < n; r++) { for (let v = 0; v < 40; v++) { const i = Math.floor(hash(++o.saat * 7.13 + 500) * M); if (!o.stoer[i] && o.bild[i] <= .35) { o.stoer[i] = 1; o.nStoer++; break; } } } o.schau(); },
    ruhe() { o.stoer.fill(0); o.nStoer = 0; o.schau(); } };
  // Anfang: ein Kreis, wie von Hand, in den Einheiten des Zeichenfelds (−1…1)
  { let s = 4242; const z = () => hash(s++) * 2 - 1; o.striche = form(0, z).map(P => P.map(p => [p[0] * .62, p[1] * .62])); o.schau(); }
  return o; })();
SZENEN.push({ dec: .74,
  kam: (LK, q, t, S) => { const A = 1130, s = Math.min(LK.W * .92 / A, LK.H * S.buehne * .92 / A), z = 1100 * LK.u / s, ty = (S.cy - S.buehne / 2 - .015) * LK.H / s; return LK.CK(0, z, ty + 90, 0, 0, ty, 1100); },
  // das Raster der Maschine: golden, was für ihre Antwort spricht · hell, was sonst gezeichnet ist · blass, was sie an der Stelle erwartet hätte · rot die Störung
  mal: (LK, q, w0, t, S) => { const w = w0 * (S && S.still ? 2.4 : 1), G = MS.G, Z = 60, h = G / 2, b = MS.bild, k = MS.sieht, mu = k >= 0 ? MS.MU[k] : null, m0 = k >= 0 ? MS.MU0[k] : null; let top = -1, tv = 0;
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const i = y * G + x, X = (x + .5 - h) * Z, Y = (y + .5 - h) * Z, v = b[i];
      if (MS.stoer[i]) { LK.glow(X, 0, Y, ROT, w * 10, 9); continue; }
      if (v > .12) { const fuer = !!m0 && m0[i] > 0, c = fuer ? GOLD : WEISS, a = w * v * (fuer ? 2.3 : .8); for (let j = -1; j <= 1; j++) for (let e = -1; e <= 1; e++) LK.pt(X + e * 15, 0, Y + j * 15, c, a); if (fuer && v * m0[i] > tv) { tv = v * m0[i]; top = i; } }
      else if (mu && mu[i] > .3) LK.pt(X, 0, Y, ASCHE, w * 2.2 * mu[i]); else LK.pt(X, 0, Y, ASCHE, w * .4); }
    if (!MS.nStoer && top >= 0) LK.glow((top % G + .5 - h) * Z, 0, (Math.floor(top / G) + .5 - h) * Z, ROT, w * (22 + 6 * Math.sin(t * 3.1)), 5); } });
// 15 Werkzeug «Von Hand zu Hand» (im Konzept «Wandern»): Ein Motiv wird von Halt zu Halt kopiert, immer von der letzten Kopie, auf eine von drei Arten.
// hand: die Linie verwackelt (weiche Wellen, kein Zittern), Ecken runden sich, das Ganze dreht und dehnt sich um ein Weniges · druck: seitenverkehrt ·
// web: die Linie muss auf ein Raster (Punktpapier, Station 4), Stufen statt Schrägen. Das sind drei Regeln dieser Seite, keine Aussage über einen Ort.
// Jede Kopie hat gleich viele Punkte je Strich wie die vorige (K), damit die Reise von Halt zu Halt als Verwandlung gezeichnet werden kann.
const WD = (() => { const K = 36, MAX = 12;
  const abtasten = P => { const L = [0]; for (let k = 1; k < P.length; k++) L.push(L[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1])); const T = L[L.length - 1] || 1e-6, Q = []; let j = 1;
    for (let i = 0; i < K; i++) { const d = i / (K - 1) * T; while (j < P.length - 1 && L[j] < d) j++; const f = clamp((d - L[j - 1]) / Math.max(1e-9, L[j] - L[j - 1])); Q.push([mix(P[j - 1][0], P[j][0], f), mix(P[j - 1][1], P[j][1], f)]); } return Q; };
  const zu = P => Math.hypot(P[0][0] - P[K - 1][0], P[0][1] - P[K - 1][1]) < .03;
  const ARTEN = {
    hand: (S, n) => { const dr = (hash(n * 7.7 + 1) - .5) * .14, sc = 1 + (hash(n * 3.3 + 2) - .5) * .08, co = Math.cos(dr) * sc, si = Math.sin(dr) * sc;
      return S.map((P, s) => { const g = zu(P), ph = i => hash(n * 31.7 + s * 5.3 + i * 11.1) * TAU, a = [ph(0), ph(1), ph(2), ph(3)];
        const W = P.map((p, k) => { const u = k / (K - 1) * TAU; return [p[0] + .05 * (.7 * Math.sin(u * 2 + a[0]) + .5 * Math.sin(u * 5 + a[1])), p[1] + .05 * (.7 * Math.sin(u * 3 + a[2]) + .5 * Math.sin(u * 4 + a[3]))]; });
        const Q = W.map((p, k) => { if (!g && (k === 0 || k === K - 1)) return p; const v = W[k === 0 ? K - 2 : k - 1], nx = W[k === K - 1 ? 1 : k + 1]; return [.22 * v[0] + .56 * p[0] + .22 * nx[0], .22 * v[1] + .56 * p[1] + .22 * nx[1]]; }); if (g) Q[K - 1] = Q[0].slice();
        return Q.map(p => [clamp(p[0] * co - p[1] * si, -1.12, 1.12), clamp(p[0] * si + p[1] * co, -1.12, 1.12)]); }); },
    druck: S => S.map(P => P.map(p => [-p[0], p[1]])),
    web: S => S.map(P => { const R = .2, Q = []; P.forEach((p, k) => { let x = Math.round(p[0] / R) * R, y = Math.round(p[1] / R) * R; if (k) { const v = Q[k - 1]; if (Math.abs(x - v[0]) > 1e-6 && Math.abs(y - v[1]) > 1e-6) y = v[1]; } Q.push([x, y]); }); if (zu(P)) Q[K - 1] = Q[0].slice(); return Q; }) };
  const o = { K, MAX, kette: [], neu: false, t0: 0,
    start(striche) { o.kette = [{ art: 'start', S: striche.filter(P => P.length > 1).slice(-8).map(abtasten) }]; o.neu = false; },
    kachel() { o.start(MOTIV.map(l => { const P = l.p.map(p => [p[0] / 60 * .9, p[1] / 60 * .9]); if (l.zu) P.push(P[0].slice()); return P; })); },
    weiter(art) { const n = o.kette.length; if (n >= MAX || !ARTEN[art]) return false; o.kette.push({ art, S: ARTEN[art](o.kette[n - 1].S, n) }); o.neu = true; return true; } };
  o.kachel(); return o; })();
SZENEN.push({ dec: .74,
  kam: (LK, q, t, S) => { const A = 1130, s = Math.min(LK.W * .92 / A, LK.H * S.buehne * .92 / A), z = 1100 * LK.u / s, ty = (S.cy - S.buehne / 2 - .015) * LK.H / s; return LK.CK(0, z, ty + 90, 0, 0, ty, 1100); },
  mal: (LK, q, w, t, S) => { const n = WD.kette.length, Z = 250, sc = 100, K = WD.K, still = !!(S && S.still), F = { start: WEISS, hand: GOLD, druck: [1, .64, .5], web: [.62, .68, 1] }; if (WD.neu) { WD.t0 = t; WD.neu = false; }
    const p = still || n < 2 ? 1 : easeS(clamp((t - WD.t0) / 1.1)), ort = j => { const r = Math.floor(j / 4), c = r % 2 ? 3 - j % 4 : j % 4; return [(c - 1.5) * Z, (r - 1) * Z]; };   // in Schlangenlinie, damit der Faden keine langen Schrägen zieht
    for (let j = 0; j < WD.MAX; j++) { const [cx, cz] = ort(j); if (j >= n) { LK.pt(cx, 0, cz, ASCHE, w * .6); continue; } const H = WD.kette[j], c = F[H.art];
      if (j === n - 1 && j > 0 && p < 1) { const V = WD.kette[j - 1], [px, pz] = ort(j - 1), x0 = mix(px, cx, p), z0 = mix(pz, cz, p), cc = mixc(F[V.art], c, p);
        H.S.forEach((P, s) => { const Q = V.S[s]; for (let k = 1; k < K; k++) LK.seg(x0 + mix(Q[k - 1][0], P[k - 1][0], p) * sc, 0, z0 + mix(Q[k - 1][1], P[k - 1][1], p) * sc, x0 + mix(Q[k][0], P[k][0], p) * sc, 0, z0 + mix(Q[k][1], P[k][1], p) * sc, cc, w * .75); }); }
      else for (const P of H.S) for (let k = 1; k < K; k++) LK.seg(cx + P[k - 1][0] * sc, 0, cz + P[k - 1][1] * sc, cx + P[k][0] * sc, 0, cz + P[k][1] * sc, c, w * (j === n - 1 ? .75 : .5)); }
    let kopf = ort(0); for (let j = 1; j < n; j++) { const a = ort(j - 1), b = ort(j), f = j === n - 1 ? p : 1; kopf = [mix(a[0], b[0], f), mix(a[1], b[1], f)]; LK.seg(a[0], 4, a[1], kopf[0], 4, kopf[1], ROT, w * .4); }
    LK.glow(kopf[0], 4, kopf[1], ROT, w * (22 + 6 * Math.sin(t * 3.1)), 5); } });
