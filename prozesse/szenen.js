'use strict';
// Prozesse (17.12.2026): Szenen im Lichtkern der Musterseite (/muster/licht.js), gebunden an das Scrollen.
// 0 Dreifachrad · 1–7 die sieben Prozesse · 8 Wie die Theorie wächst · 9 Karte
// Jede Szene: { dec, kam(LK, q, t, S), mal(LK, q, w, t, S) }; q ist der Weg durch den Abschnitt (0 bis 1), w das Gewicht.
const GOLD = [1.0, .72, .38], WEISS = [1, .93, .82], ROT = [1.0, .12, .05];
const mixc = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const fract = x => x - Math.floor(x);
// Kreis aus Punkten (hohl: Hypothese) in der Ebene y = konstant
function kreis(LK, x, y, z, r, c, a, n = 28) { for (let k = 0; k < n; k++) { const g = k / n * TAU; LK.pt(x + Math.cos(g) * r, y, z + Math.sin(g) * r, c, a); } }
function rechteck(LK, P, c, a) { for (let k = 0; k < 4; k++) { const A = P[k], B = P[(k + 1) % 4]; LK.seg(A[0], A[1], A[2], B[0], B[1], B[2], c, a); } }
// sanft kreisende Kamera um einen Punkt
const umkreis = (LK, t, d, h, ty, f = 1100, sp = .06, amp = .32, ph = 0) => { const g = amp * Math.sin(t * sp + ph); return LK.CK(Math.sin(g) * d, h, Math.cos(g) * d, 0, ty, 0, f); };

// ---- Zustand des Rads (setzt prozesse.js): Anzahl je Ring, Winkel, Ziel, Wahl, offener Platz im mittleren Ring, Faden (0 bis 1)
const RAD = { n: [162, 62, 7], ang: [0, 0, 0], ziel: [0, 0, 0], wahl: [-1, -1, -1], offen: -1, faden: 0 };
const RING_R = [600, 430, 250], RING_L = [46, 58, 0], ZEIGER = Math.PI / 2;
// Winkel, unter dem Eintrag i im Ring k steht, damit er beim Zeiger (zur Kamera hin) liegt
const radZiel = (k, i) => ZEIGER - i / RAD.n[k] * TAU;
function radSchritt() { let ruhe = true; for (let k = 0; k < 3; k++) { const d = RAD.ziel[k] - RAD.ang[k]; RAD.ang[k] += d * (.09 + k * .012); if (Math.abs(d) > .01) ruhe = false; }
  RAD.faden = ruhe && RAD.wahl[0] >= 0 ? Math.min(1, RAD.faden + .045) : Math.max(0, RAD.faden - .2); }
// Fusspunkte für den Faden: aussen am Strich der Bewegung, innen am Strich des Zettels, oben am Pfosten der Schwelle
function radPunkt(k, i) { const a = i / RAD.n[k] * TAU + RAD.ang[k], r = RING_R[k] + (k < 2 ? RING_L[k] * .5 : 0); return [Math.cos(a) * r, k === 2 ? 92 : 0, Math.sin(a) * r]; }

