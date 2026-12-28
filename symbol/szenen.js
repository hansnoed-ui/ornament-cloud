'use strict';
// «Von der Bewegung zum Symbol» (28.12.2026): Szenen im Lichtkern der Musterseite (/muster/licht.js), gebunden an das Scrollen.
// 0 Auftakt · 1 Schwingung · 2 Geste · 3 Geteilte Geste · 4 Ornament · 5 Zeichen · 6 Symbol · 7 Ring · 8 Kerbholz · 9 Bridget Riley · 10 Zwölf Fäden
// Jede Szene: { dec, kam(LK, q, t), mal(LK, q, w, t) }; q ist der Weg durch den Abschnitt (0 bis 1), w das Gewicht.
// Farben: ROT leuchtet im Kleid der Seite als Blau des Neubaus, GOLD warm, WEISS als helle Tinte.
const GOLD = [1.0, .72, .38], WEISS = [1, .93, .82], ROT = [1.0, .12, .05];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const fract = x => x - Math.floor(x);
const umkreis = (LK, t, d, h, ty, f = 1100, sp = .06, amp = .32, ph = 0) => { const g = amp * Math.sin(t * sp + ph); return LK.CK(Math.sin(g) * d, h, Math.cos(g) * d, 0, ty, 0, f); };
function ring(LK, cx, cy, cz, r, ax, ay, c, a, n = 90) { // Kreis, gekippt um die x-Achse (ax) und gedreht um die y-Achse (ay)
  const ca = Math.cos(ax), sa = Math.sin(ax), cb = Math.cos(ay), sb = Math.sin(ay); let px = 0, py = 0, pz = 0;
  for (let k = 0; k <= n; k++) { const g = k / n * TAU, x0 = Math.cos(g) * r, y0 = Math.sin(g) * r * ca, z0 = Math.sin(g) * r * sa, x = cx + x0 * cb + z0 * sb, y = cy + y0, z = cz - x0 * sb + z0 * cb;
    if (k) LK.seg(px, py, pz, x, y, z, c, a); px = x; py = y; pz = z; } }
const SZENEN = [];

// Die Bahn einer Hand: eine geschlossene Schleife aus drei Schwingungen. Harmonische Bewegung auf einer Ellipse wird in den Bögen von selbst
// langsamer, wie eine geführte Hand (Zweidrittel-Gesetz, Lacquaniti u. a. 1983).
const HAND = (g, m = 1) => [m * (300 * Math.cos(g) + 70 * Math.cos(3 * g + 1)), 290 + 170 * Math.sin(g) + 55 * Math.sin(2 * g), 150 * Math.sin(g * 2 + .6)];
const GANG = t => 1.05 * t + .38 * Math.sin(2.1 * t); // greifen und innehalten: die Hand läuft nicht gleichmässig

// 0 Auftakt: eine Schwingung in drei Richtungen, deren Verhältnis langsam wandert; die Form schliesst sich und öffnet sich wieder
SZENEN.push({ dec: .78,
  kam: (LK, q, t) => umkreis(LK, t, 1320 - 160 * q, 380, 270, 1100, .07, .5),
  mal: (LK, q, w, t) => { const ph = t * .12, n = 720;
    for (let i = 0; i < n; i++) { const s = i / n * TAU; LK.pt(400 * Math.sin(3 * s + ph), 270 + 230 * Math.sin(2 * s), 230 * Math.sin(s + ph * .5), i % 2 ? WEISS : GOLD, w * .5); }
    const s = fract(t * .05) * TAU; LK.glow(400 * Math.sin(3 * s + ph), 270 + 230 * Math.sin(2 * s), 230 * Math.sin(s + ph * .5), ROT, w * 16, 7); } });

// 1 Schwingung: ein Feld von Punkten, über das eine Welle läuft. Ein Ort der Aufmerksamkeit verweilt, pulst und springt weiter, ohne Richtung.
SZENEN.push({ dec: .72,
  kam: (LK, q, t) => umkreis(LK, t, 1180, 640 - 160 * q, 30, 1100, .05, .28),
  mal: (LK, q, w, t) => { const D = 1.7, k = Math.floor(t / D), p = fract(t / D), ort = n => [(hash(n * 3.1) - .5) * 1000, (hash(n * 7.7 + 2) - .5) * 560];
    const A = ort(k - 1), B = ort(k), sp = sstep(0, .1, p), fx = mix(A[0], B[0], sp), fz = mix(A[1], B[1], sp), puls = .5 + .5 * Math.cos(p * D * TAU * 2.4);
    for (let i = 0; i < 27; i++) for (let j = 0; j < 17; j++) { const x = (i - 13) * 54, z = (j - 8) * 54, d = Math.hypot(x - fx, z - fz), nah = Math.exp(-d / 260);
      LK.pt(x, 30 * Math.sin(t * 3.2 - d * .014) * (.25 + nah), z, WEISS, w * (.2 + 1.5 * nah * (.4 + .6 * puls))); }
    if (p < .1) for (let s = 0; s < 24; s++) { const u = s / 24 * sp; LK.pt(mix(A[0], B[0], u), 8, mix(A[1], B[1], u), ROT, w * .7); }
    LK.glow(fx, 34, fz, ROT, w * (9 + 13 * puls), 6 + 5 * puls); } });

