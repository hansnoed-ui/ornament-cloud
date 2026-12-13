'use strict';
// Lichtkern für die Seite: wie lichtkern.js der Reels (Punkte in einen Lichtpuffer, Nachleuchten, Bloom, Tonemapping v/(1+v)),
// aber für jede Leinwandgrösse. u ist die Einheit: 1 bei 1080 px Breite; Brennweiten und Helligkeit rechnen damit.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const easeS = u => u * u * (3 - 2 * u);
const TAU = Math.PI * 2;
// kleid: null = Licht auf dunklem Grund (Reel). Sonst Tinte auf Papier: { papier, tinte, licht, gold: [r, g, b] in 0..1, kg, hof }.
function makeLK(W, H, cx = .5, cy = .45, kleid = null) {
  const u = Math.min(W / 1080, H / 1350 * 1.25);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(2, w | 0); c.height = Math.max(2, h | 0); return c; };
  const LB = new Float32Array(W * H * 3), LC = mk(W, H), LX = LC.getContext('2d'), IMG = LX.createImageData(W, H);
  const B1 = mk(W / 2, H / 2), B1X = B1.getContext("2d"), B2 = mk(W / 5, H / 5), B2X = B2.getContext('2d');
  const FILTER = typeof B1X.filter === 'string';
  const BG = mk(W, H), bg = BG.getContext('2d'); bg.fillStyle = '#15110d'; bg.fillRect(0, 0, W, H);
  const gr = bg.createRadialGradient(W * cx, H * cy, 10, W * cx, H * cy, Math.max(W, H) * .62);
  gr.addColorStop(0, 'rgba(118,84,52,0.5)'); gr.addColorStop(.6, 'rgba(70,52,34,0.26)'); gr.addColorStop(1, 'rgba(30,24,20,0)'); bg.fillStyle = gr; bg.fillRect(0, 0, W, H);
  let C = null, PX = 0, PY = 0, PS = 0, PZ = 0, N = 0;
  const X0 = W * cx, Y0 = H * cy;
  const clear = () => LB.fill(0);
  // Lesart des Bildes (Schalter der Seite): form = wie gezeichnet · geste = jede Linie schwankt wie von Hand gezogen und leuchtet länger nach (Spur) ·
  // code = jeder Punkt fällt auf den nächsten Knoten eines Rasters (lesbare Felder). T ist die Zeit; die Tabellen werden je Bild einmal gefüllt.
  let MODE = 'form', TX = null, TY = null, TD = null; const GA = 6.4 * u, GK = TAU / (240 * u), GR = Math.max(4, Math.round(11 * u));
  function lesart(m, T = 0) { MODE = m; if (m !== 'geste') return; if (!TX) { TX = new Float32Array(W); TY = new Float32Array(H); TD = new Float32Array(W + H + 2); }
    for (let x = 0; x < W; x++) TX[x] = Math.sin(x * GK * 1.3 + T * .8); for (let y = 0; y < H; y++) TY[y] = Math.sin(y * GK + T * .6); for (let i = 0; i < W + H + 2; i++) TD[i] = Math.sin(i * GK * .7 - T * .5); }
  function decay(f) { if (MODE === 'geste') f = 1 - (1 - f) * .55; for (let i = 0; i < LB.length; i++) LB[i] *= f; N = 0; }
  function splat(x, y, r, g, b) { if (!(x >= 0 && y >= 0 && x < W - 1 && y < H - 1)) return; const ix = x | 0, iy = y | 0, fx = x - ix, fy = y - iy; let k = (iy * W + ix) * 3; N++;
    let w = (1 - fx) * (1 - fy); LB[k] += r * w; LB[k + 1] += g * w; LB[k + 2] += b * w; w = fx * (1 - fy); LB[k + 3] += r * w; LB[k + 4] += g * w; LB[k + 5] += b * w;
    k += W * 3; w = (1 - fx) * fy; LB[k] += r * w; LB[k + 1] += g * w; LB[k + 2] += b * w; w = fx * fy; LB[k + 3] += r * w; LB[k + 4] += g * w; LB[k + 5] += b * w; }
  const CK = (px, py, pz, tx, ty, tz, f = 1100, roll = 0) => ({ px, py, pz, tx, ty, tz, f, roll });
  const lerpCK = (a, b, k) => { const r = {}; for (const key in a) r[key] = mix(a[key], b[key], k); return r; };
  function useCam(k) { let fx = k.tx - k.px, fy = k.ty - k.py, fz = k.tz - k.pz; const fl = Math.hypot(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl;
    let rx = -fz, rz = fx, ry = 0; const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl;
    let ux = ry * fz - rz * fy, uy = rz * fx - rx * fz, uz = rx * fy - ry * fx;
    if (k.roll) { const c = Math.cos(k.roll), s = Math.sin(k.roll); const nrx = rx * c + ux * s, nry = ry * c + uy * s, nrz = rz * c + uz * s; ux = ux * c - rx * s; uy = uy * c - ry * s; uz = uz * c - rz * s; rx = nrx; ry = nry; rz = nrz; }
    C = { px: k.px, py: k.py, pz: k.pz, fx, fy, fz, rx, ry, rz, ux, uy, uz, f: k.f * u }; }
  function proj(X, Y, Z) { const dx = X - C.px, dy = Y - C.py, dz = Z - C.pz, z = dx * C.fx + dy * C.fy + dz * C.fz; if (z < 30) return false;
    const s = C.f / z; PX = X0 + (dx * C.rx + dy * C.ry + dz * C.rz) * s; PY = Y0 - (dx * C.ux + dy * C.uy + dz * C.uz) * s; PS = s / u; PZ = z; return true; }
  function pt(X, Y, Z, c, a) { if (!proj(X, Y, Z)) return; let k = a * Math.min(2.4, .35 + PS * .9) * (1 - sstep(3600, 6000, PZ)); if (k < .002) return;
    if (MODE === 'geste') { const ix = PX < 0 ? 0 : PX >= W ? W - 1 : PX | 0, iy = PY < 0 ? 0 : PY >= H ? H - 1 : PY | 0; PX += GA * (TY[iy] + .6 * TD[ix + iy]); PY += GA * (TX[ix] + .6 * TD[W - ix + iy]); k *= .55; }
    else if (MODE === 'code') { PX = Math.floor(PX / GR) * GR + (GR >> 1) - 1; PY = Math.floor(PY / GR) * GR + (GR >> 1) - 1; k *= .5; const r = c[0] * k, g = c[1] * k, b = c[2] * k; splat(PX, PY, r, g, b); splat(PX + 1, PY, r, g, b); splat(PX, PY + 1, r, g, b); splat(PX + 1, PY + 1, r, g, b); return; }
    splat(PX, PY, c[0] * k, c[1] * k, c[2] * k); }
  function seg(x0, y0, z0, x1, y1, z1, c, a, st = 2.2) {
    const d0 = (x0 - C.px) * C.fx + (y0 - C.py) * C.fy + (z0 - C.pz) * C.fz, d1 = (x1 - C.px) * C.fx + (y1 - C.py) * C.fy + (z1 - C.pz) * C.fz;
    if (d0 < 31 && d1 < 31) return;
    if (d0 < 31 || d1 < 31) { const q = (31 - d0) / (d1 - d0); if (d0 < 31) { x0 = mix(x0, x1, q); y0 = mix(y0, y1, q); z0 = mix(z0, z1, q); } else { x1 = mix(x0, x1, q); y1 = mix(y0, y1, q); z1 = mix(z0, z1, q); } }
    if (!proj(x0, y0, z0)) return; const ax = PX, ay = PY; if (!proj(x1, y1, z1)) return;
    if ((ax < -40 && PX < -40) || (ax > W + 40 && PX > W + 40) || (ay < -40 && PY < -40) || (ay > H + 40 && PY > H + 40)) return;
    const n = Math.max(1, Math.min(400, Math.ceil(Math.hypot(PX - ax, PY - ay) / st))), k = a / Math.sqrt(n / 4 + 1) * 1.6;
    for (let i = 0; i <= n; i++) { const q = i / n; pt(mix(x0, x1, q), mix(y0, y1, q), mix(z0, z1, q), c, k); } }
  function glow(X, Y, Z, c, a, r = 5) { for (let k = 0; k < 10; k++) { const g = k / 10 * TAU; pt(X + Math.cos(g) * r, Y + Math.sin(g) * r, Z, c, a / 12); } pt(X, Y, Z, c, a / 4); }
  // Bei kleiner Leinwand liegen die Linien dichter: die Belichtung gleicht das aus
  const BEL = Math.pow(clamp(u / .36, .4, 1.7), .8);
  // Tintenkleid (Farben von ornament.cloud): Linien als Tinte auf dem Papier. Was die Szenen rot zeichnen (Punkt, Faden), leuchtet in
  // kleid.licht; was sie golden zeichnen (jede zweite Linie), zum Anteil kleid.kg in kleid.gold. Lichter bekommen einen Hof wie im Reel.
  let LC2 = null, L2X = null, IMG2 = null;
  function tinte(o) { if (!LC2) { LC2 = mk(W, H); L2X = LC2.getContext('2d'); IMG2 = L2X.createImageData(W, H); }
    const d = IMG.data, e = IMG2.data, P = kleid.papier, T = kleid.tinte, L = kleid.licht, G = kleid.gold, KG = kleid.kg, hell = (P[0] + P[1] + P[2]) / 3, E = 1.5 * BEL * mix(1.25, 2.1, hell);
    const p0 = P[0] * 255, p1 = P[1] * 255, p2 = P[2] * 255;
    for (let i = 0, j = 0; i < d.length; i += 4, j += 3) { const r = LB[j], g = LB[j + 1], b = LB[j + 2], I = Math.max(r, g, b) * E; d[i + 3] = 255;
      if (I < .004) { d[i] = p0; d[i + 1] = p1; d[i + 2] = p2; e[i + 3] = 0; continue; }
      const a = I / (1 + I), k = r > 1.8 * g ? (r - 1.8 * g) / r : 0, kg = r > 1.6 * b ? Math.min(1, (r - 1.6 * b) / r * 2.1) * (1 - k) * KG : 0;
      const ia = a * (1 - k - kg), lk = Math.min(1, a * k * 1.6), lg = Math.min(1, a * kg * 1.15), la = Math.min(1, lk + lg);
      const c0 = P[0] + (T[0] - P[0]) * ia, c1 = P[1] + (T[1] - P[1]) * ia, c2 = P[2] + (T[2] - P[2]) * ia;
      if (la < .003) { d[i] = 255 * c0; d[i + 1] = 255 * c1; d[i + 2] = 255 * c2; e[i + 3] = 0; continue; }
      const n = 1 / (lk + lg), f0 = (L[0] * lk + G[0] * lg) * n, f1 = (L[1] * lk + G[1] * lg) * n, f2 = (L[2] * lk + G[2] * lg) * n;
      d[i] = 255 * (c0 + (f0 - c0) * la); d[i + 1] = 255 * (c1 + (f1 - c1) * la); d[i + 2] = 255 * (c2 + (f2 - c2) * la);
      e[i] = 255 * f0; e[i + 1] = 255 * f1; e[i + 2] = 255 * f2; e[i + 3] = 255 * la; }
    LX.putImageData(IMG, 0, 0); L2X.putImageData(IMG2, 0, 0);
    B1X.globalCompositeOperation = 'copy'; if (FILTER) B1X.filter = 'blur(2px)'; B1X.drawImage(LC2, 0, 0, B1.width, B1.height);
    B2X.globalCompositeOperation = 'copy'; if (FILTER) B2X.filter = 'blur(2.4px)'; B2X.drawImage(B1, 0, 0, B2.width, B2.height);
    o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.drawImage(LC, 0, 0);
    // auf hellem Papier hellt der Hof das Papier auf (Licht addiert sich), auf dunklem liegt er als Schein darüber
    o.imageSmoothingEnabled = true; if (kleid.addiert) o.globalCompositeOperation = 'lighter'; o.globalAlpha = kleid.hof; o.drawImage(B2, 0, 0, W, H); o.globalAlpha = kleid.hof * .95; o.drawImage(B1, 0, 0, W, H); o.restore(); }
  function finish(o, E = 1.5) { if (kleid) return tinte(o); const d = IMG.data; E *= BEL;
    for (let i = 0, j = 0; i < d.length; i += 4, j += 3) { const r = LB[j] * E, g = LB[j + 1] * E, b = LB[j + 2] * E; d[i] = 255 * r / (1 + r); d[i + 1] = 255 * g / (1 + g); d[i + 2] = 255 * b / (1 + b); d[i + 3] = 255; }
    LX.putImageData(IMG, 0, 0);
    B1X.globalCompositeOperation = 'copy'; if (FILTER) B1X.filter = 'blur(1.2px)'; B1X.drawImage(LC, 0, 0, B1.width, B1.height);
    B2X.globalCompositeOperation = 'copy'; if (FILTER) B2X.filter = 'blur(1.6px)'; B2X.drawImage(B1, 0, 0, B2.width, B2.height);
    o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.drawImage(BG, 0, 0);
    o.globalCompositeOperation = 'lighter'; o.drawImage(LC, 0, 0); o.imageSmoothingEnabled = true; o.globalAlpha = .7; o.drawImage(B1, 0, 0, W, H); o.globalAlpha = .65; o.drawImage(B2, 0, 0, W, H); o.restore(); }
  return { W, H, u, clear, decay, CK, lerpCK, useCam, pt, seg, glow, finish, lesart, punkte: () => N };
}
