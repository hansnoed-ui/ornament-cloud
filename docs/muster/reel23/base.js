'use strict';
// Gemeinsame Bausteine der Reels 16–21 (Lesetexte, dritte Runde). Alles aus t berechnet, Zufall nur über rng(seed).
const W = 1080, H = 1350;
let DUR = 100;
const out = document.getElementById('out'), o = out.getContext('2d');
const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const mixc = (c1, c2, t) => [mix(c1[0], c2[0], t), mix(c1[1], c2[1], t), mix(c1[2], c2[2], t)];
const win = (t, a, b, fi = 0.6, fo = 0.6) => sstep(a, a + fi, t) * (1 - sstep(b - fo, b, t));
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const IVORY = [241,232,214], ROUGE = [216,38,28], BLEU = [42,79,208], BLEU_L = [126,156,255], OR = [222,178,104],
      OCRE = [196,138,62], INDIGO = [44,52,120], KRAPP = [150,40,46], GRIS = [150,146,138], NOIR = [7,7,8];
const rgba = (c, a) => `rgba(${c[0]|0},${c[1]|0},${c[2]|0},${clamp(a)})`;
const spaced = (ctx, px) => { if (ctx.letterSpacing !== undefined) ctx.letterSpacing = px + 'px'; };
let F = null, vign, grains = [];
const fv = (k, i) => (F && F[k] && F[k][i]) || 0;

// Polylinie, die sich zeichnet
function poly(pts, closed = false) { if (closed) pts = pts.concat([pts[0]]); const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i-1] + Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1])); return { pts, L, total: L[L.length-1] }; }
function tracePart(ctx, P, p, p0 = 0) { if (p <= p0) return false; const s = p0 * P.total, e = p * P.total, pts = P.pts, L = P.L; let started = false;
  const at = (i, u) => [mix(pts[i-1][0], pts[i][0], u), mix(pts[i-1][1], pts[i][1], u)];
  for (let i = 1; i < pts.length; i++) { if (L[i] < s) continue; const seg = (L[i] - L[i-1]) || 1;
    if (!started) { const q = L[i-1] >= s ? pts[i-1] : at(i, (s - L[i-1]) / seg); ctx.moveTo(q[0], q[1]); started = true; }
    if (L[i] <= e) ctx.lineTo(pts[i][0], pts[i][1]); else { const q = at(i, (e - L[i-1]) / seg); ctx.lineTo(q[0], q[1]); break; } } return true; }
function pointAt(P, p) { const e = clamp(p) * P.total, L = P.L, pts = P.pts; for (let i = 1; i < pts.length; i++) if (L[i] >= e) { const u = (e - L[i-1]) / ((L[i]-L[i-1]) || 1); return [mix(pts[i-1][0], pts[i][0], u), mix(pts[i-1][1], pts[i][1], u)]; } return pts[pts.length-1]; }
function stroke(ctx, pathFn, col, a, lw = 1.6, glow = 0.18) { if (a <= 0.004) return; ctx.save(); ctx.beginPath(); pathFn(ctx); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (glow > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rgba(col, a * glow); ctx.lineWidth = lw * 5; ctx.stroke(); ctx.strokeStyle = rgba(col, a * glow * .5); ctx.lineWidth = lw * 11; ctx.stroke(); }
  ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = rgba(col, a); ctx.lineWidth = lw; ctx.stroke(); ctx.restore(); }
const goldStroke = (ctx, f, a, lw = 1.6, col = OR, glow = 0.18) => stroke(ctx, f, col, a, lw, glow);
const redThread = (ctx, f, a, lw = 3) => stroke(ctx, f, ROUGE, a, lw, 0.32);
function dot(ctx, x, y, r, col, a, glow = 3) { if (a <= 0.004) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * glow * 2); g.addColorStop(0, rgba(col, a * .55)); g.addColorStop(1, rgba(col, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * glow * 2, 0, 7); ctx.fill();
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = rgba(col, a); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); }