const SZENEN = [];
// 0 Dreifachrad: drei waagrechte Ringe; aussen 162 Bewegungen, in der Mitte die Zettel (der offene Platz als hohler Kreis), innen sieben Pfosten.
// Nach dem Ziehen läuft ein roter Faden durch die drei gewählten Stellen und steigt über der Mitte auf.
SZENEN.push({ dec: .7,
  kam: (LK, q, t) => { const k = umkreis(LK, t, 1420 - 200 * sstep(.1, .8, q), 960 - 240 * sstep(.1, .8, q), 60, 1080, .05, .3); return k; },
  mal: (LK, q, w, t, S) => { const fd = RAD.faden;
    for (let k = 0; k < 3; k++) { const n = RAD.n[k], R = RING_R[k];
      // Führung: der Ring selbst, sehr leise
      for (let j = 0; j < 160; j++) { const g = j / 160 * TAU; LK.pt(Math.cos(g) * R, 0, Math.sin(g) * R, WEISS, w * .05); }
      for (let i = 0; i < n; i++) { const a = i / n * TAU + RAD.ang[k], c = Math.cos(a), s = Math.sin(a), sel = RAD.wahl[k] === i;
        // je näher am Zeiger, desto heller (der Blick fällt auf die Stelle, die gleich gezogen wird)
        const nah = .55 + .45 * Math.max(0, s), aa = w * nah * (sel ? 1.6 : 1);
        if (k === 1 && i === RAD.offen) { kreis(LK, c * (R + 29), 0, s * (R + 29), 15, sel ? ROT : WEISS, aa * .5, 16); continue; }
        if (k < 2) { const L = RING_L[k], col = sel ? ROT : k ? GOLD : (i % 2 ? WEISS : mixc(WEISS, GOLD, .4)); LK.seg(c * R, 0, s * R, c * (R + L), 0, s * (R + L), col, aa * (k ? .9 : .6)); }
        else { const col = sel ? ROT : GOLD; LK.seg(c * R, 0, s * R, c * R, 92, s * R, col, aa * 1.2); LK.seg(c * R - s * 34, 92, s * R + c * 34, c * R + s * 34, 92, s * R - c * 34, col, aa * .8); } } }
    // Zeiger: eine feine Linie von der Kamera-Seite zur Mitte
    for (let z = RING_R[0] + 120; z > RING_R[2] - 40; z -= 9) LK.pt(0, 0, z, WEISS, w * .12);
    // Mitte: ein kleiner Kern, der ruhig atmet
    LK.glow(0, 0, 0, GOLD, w * (6 + 2 * Math.sin(t * 1.3)), 10);
    if (fd > 0 && RAD.wahl[0] >= 0) { const P = [radPunkt(0, RAD.wahl[0]), RAD.wahl[1] >= 0 ? radPunkt(1, RAD.wahl[1]) : null, RAD.wahl[2] >= 0 ? radPunkt(2, RAD.wahl[2]) : null, [0, 420, 0]].filter(Boolean);
      // Faden der Reihe nach ziehen; die Spitze glüht
      const L = []; let ges = 0; for (let k = 1; k < P.length; k++) { const l = Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1], P[k][2] - P[k - 1][2]); L.push(l); ges += l; }
      let rest = easeS(fd) * ges, spitze = P[0];
      for (let k = 1; k < P.length && rest > 0; k++) { const e = Math.min(1, rest / L[k - 1]), A = P[k - 1], B = P[k], E = [mix(A[0], B[0], e), mix(A[1], B[1], e), mix(A[2], B[2], e)];
        LK.seg(A[0], A[1], A[2], E[0], E[1], E[2], ROT, w * 2.6, 1.4); spitze = E; rest -= L[k - 1]; }
      for (const p of P.slice(0, -1)) LK.glow(p[0], p[1], p[2], ROT, w * 14, 8);
      LK.glow(spitze[0], spitze[1], spitze[2], ROT, w * (20 + 8 * Math.sin(t * 3)), 9); } } });

// 1 Zwanzig Durchgänge: zwanzig Zeilen aus Ziffernstrichen, jede heller und leiser als die vorige (weiss auf immer weisserem Grund)
SZENEN.push({ dec: .74,
  kam: (LK, q, t) => umkreis(LK, t, 1350 - 200 * q, 160, 20, 1100, .07, .4),
  mal: (LK, q, w, t) => { const zeilen = 4 + Math.floor(16 * sstep(.05, .85, q)), lauf = fract(t * .09);
    for (let k = 0; k < zeilen; k++) { const y = 330 - k * 34, voll = k < zeilen - 1 ? 1 : lauf, xe = mix(-480, 480, voll), leise = 1 - k / 26;
      for (let x = -480, j = 0; x < xe; x += 26, j++) { const l = 8 + 12 * hash(k * 97 + j); LK.seg(x, y, 0, Math.min(x + l, xe), y + (hash(j * 3 + k) - .5) * 6, 0, mixc(GOLD, WEISS, k / 19), w * .55 * leise); }
      if (k === zeilen - 1) LK.glow(xe, y, 0, ROT, w * 16, 6); } } });

// 2 Schwellenlauf: sieben Tore, jedes enger; ein Punkt läuft hindurch, und jedes durchlaufene Tor leuchtet nach
SZENEN.push({ dec: .76,
  kam: (LK, q, t) => { const g = mix(-.55, .35, q) + .06 * Math.sin(t * .1); return LK.CK(Math.sin(g) * 1450, 380, Math.cos(g) * 1450, 0, 0, 0, 1050); },
  mal: (LK, q, w, t) => { const p = fract(t * .07), x = mix(-720, 720, p);
    for (let i = 0; i < 7; i++) { const gx = -540 + i * 180, h = 150 - i * 12, b = 120 - i * 10, durch = x > gx ? Math.exp(-(x - gx) / 260) : 0;
      rechteck(LK, [[gx, -h, -b], [gx, h, -b], [gx, h, b], [gx, -h, b]], durch > .05 ? mixc(GOLD, ROT, durch * .6) : GOLD, w * (.35 + 1.1 * durch)); }
    for (let k = 0; k < 40; k++) { const xx = x - k * 9; if (xx < -720) break; LK.pt(xx, Math.sin(xx * .01 + t) * 6, 0, ROT, w * 1.4 * (1 - k / 40)); }
    LK.glow(x, Math.sin(x * .01 + t) * 6, 0, ROT, w * 22, 7); } });