// 2 Geste: eine Hand zieht ihre Bahn im Raum; die Spur leuchtet nach
function hand(LK, gang, m, x0, c, w, n = 250) { let P = null;
  for (let i = 0; i < n; i++) { const Q = HAND(gang(i), m), a = w * 1.5 * Math.pow(1 - i / n, 1.6); if (P) LK.seg(P[0] + x0, P[1], P[2], Q[0] + x0, Q[1], Q[2], c, a, 3); P = Q; }
  const K = HAND(gang(0), m); LK.seg(x0, 60, 0, K[0] + x0, K[1], K[2], WEISS, w * .16); LK.glow(K[0] + x0, K[1], K[2], c, w * 18, 7); return K; }
SZENEN.push({ dec: .8,
  kam: (LK, q, t) => umkreis(LK, t, 1250 - 120 * q, 420, 280, 1100, .08, .5),
  mal: (LK, q, w, t) => { hand(LK, i => GANG(t - i * .013), 1, 0, GOLD, w); } });

// 3 Geteilte Geste: zwei Hände, zwei Tempi. Mit der Kopplung finden sie einen gemeinsamen Takt (Kuramoto-Modell mit zwei Schwingern:
// Gleichtakt, sobald 2K grösser ist als der Unterschied der Eigenfrequenzen). Alle paar Sekunden stört ein Stoss den Takt, und er wird neu gefunden.
// Im Gleichtakt rücken die beiden zusammen, nach der Störung auseinander: hin und weg.
const PAAR = { a: 0, b: 2.4, t: -1, ha: new Float32Array(220), hb: new Float32Array(220), i: 0, nah: 0, stoss: 0 };
function paarSchritt(t, q) { if (PAAR.t < 0) PAAR.t = t; let dt = clamp(t - PAAR.t, 0, .1); PAAR.t = t; const K = .75 * sstep(.12, .5, q);
  const nr = Math.floor(t / 9); if (nr !== PAAR.stoss) { PAAR.stoss = nr; PAAR.b += 2.2 + hash(nr) * 1.6; }
  PAAR.a += dt * (1.15 + K * Math.sin(PAAR.b - PAAR.a)); PAAR.b += dt * (1.45 + K * Math.sin(PAAR.a - PAAR.b));
  PAAR.nah += ((.5 + .5 * Math.cos(PAAR.b - PAAR.a)) - PAAR.nah) * .04;
  if (dt > 0 || !PAAR.i) { PAAR.i = (PAAR.i + 1) % 220; PAAR.ha[PAAR.i] = PAAR.a; PAAR.hb[PAAR.i] = PAAR.b; if (PAAR.i === 1 && !PAAR.voll) { PAAR.ha.fill(PAAR.a); PAAR.hb.fill(PAAR.b); PAAR.voll = 1; } } }
SZENEN.push({ dec: .8,
  kam: (LK, q, t) => umkreis(LK, t, 1800, 470, 270, 1100, .06, .3),
  mal: (LK, q, w, t) => { paarSchritt(t, q); const ab = mix(420, 250, PAAR.nah), alt = (H, i) => H[(PAAR.i - i + 220) % 220];
    const A = hand(LK, i => alt(PAAR.ha, i), 1, -ab, GOLD, w, 200), B = hand(LK, i => alt(PAAR.hb, i), -1, ab, ROT, w, 200);
    const n = 40; for (let i = 1; i < n; i++) { const u = i / n; LK.pt(mix(A[0] - ab, B[0] + ab, u), mix(A[1], B[1], u) + Math.sin(u * Math.PI) * 30, mix(A[2], B[2], u), WEISS, w * .9 * PAAR.nah * PAAR.nah); } } });