// Frankenthaler-Flecken: weiche, geschichtete Farbwolken, einmal vorberechnet
function stain(seed, cols, w = W, h = H, n = 26, blur = 60) { const c = mk(w, h), x = c.getContext('2d'), r = rng(seed); x.filter = `blur(${blur}px)`;
  for (let k = 0; k < n; k++) { const col = cols[k % cols.length], cx = r() * w, cy = r() * h, rad = (0.08 + r() * 0.22) * Math.min(w, h);
    x.fillStyle = rgba(col, 0.10 + r() * 0.22); x.beginPath(); const m = 9 + (r() * 6 | 0);
    for (let j = 0; j <= m; j++) { const a = j / m * Math.PI * 2, rr = rad * (0.6 + r() * 0.6); j ? x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * (0.6 + r() * .5)) : x.moveTo(cx + rr, cy); } x.fill(); }
  x.filter = 'none'; return c; }
// Guilloche (Rosette)
function guilloche(ctx, cx, cy, R, r, d, turns, p, col, a, lw = 0.9, rot = 0) { goldStroke(ctx, c => { const N = Math.max(2, (900 * turns * p) | 0);
  for (let i = 0; i <= N; i++) { const th = i / 900 * Math.PI * 2 + rot, x = (R - r) * Math.cos(th) + d * Math.cos((R - r) / r * th), y = (R - r) * Math.sin(th) - d * Math.sin((R - r) / r * th); i ? c.lineTo(cx + x, cy + y) : c.moveTo(cx + x, cy + y); } }, a, lw, col, 0.12); }
// Mäanderband
function meander(ctx, x0, y0, len, s, p, col, a, lw = 1.4) { const pts = []; let x = x0; const n = Math.floor(len / (s * 4));
  for (let i = 0; i < n; i++) { pts.push([x, y0], [x, y0 - s * 3], [x + s * 3, y0 - s * 3], [x + s * 3, y0 - s], [x + s, y0 - s], [x + s, y0 - s * 2], [x + s * 2, y0 - s * 2], [x + s * 2, y0], [x + s * 4, y0]); x += s * 4; }
  const P = poly(pts); goldStroke(ctx, c => tracePart(c, P, p), a, lw, col, 0.1); }

// Tafeln
function yearCard(ctx, t, a, b, year, cap, capFr) { const al = win(t, a, b, 0.6, 0.9); if (al <= 0) return; ctx.save(); ctx.globalAlpha = al; ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 18;
  ctx.fillStyle = rgba(ROUGE, 1); ctx.font = '700 120px "Bodoni Moda"'; spaced(ctx, 2); ctx.fillText(year, W/2, 170);
  ctx.fillStyle = rgba(IVORY, .92); ctx.font = '400 32px "Barlow Condensed"'; spaced(ctx, 9); ctx.fillText(cap, W/2, 228);
  if (capFr) { ctx.fillStyle = rgba(BLEU_L, .95); ctx.font = 'italic 400 42px "Bodoni Moda"'; spaced(ctx, 0); ctx.fillText(capFr, W/2, 280); } ctx.restore(); }
function tag(ctx, x, y, cap, fr, a) { if (a <= 0.004) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 12;
  ctx.fillStyle = rgba(IVORY, .88); ctx.font = '400 28px "Barlow Condensed"'; spaced(ctx, 8); ctx.fillText(cap, x, y);
  if (fr) { ctx.fillStyle = rgba(BLEU_L, .95); ctx.font = 'italic 400 36px "Bodoni Moda"'; spaced(ctx, 0); ctx.fillText(fr, x, y + 42); } ctx.restore(); }