// 3 Das Gerät steht im Raum: Quelle, Wand mit zwei Spalten, Schirm mit Streifen. Von oben gesehen; die Wellen laufen
SZENEN.push({ dec: .72,
  kam: (LK, q, t) => { const g = .25 * Math.sin(t * .05); return LK.CK(Math.sin(g) * 900 + 300 * (q - .5), 1250 - 300 * q, 950 + Math.cos(g) * 200, 0, 0, -60, 1050); },
  mal: (LK, q, w, t) => { const SP = 70, Z0 = 520, ZS = -560;
    for (let x = -560; x < 560; x += 6) { if (Math.abs(Math.abs(x) - SP) < 16) continue; LK.pt(x, 0, 0, GOLD, w * .45); LK.pt(x, 18, 0, GOLD, w * .2); }
    LK.glow(0, 0, Z0, ROT, w * 18, 8);
    for (let k = 0; k < 7; k++) { const r = fract(t * .16 + k / 7) * 520; for (let j = 0; j < 90; j++) { const g = Math.PI + j / 89 * Math.PI, x = Math.cos(g) * r, z = Z0 + Math.sin(g) * r; if (z < 4 || Math.abs(x) > 560) continue; LK.pt(x, 0, z, WEISS, w * .35 * (1 - r / 560)); } }
    for (const sx of [-SP, SP]) for (let k = 0; k < 6; k++) { const r = fract(t * .16 + k / 6) * 560; for (let j = 0; j < 80; j++) { const g = Math.PI + j / 79 * Math.PI, x = sx + Math.cos(g) * r, z = Math.sin(g) * r; if (z < ZS || Math.abs(x) > 560) continue; LK.pt(x, 0, z, WEISS, w * .22 * (1 - r / 600)); } }
    // Schirm: Helligkeit nach cos², unter einer weichen Hülle
    for (let x = -540; x <= 540; x += 5) { const I = Math.pow(Math.cos(x / 52 * Math.PI / 2), 2) * Math.exp(-x * x / 160000); LK.seg(x, 0, ZS, x, 4 + 120 * I, ZS, mixc(GOLD, ROT, I * .5), w * (.12 + .9 * I) * sstep(0, .3, q + .15)); } } });

// 4 Feed mit Stelle: ein Strom aus Zeilen läuft nach oben; an einer Stelle bleibt eine Zeile stehen und wird länger
SZENEN.push({ dec: .74,
  kam: (LK, q, t) => LK.CK(520 + 120 * Math.sin(t * .07), 140, 1250, 0, 0, -80, 1080),
  mal: (LK, q, w, t) => { const lang = mix(260, 760, sstep(.1, .8, q));
    for (let k = 0; k < 30; k++) { const y = fract(k / 30 + t * .035) * 1200 - 600, b = 180 + 240 * hash(k * 13), z = y * .35, nahe = 1 - sstep(0, 60, Math.abs(y)) * 0;
      if (Math.abs(y) < 34) continue; const a = w * .5 * (1 - sstep(380, 600, Math.abs(y))) * nahe;
      LK.seg(-b / 2, y, z, b / 2, y, z, k % 3 ? WEISS : GOLD, a); LK.seg(-b / 2, y - 14, z - 5, -b / 2 + b * .6 * hash(k * 7), y - 14, z - 5, WEISS, a * .4); }
    LK.seg(-lang / 2, 0, 0, lang / 2, 0, 0, ROT, w * 1.3); LK.glow(lang / 2, 0, 0, ROT, w * 14, 6); LK.glow(-lang / 2, 0, 0, ROT, w * 8, 5); } });