// 4 Ornament: dieselbe Schleife, vom Anlass gelöst, vierzehnmal im Kreis, jedes zweite Mal gespiegelt, jedes Mal ein wenig anders
SZENEN.push({ dec: .74,
  kam: (LK, q, t) => umkreis(LK, t, 1820 - 120 * q, 560 - 120 * q, 200, 1100, .05, .3),
  mal: (LK, q, w, t) => { const N = 14, R = 520, dreh = t * .05;
    for (let k = 0; k < N; k++) { const m = k % 2 ? -1 : 1, gr = 1 + .16 * Math.sin(k * 2.4), n = 110; let P = null;
      for (let i = 0; i <= n; i++) { const s = i / n * TAU, a = m * (64 * Math.cos(s) + 24 * Math.cos(3 * s + 1)), b = (66 * Math.sin(s) + 22 * Math.sin(2 * s)) * gr, ph = k / N * TAU + a / R + dreh, Q = [Math.cos(ph) * R, 215 + b, Math.sin(ph) * R];
        if (P) LK.seg(P[0], P[1], P[2], Q[0], Q[1], Q[2], k % 2 ? GOLD : WEISS, w * .75, 3); P = Q; }
      const s = t * .9 + k * .45, a = m * (64 * Math.cos(s) + 24 * Math.cos(3 * s + 1)), b = (66 * Math.sin(s) + 22 * Math.sin(2 * s)) * gr, ph = k / N * TAU + a / R + dreh; LK.glow(Math.cos(ph) * R, 215 + b, Math.sin(ph) * R, ROT, w * 7, 4); }
    for (const y of [95, 335]) for (let i = 0; i < 260; i++) { const g = i / 260 * TAU; LK.pt(Math.cos(g) * R, y, Math.sin(g) * R, GOLD, w * .3); } } });

// 5 Zeichen: Eigenform (von Foerster): dieselbe Operation immer wieder auf ihr Ergebnis angewandt. Jede Runde halbiert die Abweichung,
// was bleibt, ist der Kreis. Zwei Lichter zeigen auf ihn: wer zeigt, und wer antwortet.
SZENEN.push({ dec: .76,
  kam: (LK, q, t) => umkreis(LK, t, 1300 - 140 * q, 330, 270, 1100, .07, .42),
  mal: (LK, q, w, t) => { const R = 215, M = [0, 275, 0], runden = 7;
    for (let k = 0; k < runden; k++) { const ab = .42 * Math.pow(.5, k), n = 150, a = w * (.14 + .12 * k) * (k === runden - 1 ? 2.4 : 1); let P = null;
      for (let i = 0; i <= n; i++) { const g = i / n * TAU, r = R * (1 + ab * (Math.sin(3 * g + 1.3 * k + t * .2) + .6 * Math.sin(5 * g + 2.1 * k - t * .13))), Q = [Math.cos(g) * r, M[1] + Math.sin(g) * r, -k * 26 + 150];
        if (P) LK.seg(P[0], P[1], P[2], Q[0], Q[1], Q[2], k === runden - 1 ? GOLD : WEISS, a, 3); P = Q; } }
    const g = t * .8; LK.glow(Math.cos(g) * R, M[1] + Math.sin(g) * R, -6 * 26 + 150, GOLD, w * 12, 6);
    const A = [-330, 40, 330], B = [330, 40, 330], puls = .5 + .5 * Math.sin(t * 1.3);
    for (let i = 0; i < 46; i++) { const u = i / 46; LK.pt(mix(A[0], M[0], u), mix(A[1], M[1], u), mix(A[2], 0, u), ROT, w * .5 * (1 - u * .6)); LK.pt(mix(B[0], M[0], u), mix(B[1], M[1], u), mix(B[2], 0, u), ROT, w * .5 * (1 - u * .6) * puls); LK.pt(mix(A[0], B[0], u), 40, 330, WEISS, w * .16); }
    LK.glow(A[0], A[1], A[2], ROT, w * 14, 6); LK.glow(B[0], B[1], B[2], ROT, w * (6 + 10 * puls), 6); } });

// 6 Symbol: ein Ring, vier Zusammenhänge. Jede Tafel hat eine eigene Ordnung (Raster, Kreise, Stäbe, Strahlen); der Ring wandert von einer zur
// nächsten und bleibt mit allen verbunden.
function tafel(LK, k, a) { const ph = k / 4 * TAU + Math.PI / 4, R = 470, cx = Math.cos(ph) * R, cz = Math.sin(ph) * R, tx = -Math.sin(ph), tz = Math.cos(ph), P = (u, v, c, al) => LK.pt(cx + tx * u, 250 + v, cz + tz * u, c, al);
  if (k === 0) for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) P(i * 30, j * 30, WEISS, a);
  if (k === 1) for (let r = 30; r <= 120; r += 30) for (let i = 0; i < r * .5; i++) { const g = i / (r * .5) * TAU; P(Math.cos(g) * r, Math.sin(g) * r, WEISS, a); }
  if (k === 2) for (let i = -4; i <= 4; i++) for (let j = -12; j <= 12; j++) P(i * 30, j * 10, WEISS, a * .7);
  if (k === 3) for (let i = 0; i < 12; i++) for (let r = 20; r <= 124; r += 13) { const g = i / 12 * TAU; P(Math.cos(g) * r, Math.sin(g) * r, WEISS, a * .9); }
  return [cx, 250, cz]; }