function godard(ctx, word, glosse, a, y = 620, size = 96) { if (a <= 0.004) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = 20;
  ctx.font = `700 ${size}px "Bodoni Moda"`; spaced(ctx, size * 0.08); const mw = ctx.measureText(word).width; if (mw > 960) { size = size * 960 / mw; ctx.font = `700 ${size}px "Bodoni Moda"`; spaced(ctx, size * 0.08); }
  ctx.fillStyle = rgba(IVORY, .97); ctx.fillText(word, W/2, y);
  if (glosse) { ctx.fillStyle = rgba(BLEU_L, .95); ctx.font = `italic 400 ${size * 0.5 | 0}px "Bodoni Moda"`; spaced(ctx, 0); ctx.fillText(glosse, W/2, y + size * 0.72); } ctx.restore(); }
function mono(ctx, txt, x, y, a, col = GRIS, size = 18, align = 'left') { if (a <= 0.004) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = align; ctx.fillStyle = rgba(col, 1); ctx.font = `300 ${size}px "Plex Mono"`; spaced(ctx, 2); ctx.fillText(txt, x, y); ctx.restore(); }
function endCard(ctx, t, t0, nr, word, glosse, names) { const a = sstep(t0, t0 + 1.2, t); if (a <= 0) return;
  ctx.save(); ctx.fillStyle = rgba(NOIR, a * 0.55); ctx.fillRect(0, 0, W, H); ctx.restore();
  mono(ctx, 'LESETEXT ' + nr + ' · ORNAMENT.CLOUD', W/2, 470, a * .8, GRIS, 20, 'center');
  godard(ctx, word, glosse, a, 640, 104);
  ctx.save(); ctx.globalAlpha = a * sstep(t0 + .6, t0 + 1.8, t); ctx.textAlign = 'center'; ctx.fillStyle = rgba(IVORY, .7); ctx.font = '400 30px "Barlow Condensed"'; spaced(ctx, 6);
  names.forEach((n, k) => ctx.fillText(n.toUpperCase(), W/2, 820 + k * 44)); ctx.restore();
  redThread(ctx, c => { c.moveTo(W/2 - 90 * a, 760); c.lineTo(W/2 + 90 * a, 760); }, a, 2.5); }

function buildStatic() { vign = mk(); const v = vign.getContext('2d'); const g = v.createRadialGradient(W/2, H*.46, H*.22, W/2, H*.5, H*.74);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.82)'); v.fillStyle = g; v.fillRect(0, 0, W, H);
  const g2 = v.createLinearGradient(0, H - 330, 0, H); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,0.55)'); v.fillStyle = g2; v.fillRect(0, H - 330, W, 330);
  for (let k = 0; k < 3; k++) { const c = mk(), x = c.getContext('2d'), id = x.createImageData(W, H), r = rng(77 + k);
    for (let i = 0; i < id.data.length; i += 4) { const n = (r()+r()+r())/3*255; id.data[i] = id.data[i+1] = id.data[i+2] = n; id.data[i+3] = 255; } x.putImageData(id, 0, 0); grains.push(c); } }

function wrap(ctx, txt, maxW) { const ws = txt.split(' '), lines = []; let cur = '';
  for (const w of ws) { const tr = cur ? cur + ' ' + w : w; if (ctx.measureText(tr).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tr; } if (cur) lines.push(cur);
  if (lines.length >= 2) { // ausgewogen umbrechen
    const n = lines.length; let best = null; const tot = ctx.measureText(txt).width;
    const rec = (start, k, acc) => { if (k === 1) { const l = ws.slice(start).join(' '), wl = ctx.measureText(l).width; if (wl > maxW) return; const all = acc.concat([l]);
        const sc = all.reduce((s, x) => s + Math.pow(ctx.measureText(x).width - tot / n, 2), 0); if (!best || sc < best[0]) best = [sc, all]; return; }
      for (let e = start + 1; e < ws.length; e++) { const l = ws.slice(start, e).join(' '); if (ctx.measureText(l).width > maxW) break; rec(e, k - 1, acc.concat([l])); } };
    if (n <= 3) rec(0, n, []); if (best) return best[1]; }
  return lines; }
function drawSubs(ctx, t) { const C = window.CUES;
  for (let k = 0; k < C.length; k++) { const [a, b0, l1, l2] = C[k]; let b = b0;
    if (k + 1 < C.length) { const na = C[k+1][0]; b = na - b0 < 0.6 ? na - 0.1 : Math.min(b0 + 0.35, na - 0.3); } else b = b0 + 0.6;
    const al = sstep(a - 0.12, a + 0.08, t) * (1 - sstep(b - 0.1, b + 0.04, t)); if (al <= 0) continue;
    ctx.save(); ctx.globalAlpha = al; ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,0.95)'; ctx.shadowBlur = 16;
    ctx.font = '400 44px "Barlow Condensed"'; spaced(ctx, 0.8); const L1 = wrap(ctx, l1, 930);
    let y = 1290 - L1.length * 52 + 40;
    ctx.fillStyle = 'rgba(244,238,226,0.97)'; L1.forEach(l => { ctx.fillText(l, W/2, y); y += 52; });
    ctx.restore(); } }