// 5 Zwei Leserichtungen: verschachtelte Zeichen (Haken nach Spencer-Brown); ein Kopf liest vorwärts, einer rückwärts, sie begegnen sich
const HAKEN = (() => { const P = []; for (let k = 0; k < 5; k++) { const x0 = -520 + k * 80, x1 = 360 - k * 70, y0 = 300 - k * 70, y1 = -280; P.push([x0, y0], [x1, y0], [x1, y1]); } return P; })();
const HL = (() => { const L = [0]; for (let k = 1; k < HAKEN.length; k++) L.push(L[k - 1] + Math.hypot(HAKEN[k][0] - HAKEN[k - 1][0], HAKEN[k][1] - HAKEN[k - 1][1])); return L; })();
function hakenAn(s) { s = clamp(s, 0, HL[HL.length - 1]); let k = 1; while (k < HL.length - 1 && HL[k] < s) k++; const e = (s - HL[k - 1]) / Math.max(1, HL[k] - HL[k - 1]); return [mix(HAKEN[k - 1][0], HAKEN[k][0], e), mix(HAKEN[k - 1][1], HAKEN[k][1], e)]; }
SZENEN.push({ dec: .74,
  kam: (LK, q, t) => umkreis(LK, t, 1400 - 150 * q, 60, 0, 1080, .06, .45),
  mal: (LK, q, w, t) => { const G = HL[HL.length - 1], p = fract(t * .05);
    for (let k = 0; k < 5; k++) { const A = HAKEN[k * 3], B = HAKEN[k * 3 + 1], C = HAKEN[k * 3 + 2]; LK.seg(A[0], A[1], 0, B[0], B[1], 0, WEISS, w * .4); LK.seg(B[0], B[1], 0, C[0], C[1], 0, WEISS, w * .4);
      LK.seg(-A[0], A[1], -260, -B[0], B[1], -260, GOLD, w * .16); LK.seg(-B[0], B[1], -260, -C[0], C[1], -260, GOLD, w * .16); }
    for (const [s0, dir, col] of [[p * G, 1, GOLD], [(1 - p) * G, -1, WEISS]]) { for (let j = 0; j < 46; j++) { const P = hakenAn(s0 - dir * j * 10); LK.pt(P[0], P[1], 0, col, w * 1.3 * (1 - j / 46)); } const P = hakenAn(s0); LK.glow(P[0], P[1], 0, ROT, w * 14, 6); } } });

// 6 Zwölf Takte: eine Linie mit zwölf Knoten; der Takt läuft, jeder Knoten leuchtet auf und klingt ab; dahinter frühere Strophen
SZENEN.push({ dec: .76,
  kam: (LK, q, t) => LK.CK(-360 + 300 * q, 360, 1300, 0, 0, -160, 1080),
  mal: (LK, q, w, t) => { const T = t * 1.5, b = Math.floor(T) % 12;
    for (let s = 0; s < 4; s++) { const z = -s * 170, a = w * (s ? .22 / s : .6), ph = s * .7;
      let px = 0, py = 0; for (let j = 0; j <= 120; j++) { const x = -600 + j * 10, y = 90 * Math.sin(x / 600 * Math.PI * 3 + ph + t * .3) * (1 - .3 * s / 4); if (j) LK.seg(px, py, z, x, y, z, s ? GOLD : WEISS, a); px = x; py = y; } }
    for (let i = 0; i < 12; i++) { const x = -600 + (i + .5) * 100, y = 90 * Math.sin(x / 600 * Math.PI * 3 + t * .3), seit = ((b - i + 12) % 12) + fract(T), h = Math.exp(-seit * .9);
      LK.seg(x, y - 30, 0, x, y + 30, 0, GOLD, w * (.3 + .9 * h)); if (i === b) LK.glow(x, y, 0, ROT, w * 18, 6); } } });

// 7 Der Stapel: Blätter liegen aufeinander; oben nimmt jemand eins weg, es treibt davon; der Stapel wird niedriger
SZENEN.push({ dec: .76,
  kam: (LK, q, t) => umkreis(LK, t, 1300, 760, 60, 1080, .06, .5, 1),
  mal: (LK, q, w, t) => { const N = 44 - Math.floor(24 * sstep(.05, .9, q)), BX = 230, BZ = 160;
    for (let k = 0; k < N; k++) { const y = -180 + k * 7, d = (hash(k) - .5) * 10; rechteck(LK, [[-BX + d, y, -BZ], [BX + d, y, -BZ], [BX + d, y, BZ], [-BX + d, y, BZ]], k === N - 1 ? WEISS : GOLD, w * (k === N - 1 ? .6 : .22)); }
    const top = -180 + N * 7; for (let j = 0; j < 6; j++) { const z = -100 + j * 36; LK.seg(-170, top - 7, z, 120 - 60 * hash(j), top - 7, z, WEISS, w * .2); }
    for (let j = 0; j < 4; j++) { const p = fract(t * .07 + j / 4), e = easeS(p), r = e * 1.6 + j, cx = mix(0, 300 + j * 40, e), cy = mix(top, top + 360, e), cz = mix(0, -260, e), a = w * .7 * (1 - p) * sstep(0, .08, p);
      const P = [[-BX, -BZ], [BX, -BZ], [BX, BZ], [-BX, BZ]].map(([x, z]) => { const c = Math.cos(r), s = Math.sin(r); return [cx + x * c - z * s * .4, cy + x * s * .3, cz + z * c + x * s * .4]; });
      rechteck(LK, P, WEISS, a); }
    LK.glow(0, top, 0, ROT, w * 10, 8); } });