SZENEN.push({ dec: .74,
  kam: (LK, q, t) => umkreis(LK, t, 1560 - 160 * q, 620 - 120 * q, 240, 1100, .05, .5),
  mal: (LK, q, w, t) => { const T = t * .14, k = Math.floor(T), e = easeS(sstep(.55, 1, fract(T))), M = [];
    for (let i = 0; i < 4; i++) M.push(tafel(LK, i, w * (.34 + (i === k % 4 ? .5 * (1 - e) : i === (k + 1) % 4 ? .5 * e : 0))));
    const A = M[k % 4], B = M[(k + 1) % 4], x = mix(A[0], B[0], e) * .62, z = mix(A[2], B[2], e) * .62, y = 250 + Math.sin(e * Math.PI) * 90;
    for (let i = 0; i < 4; i++) ring(LK, x, y, z, 88 - i * 3.5, .3 + .2 * Math.sin(t * .5), t * .4, GOLD, w * .7);
    M.forEach(m => { for (let i = 2; i < 30; i++) { const u = i / 30; LK.pt(mix(x, m[0], u), mix(y, m[1], u), mix(z, m[2], u), ROT, w * .22); } });
    LK.glow(x, y, z, ROT, w * 8, 5); } });

// 7 Ring: ein Reif taumelt in drei geneigten Bahnen (drei Zusammenhänge). Mit dem Weg durch den Abschnitt tritt eine Gerade neben ihn.
SZENEN.push({ dec: .76,
  kam: (LK, q, t) => umkreis(LK, t, 1280, 380, 270, 1100, .07, .5),
  mal: (LK, q, w, t) => { const M = 270;
    [[.5, 0], [1.25, 1.1], [1.25, -1.1]].forEach((b, i) => { for (let j = 0; j < 200; j++) { const g = j / 200 * TAU, ca = Math.cos(b[0]), sa = Math.sin(b[0]), cb = Math.cos(b[1] + t * .03), sb = Math.sin(b[1] + t * .03), x0 = Math.cos(g) * 400, y0 = Math.sin(g) * 400 * ca, z0 = Math.sin(g) * 400 * sa;
      LK.pt(x0 * cb + z0 * sb, M + y0, -x0 * sb + z0 * cb, WEISS, w * .28); } });
    const bahn = Math.floor(t * .1) % 3, b = [[.5, 0], [1.25, 1.1], [1.25, -1.1]][bahn], g = t * .45, ca = Math.cos(b[0]), sa = Math.sin(b[0]), cb = Math.cos(b[1] + t * .03), sb = Math.sin(b[1] + t * .03), x0 = Math.cos(g) * 400, y0 = Math.sin(g) * 400 * ca, z0 = Math.sin(g) * 400 * sa;
    LK.glow(x0 * cb + z0 * sb, M + y0, -x0 * sb + z0 * cb, ROT, w * 14, 6);
    for (let i = 0; i < 6; i++) ring(LK, 0, M, 0, 160 - i * 4.5, .35 + .25 * Math.sin(t * .37), t * .3, GOLD, w * .7, 120);
    const z = sstep(.45, .8, q); if (z > .01) { const n = Math.round(140 * z); for (let i = 0; i < n; i++) LK.pt(330, M - 230 + i / 140 * 460, 120, WEISS, w * 1.1); LK.glow(330, M - 230 + z * 460, 120, WEISS, w * 9 * z, 5); } } });