window.renderFrame = i => {
  const t = i / F.fps;
  o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.filter = 'none';
  o.fillStyle = '#070708'; o.fillRect(0, 0, W, H);
  window.SCENE(o, t, i);
  o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
  o.drawImage(vign, 0, 0); if (!location.search.includes('cover')) drawSubs(o, t);
  o.globalAlpha = 0.055; o.drawImage(grains[i % 3], 0, 0); o.globalAlpha = 1;
  const fade = sstep(0, 0.6, t) * (1 - sstep(DUR - 1.3, DUR, t));
  if (fade < 1) { o.fillStyle = `rgba(7,7,8,${1 - fade})`; o.fillRect(0, 0, W, H); }
};
window.ready = (async () => {
  F = await (await fetch('feat.json')).json(); DUR = F.n / F.fps;
  await document.fonts.load('700 96px "Bodoni Moda"'); await document.fonts.load('400 96px "Bodoni Moda"'); await document.fonts.load('italic 400 76px "Bodoni Moda"');
  await document.fonts.load('400 30px "Barlow Condensed"'); await document.fonts.load('300 13px "Plex Mono"');
  await document.fonts.load('400 30px "Barlow Condensed"', 'ćú'); await document.fonts.load('700 96px "Bodoni Moda"', 'ćú');
  buildStatic(); if (window.BUILD) await window.BUILD();
  return F.n;
})();

// ---- Stil für 22–26: Grund aus Farbschleiern, gravierte Schraffur statt Flächen ----
let GRUND = null;
function grundBauen(seed, cols) { GRUND = [stain(seed, cols, W, H, 22, 90), stain(seed + 7, cols, W, H, 22, 90)]; }
function grund(ctx, t, a = .5) { if (!GRUND) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const u = .5 + .5 * Math.sin(t * .05); ctx.globalAlpha = a * (1 - u); ctx.drawImage(GRUND[0], Math.sin(t * .03) * 30 - 30, Math.cos(t * .025) * 30 - 30, W + 60, H + 60);
  ctx.globalAlpha = a * u; ctx.drawImage(GRUND[1], Math.cos(t * .02) * 30 - 30, Math.sin(t * .035) * 30 - 30, W + 60, H + 60); ctx.restore(); }
function hatch(ctx, pathFn, ang, gap, col, a, lw = .8, box = [0, 0, W, H]) { if (a <= .004) return; ctx.save(); ctx.beginPath(); pathFn(ctx); ctx.clip();
  ctx.strokeStyle = rgba(col, a); ctx.lineWidth = lw; ctx.beginPath(); const [x0, y0, w, h] = box, c = Math.cos(ang), s = Math.sin(ang), R = Math.hypot(w, h), mx = x0 + w / 2, my = y0 + h / 2;
  for (let d = -R / 2; d <= R / 2; d += gap) { ctx.moveTo(mx + c * -R / 2 - s * d, my + s * -R / 2 + c * d); ctx.lineTo(mx + c * R / 2 - s * d, my + s * R / 2 + c * d); } ctx.stroke(); ctx.restore(); }