// 8 Wie die Theorie wächst: der mittlere Ring mit einer Lücke; von aussen kommt ein Punkt und setzt sich hinein, auf drei Wegen
SZENEN.push({ dec: .74,
  kam: (LK, q, t) => umkreis(LK, t, 1250, 900, 0, 1080, .05, .35),
  mal: (LK, q, w, t) => { const n = 40, R = 400, gap = 0, a0 = Math.PI / 2;
    for (let i = 0; i < n; i++) { if (i === gap) continue; const a = a0 + i / n * TAU, c = Math.cos(a), s = Math.sin(a); LK.seg(c * R, 0, s * R, c * (R + 58), 0, s * (R + 58), GOLD, w * .55); }
    const ziel = [Math.cos(a0) * (R + 29), 0, Math.sin(a0) * (R + 29)], weg = Math.floor(t * .11) % 3, p = fract(t * .11), e = easeS(sstep(0, .8, p)), sitzt = sstep(.78, .86, p) * (1 - sstep(.95, 1, p));
    kreis(LK, ziel[0], 0, ziel[2], 15, sitzt > .5 ? GOLD : WEISS, w * (.4 + sitzt), 16);
    const start = [[-900, 300, 700], [900, 500, -300], [0, 900, -900]][weg];
    for (let j = 0; j < 50; j++) { const k = clamp(e - j * .012); if (k <= 0) break; const x = mix(start[0], ziel[0], k), y = mix(start[1], 0, k) + Math.sin(k * Math.PI) * 160, z = mix(start[2], ziel[2], k); LK.pt(x, y, z, ROT, w * 1.4 * (1 - j / 50) * (1 - sitzt)); }
    if (sitzt > .02) LK.glow(ziel[0], 0, ziel[2], GOLD, w * 20 * sitzt, 9); else { const x = mix(start[0], ziel[0], e), y = mix(start[1], 0, e) + Math.sin(e * Math.PI) * 160, z = mix(start[2], ziel[2], e); LK.glow(x, y, z, ROT, w * 16, 7); } } });

// 9 Karte: die Ebene Nebeneinander × Nacheinander, Stufen 1 bis 5; die Prozesse als hohle Kreise (Hypothesen), über jedem ein leiser Faden
const KARTE = { lage: [] }; // setzt prozesse.js: [{ x, y }] oder { x0, x1, y0, y1 } für einen Bereich
SZENEN.push({ dec: .74,
  kam: (LK, q, t) => { const g = .22 * Math.sin(t * .05); return LK.CK(Math.sin(g) * 900, 860 - 180 * q, Math.cos(g) * 900 + 120, 0, 40, -40, 1080); },
  mal: (LK, q, w, t) => { const C = 150, X = v => (v - 3) * C, Z = v => -(v - 3) * C;
    for (let v = 1; v <= 5; v++) { const mitte = v === 3; LK.seg(X(v), 0, Z(.5), X(v), 0, Z(5.5), mitte ? GOLD : WEISS, w * (mitte ? .5 : .12)); LK.seg(X(.5), 0, Z(v), X(5.5), 0, Z(v), mitte ? GOLD : WEISS, w * (mitte ? .5 : .12)); }
    KARTE.lage.forEach((l, i) => { const puls = .5 + .5 * Math.sin(t * 1.4 + i * 1.7);
      if (l.x0) { const P = [[X(l.x0), 0, Z(l.y0)], [X(l.x1), 0, Z(l.y0)], [X(l.x1), 0, Z(l.y1)], [X(l.x0), 0, Z(l.y1)]]; for (let k = 0; k < 4; k++) { const A = P[k], B = P[(k + 1) % 4]; for (let j = 0; j < 30; j += 2) LK.seg(mix(A[0], B[0], j / 30), 0, mix(A[2], B[2], j / 30), mix(A[0], B[0], (j + 1) / 30), 0, mix(A[2], B[2], (j + 1) / 30), ROT, w * .6); } return; }
      const x = X(l.x) + (l.d || 0) * 26, z = Z(l.y) + (l.d || 0) * 14; kreis(LK, x, 0, z, 22, ROT, w * (.5 + .4 * puls), 24);
      for (let y = 0; y < 120 + 80 * puls; y += 6) LK.pt(x, y, z, ROT, w * .3 * (1 - y / 220)); }); } });