// 8 Kerbholz: ein Stab, längs gespalten. Jeder Schnitt geht durch beide Hälften. Mit dem Weg durch den Abschnitt rücken die Hälften auseinander,
// die Kerben stimmen weiter überein.
SZENEN.push({ dec: .74,
  kam: (LK, q, t) => umkreis(LK, t, 1480, 640 - 150 * q, 220, 1100, .06, .4),
  mal: (LK, q, w, t) => { const L = 520, Y = 240, h = 22, br = 20, ab = mix(br, 190, sstep(.3, .75, q)), anz = 4 + Math.floor(fract(t * .035) * 21), neu = fract(fract(t * .035) * 21);
    [-1, 1].forEach(s => { const zi = s * (ab - br), za = s * (ab + br);
      [[Y + h, zi], [Y + h, za], [Y - h, zi], [Y - h, za]].forEach(e => LK.seg(-L, e[0], e[1], L, e[0], e[1], s < 0 ? GOLD : WEISS, w * .55, 3));
      [-L, L].forEach(x => { LK.seg(x, Y + h, zi, x, Y + h, za, WEISS, w * .4); LK.seg(x, Y - h, zi, x, Y - h, za, WEISS, w * .4); LK.seg(x, Y + h, zi, x, Y - h, zi, WEISS, w * .4); LK.seg(x, Y + h, za, x, Y - h, za, WEISS, w * .4); });
      for (let k = 0; k < anz; k++) { const x = -L + 60 + k * 38, frisch = k === anz - 1 ? 1 - neu : 0, a = w * (.8 + 2 * frisch);
        LK.seg(x, Y + h, zi, x, Y + h, za, ROT, a); LK.seg(x, Y + h, zi, x, Y + h - 12, zi, ROT, a); LK.seg(x, Y + h, za, x, Y + h - 12, za, ROT, a);
        if (frisch > .05) LK.glow(x, Y + h, s * ab, ROT, w * 10 * frisch, 5); } });
    if (ab > br + 4) for (let k = 0; k < anz; k++) { const x = -L + 60 + k * 38; for (let i = 1; i < 12; i++) LK.pt(x, Y + h, mix(-(ab - br), ab - br, i / 12), ROT, w * .14); } } });

// 9 Bridget Riley: parallele Wellen, nach unten enger und schneller. Keine Hand, nur Takt.
SZENEN.push({ dec: .7,
  kam: (LK, q, t) => { const g = .3 * Math.sin(t * .06); return LK.CK(Math.sin(g) * 1700, 300 + 140 * q, Math.cos(g) * 1700, 0, 260, 0, 1100); },
  mal: (LK, q, w, t) => { const N = 38, n = 120;
    for (let j = 0; j < N; j++) { const u = j / (N - 1), y = 500 - 450 * (1 - (1 - u) * (1 - u)), k = .0058 * (1 + 2.4 * u * u), A = 46 * (1 - .55 * u), ph = t * (.35 + .5 * u) + u * 2.2; let P = null;
      for (let i = 0; i <= n; i++) { const x = (i / n - .5) * 1240, Q = [x, y + A * .5 * Math.sin(k * x + ph), A * 1.6 * Math.cos(k * x + ph)];
        if (P) LK.seg(P[0], P[1], P[2], Q[0], Q[1], Q[2], WEISS, w * (j % 2 ? .5 : .3), 3); P = Q; } } } });

// 10 Zwölf Fäden: sechs Ringe für die sechs Stufen, übereinander wie Schichten. Zwölf Fäden steigen von innen unten nach aussen oben
// durch alle Ringe; jeder schwingt in eigenem Takt, und ein Licht läuft an ihm entlang.
SZENEN.push({ dec: .76,
  kam: (LK, q, t) => umkreis(LK, t, 1650 - 150 * q, 640 - 160 * q, 230, 1100, .05, .6),
  mal: (LK, q, w, t) => { const R = s => 90 + s * 78, Y = s => 60 + s * 62, dreh = t * .04;
    for (let s = 0; s < 6; s++) { const n = 60 + s * 26; for (let i = 0; i < n; i++) { const g = i / n * TAU; LK.pt(Math.cos(g) * R(s), Y(s), Math.sin(g) * R(s), s % 2 ? GOLD : WEISS, w * .34); } }
    for (let k = 0; k < 12; k++) { const g0 = k / 12 * TAU + dreh, f = 1.4 + hash(k) * 2.2, P = u => { const s = u * 5.6 - .3, g = g0 + .16 * Math.sin(u * f * TAU * .5 + t * (.4 + hash(k + 9) * .5) + k); return [Math.cos(g) * R(s), Y(s) + 14 * Math.sin(u * f * TAU + t * .7 + k), Math.sin(g) * R(s)]; }; let A = P(0);
      for (let i = 1; i <= 70; i++) { const B = P(i / 70); LK.seg(A[0], A[1], A[2], B[0], B[1], B[2], WEISS, w * .5, 3); A = B; }
      const L = P(fract(t * (.05 + hash(k + 3) * .05) + hash(k + 5))); LK.glow(L[0], L[1], L[2], ROT, w * 10, 5); } } });
