'use strict';
// Lichtkern, übernommen aus lg-x.js (Christian, Hundert Metronome, 11.12.2026): Lichtpuffer Float32, Nachleuchten per decay,
// splat mit Subpixel, Kamera cam/CK/lerpCam, pt/seg im Raum, Bloom über zwei verkleinerte Leinwände, Tonemapping v/(1+v),
// warmer Grund. Ergänzt: seg schneidet an der Nahebene ab (Fahrt in Gegos Raum), glow() für weiche Knoten.
// Erwartet vorher: W, H, mix, sstep, clamp, mk, rng.
const LK = (() => {
  const LB = new Float32Array(W * H * 3), BW1 = W / 4, BH1 = H / 4, BW2 = Math.round(W / 10), BH2 = Math.round(H / 10);
  let IMG, LC, LX, B1, B1X, B2, B2X, warmBG;
  let C = null, PX = 0, PY = 0, PS = 0, PZ = 0; const S = { w: 1 };
  function init(bgc = '#1d1712', glowAt = [540, 620]) {
    LC = mk(); LX = LC.getContext('2d'); IMG = LX.createImageData(W, H); B1 = mk(BW1, BH1); B1X = B1.getContext('2d'); B2 = mk(BW2, BH2); B2X = B2.getContext('2d');
    warmBG = mk(); const wb = warmBG.getContext('2d'); wb.fillStyle = bgc; wb.fillRect(0, 0, W, H);
    const wg = wb.createRadialGradient(glowAt[0], glowAt[1], 30, glowAt[0], glowAt[1], 800); wg.addColorStop(0, 'rgba(118,84,52,0.62)'); wg.addColorStop(.6, 'rgba(70,52,34,0.36)'); wg.addColorStop(1, 'rgba(30,24,20,0)');
    wb.fillStyle = wg; wb.fillRect(0, 0, W, H); LB.fill(0); }
  const clear = () => LB.fill(0);
  function decay(f) { for (let i = 0; i < LB.length; i++) LB[i] *= f; }
  function splat(x, y, r, g, b) { if (!(x >= 0 && y >= 0 && x < W - 1 && y < H - 1)) return; const ix = x | 0, iy = y | 0, fx = x - ix, fy = y - iy; let k = (iy * W + ix) * 3;
    let w = (1 - fx) * (1 - fy); LB[k] += r * w; LB[k + 1] += g * w; LB[k + 2] += b * w; w = fx * (1 - fy); LB[k + 3] += r * w; LB[k + 4] += g * w; LB[k + 5] += b * w;
    k += W * 3; w = (1 - fx) * fy; LB[k] += r * w; LB[k + 1] += g * w; LB[k + 2] += b * w; w = fx * fy; LB[k + 3] += r * w; LB[k + 4] += g * w; LB[k + 5] += b * w; }
  function cam(px, py, pz, tx, ty, tz, f = 1100, roll = 0) { let fx = tx - px, fy = ty - py, fz = tz - pz; const fl = Math.hypot(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl;
    let rx = -fz, rz = fx; const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl; let ry = 0;
    let ux = ry * fz - rz * fy, uy = rz * fx - rx * fz, uz = rx * fy - ry * fx;
    if (roll) { const c = Math.cos(roll), s = Math.sin(roll); const nrx = rx * c + ux * s, nry = ry * c + uy * s, nrz = rz * c + uz * s; ux = ux * c - rx * s; uy = uy * c - ry * s; uz = uz * c - rz * s; rx = nrx; ry = nry; rz = nrz; }
    return { px, py, pz, fx, fy, fz, rx, ry, rz, ux, uy, uz, f }; }
  const CK = (px, py, pz, tx, ty, tz, f = 1100, roll = 0) => ({ px, py, pz, tx, ty, tz, f, roll });
  const lerpCK = (a, b, k) => { const r = {}; for (const key in a) r[key] = mix(a[key], b[key], k); return r; };
  const lerpCam = (a, b, k) => { const r = lerpCK(a, b, k); return cam(r.px, r.py, r.pz, r.tx, r.ty, r.tz, r.f, r.roll); };
  const useCam = k => { C = cam(k.px, k.py, k.pz, k.tx, k.ty, k.tz, k.f, k.roll); };
  function proj(X, Y, Z) { const dx = X - C.px, dy = Y - C.py, dz = Z - C.pz, z = dx * C.fx + dy * C.fy + dz * C.fz; if (z < 30) return false;
    const s = C.f / z; PX = W / 2 + (dx * C.rx + dy * C.ry + dz * C.rz) * s; PY = H * .45 - (dx * C.ux + dy * C.uy + dz * C.uz) * s; PS = s; PZ = z; return true; }
  const projXY = (X, Y, Z) => proj(X, Y, Z) ? [PX, PY] : null;
  function pt(X, Y, Z, c, a) { if (!proj(X, Y, Z)) return; let k = a * S.w * Math.min(2.4, .35 + PS * .9) * (1 - sstep(3600, 6000, PZ)); if (k < .002) return;
    splat(PX, PY, c[0] * k, c[1] * k, c[2] * k);
    if (PS > 1.35) { const k2 = k * clamp((PS - 1.35) * .6, 0, .5); splat(PX + 1.2, PY, c[0] * k2, c[1] * k2, c[2] * k2); splat(PX - 1.2, PY, c[0] * k2, c[1] * k2, c[2] * k2); splat(PX, PY + 1.2, c[0] * k2, c[1] * k2, c[2] * k2); splat(PX, PY - 1.2, c[0] * k2, c[1] * k2, c[2] * k2); } }
  function seg(x0, y0, z0, x1, y1, z1, c, a, st = 2.2) {
    // Nahebene: das hintere Stück wegschneiden (Ergänzung)
    const d0 = (x0 - C.px) * C.fx + (y0 - C.py) * C.fy + (z0 - C.pz) * C.fz, d1 = (x1 - C.px) * C.fx + (y1 - C.py) * C.fy + (z1 - C.pz) * C.fz;
    if (d0 < 31 && d1 < 31) return;
    if (d0 < 31 || d1 < 31) { const u = (31 - d0) / (d1 - d0); if (d0 < 31) { x0 = mix(x0, x1, u); y0 = mix(y0, y1, u); z0 = mix(z0, z1, u); } else { x1 = mix(x0, x1, u); y1 = mix(y0, y1, u); z1 = mix(z0, z1, u); } }
    if (!proj(x0, y0, z0)) return; const ax = PX, ay = PY; if (!proj(x1, y1, z1)) return;
    const n = Math.max(1, Math.min(400, Math.ceil(Math.hypot(PX - ax, PY - ay) / st))); for (let i = 0; i <= n; i++) { const u = i / n; pt(mix(x0, x1, u), mix(y0, y1, u), mix(z0, z1, u), c, a / Math.sqrt(n / 4 + 1) * 1.6); } }
  // weicher Knoten: ein kleiner Ring aus Punkten wie das Gewicht im Metronom
  function glow(X, Y, Z, c, a, r = 5) { for (let k = 0; k < 10; k++) { const g = k / 10 * Math.PI * 2; pt(X + Math.cos(g) * r, Y + Math.sin(g) * r, Z, c, a / 12); } pt(X, Y, Z, c, a / 4); }
  function finish(o, E = 1.5, b1 = .75, b2 = .7) {
    const d = IMG.data; for (let i = 0, j = 0; i < d.length; i += 4, j += 3) { const r = LB[j] * E, g = LB[j + 1] * E, b = LB[j + 2] * E; d[i] = 255 * r / (1 + r); d[i + 1] = 255 * g / (1 + g); d[i + 2] = 255 * b / (1 + b); d[i + 3] = 255; }
    LX.putImageData(IMG, 0, 0);
    B1X.globalCompositeOperation = 'copy'; B1X.filter = 'blur(3px)'; B1X.drawImage(LC, 0, 0, BW1, BH1); B2X.globalCompositeOperation = 'copy'; B2X.filter = 'blur(5px)'; B2X.drawImage(LC, 0, 0, BW2, BH2);
    o.save(); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.drawImage(warmBG, 0, 0);
    o.globalCompositeOperation = 'lighter'; o.drawImage(LC, 0, 0); o.globalAlpha = b1; o.drawImage(B1, 0, 0, W, H); o.globalAlpha = b2; o.drawImage(B2, 0, 0, W, H); o.restore(); }
  return { init, clear, decay, splat, cam, CK, lerpCK, lerpCam, useCam, proj, projXY, pt, seg, glow, finish, S, LB };
})();
