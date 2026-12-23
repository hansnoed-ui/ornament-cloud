/* Das Zeichen als Druckgrafik: Nach dem Zeichnen im Sand wird es auf Papier gedruckt, in zwei Farben.
   Grundlage ist ein Abstandsfeld (wie weit ist jeder Punkt von der gezeichneten Linie weg?).
   Daraus entstehen volle Linien, Höhenlinien und die Formen zwischen den Nachbarn. Jeder Zug hat eine eigene Drucksprache. */
{
/* Papier, erste Farbe, zweite Farbe, beide übereinander */
const BLAETTER = {
  "Wiederholen": ["#f1ecf9", "#1b2453", "#c2472f", "#3d1530"], "Abweichen": ["#e9cf8a", "#1a2344", "#b23a27", "#3f141f"],
  "Lösen": ["#dbe7ee", "#7e2038", "#d99a2b", "#5a1522"], "Übersetzen": ["#141c36", "#a6cfe2", "#e8805f", "#fbf1f6"],
  "Weitergeben": ["#f4dde2", "#571735", "#1c6557", "#2b1428"], "Rahmen und wiederkehren": ["#e6f0e6", "#154638", "#cf6a48", "#4b2219"],
  "Verkörpern": ["#d3c6f1", "#171f42", "#b8402b", "#3b1428"]
};
const FEIN = 144, UM = 45, RAND = UM / FEIN, BREIT = FEIN + UM * 2 + 1; /* Das Feld reicht rundum ein Stück über das Zeichen hinaus */
const farbe = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), klemm = x => x < 0 ? 0 : x > 1 ? 1 : x;

/* Gleichmässige Stützpunkte im Abstand a */
function stuetzen(s, a) {
  const r = [s[0]]; let rest = a;
  for (let i = 1; i < s.length; i++) { let [x, y] = s[i - 1]; const [X, Y] = s[i]; let l = Math.hypot(X - x, Y - y); while (l >= rest) { x += (X - x) * rest / l; y += (Y - y) * rest / l; r.push([x, y]); l -= rest; rest = a; } rest -= l; }
  if (r.length < 2 || rest < a * .6) r.push(s.length > 1 ? s.at(-1) : [s[0][0] + .001, s[0][1]]); else r[r.length - 1] = s.at(-1); return r;
}
/* Ecken abrunden, k mal */
const runde = (r, k) => { for (; k && r.length > 2; k--) r = [r[0], ...r.slice(1).flatMap((p, i) => { const a = r[i]; return [[a[0] * .75 + p[0] * .25, a[1] * .75 + p[1] * .25], [a[0] * .25 + p[0] * .75, a[1] * .25 + p[1] * .75]]; }), r.at(-1)]; return r; };
/* Aus dem Zug des Fingers wird eine glatt geschnittene Linie. Die Vorlagen haben nur wenige Punkte und werden zuerst weich. */
const glatt = s => stuetzen(runde(stuetzen(Zeichen.eigen ? s : runde(s, 3), .075), 3), .027);
/* Breite der Linie an jedem Punkt, wie mit einer Bandzugfeder: quer zur Feder breit, längs dazu fein, an den Enden spitz */
function schwellen(r, kraft) {
  const n = r.length, lang = [0]; for (let i = 1; i < n; i++) lang.push(lang[i - 1] + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]));
  const L = lang[n - 1], roh = r.map((_, i) => { const a = r[Math.max(0, i - 1)], b = r[Math.min(n - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return Math.abs(x * .57 + y * .82) / l; });
  return roh.map((_, i) => { let s = 0, g = 0; for (let k = i; k >= 0 && lang[i] - lang[k] < .09; k--) { s += roh[k]; g++; } for (let k = i + 1; k < n && lang[k] - lang[i] < .09; k++) { s += roh[k]; g++; } const ende = klemm(Math.min(lang[i], L - lang[i]) / Math.min(.16, L / 2 || 1)); return (.007 + .043 * (s / g) ** 1.5 * (.12 + .88 * ende * (2 - ende))) * kraft; });
}
/* Zwei Felder, einmal je Zeichen gerechnet: Abstand zur Mitte der Linie und Abstand (.rand) zum Rand der an- und abschwellenden Linie */
function feld(striche, kraft = 1) {
  const st = [], linie = [];
  for (const s of striche) {
    const r = glatt(s), b = schwellen(r, kraft); linie.push(...r);
    for (let i = 1; i < r.length; i++) { const [x, y] = r[i - 1], dx = r[i][0] - x, dy = r[i][1] - y; st.push(x, y, dx, dy, 1 / (dx * dx + dy * dy || 1e-9), b[i - 1], b[i] - b[i - 1]); }
  }
  const D = new Float32Array(BREIT * BREIT), S = new Float32Array(BREIT * BREIT);
  for (let j = 0; j < BREIT; j++) for (let i = 0; i < BREIT; i++) {
    const x = i / FEIN - RAND, y = j / FEIN - RAND; let m = 9, e = 9;
    for (let k = 0; k < st.length; k += 7) { const a = x - st[k], b = y - st[k + 1]; let t = (a * st[k + 2] + b * st[k + 3]) * st[k + 4]; t = t < 0 ? 0 : t > 1 ? 1 : t; const u = a - t * st[k + 2], v = b - t * st[k + 3], d = u * u + v * v; if (d < m) m = d; const g = e + st[k + 5] + t * st[k + 6]; if (g > 0 && d < g * g) e = Math.sqrt(d) - st[k + 5] - t * st[k + 6]; else if (g <= 0) { const q = Math.sqrt(d) - st[k + 5] - t * st[k + 6]; if (q < e) e = q; } }
    D[j * BREIT + i] = Math.sqrt(m); S[j * BREIT + i] = e;
  }
  D.linie = linie; D.rand = S; return D;
}
const lies = (D, u, v) => {
  const fern = u < -RAND || v < -RAND || u > 1 + RAND || v > 1 + RAND ? Math.hypot(Math.max(0, -RAND - u, u - 1 - RAND), Math.max(0, -RAND - v, v - 1 - RAND)) : 0;
  let x = (u + RAND) * FEIN, y = (v + RAND) * FEIN; x = x < 0 ? 0 : x > BREIT - 1.001 ? BREIT - 1.001 : x; y = y < 0 ? 0 : y > BREIT - 1.001 ? BREIT - 1.001 : y;
  const i = x | 0, j = y | 0, a = x - i, b = y - j, n = j * BREIT + i; return (D[n] * (1 - a) + D[n + 1] * a) * (1 - b) + (D[n + BREIT] * (1 - a) + D[n + BREIT + 1] * a) * b + fern;
};
let merk = { fassung: -1 };
function felder() {
  if (merk.fassung !== Zeichen.fassung || !merk.D) {
    const f = Zeichen.form.map(s => s.map(([x, y]) => [.5 + (x - .5) * 1.1, .5 + (y - .5) * 1.1])), D = feld(f), alle = [];
    for (let j = UM; j < UM + FEIN; j += 4) for (let i = UM; i < UM + FEIN; i += 4) alle.push(D.rand[j * BREIT + i]);
    alle.sort((a, b) => a - b); merk = { fassung: Zeichen.fassung, form: f, D, weit: Math.max(.09, alle[Math.floor(alle.length * .975)]) };
  }
  return merk;
}
const kopie = (m, k) => (m.kopien ??= [m.D])[k] ??= feld(abschrift(m.form.map(s => stuetzen(s, .22)), k * .95).map(s => runde(s, 3)), .55 + k * .16);

/* Körnung: Papierfaser und kleine Stellen, an denen die Farbe nicht deckt */
const K = 256, korn = new Float32Array(K * K);
{ const w = wuerfel(41), grob = Array.from({ length: 33 * 33 }, w); for (let y = 0; y < K; y++) for (let x = 0; x < K; x++) { const gx = x / 8, gy = y / 8, i = gx | 0, j = gy | 0, a = gx - i, b = gy - j, q = (r, c) => grob[(r % 32) * 33 + c % 32]; korn[y * K + x] = .55 * w() + .45 * ((q(j, i) * (1 - a) + q(j, i + 1) * a) * (1 - b) + (q(j + 1, i) * (1 - a) + q(j + 1, i + 1) * a) * b); } }

window.Druck = class {
  constructor(cv) { this.cv = cv; this.g = cv.getContext("2d"); this.stoss = new Map(); this.ro = new ResizeObserver(() => { if (this.zug && (cv.clientWidth !== this.w || cv.clientHeight !== this.h)) this.zeige(this.zug, this.verdeckt, true); }); this.ro.observe(cv); cv.addEventListener("click", e => this.tipp(e)); }
  weg() { this.fort = true; this.ro.disconnect(); cancelAnimationFrame(this.bild); }
  leere() { this.zug = ""; this.gedeckt = null; cancelAnimationFrame(this.bild); this.bild = 0; this.cv.classList.remove("da"); }
  zeige(zug, verdeckt = 0, still = false, gedeckt) {
    this.gedeckt = gedeckt || this.gedeckt; this.still = still; if (zug !== this.zug || this.cv.clientWidth !== this.w) this.kern = null;
    const cv = this.cv, w = this.w = cv.clientWidth, h = this.h = cv.clientHeight; Object.assign(this, { zug, verdeckt }); if (!w || !h) return;
    const d = this.d = Math.min(devicePixelRatio || 1, w > 860 ? 2 : 3); cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    const hoch = this.hoch = h - verdeckt; this.andere ??= null; this.stoss.clear(); this.raster(w, hoch); this.rechne(); cv.classList.add("da");
    this.t = still || RUHIG.matches ? 1 : 0; this.start = 0; this.anstossen();
  }
  raster(w, hoch) {
    const z = this.zug, gross = z === "Übersetzen" || z === "Verkörpern"; let sp;
    if (gross) { this.s = Math.min(w, hoch) * .86; this.spalten = 8; this.x0 = (w - this.s) / 2; this.y0 = (hoch - this.s) / 2; this.zeilen = 1; return; }
    const ziel = Math.max(z === "Lösen" ? 170 : z === "Wiederholen" ? 90 : z === "Rahmen und wiederkehren" ? 84 : 112, Math.sqrt(w * hoch) / (z === "Lösen" ? 3 : z === "Rahmen und wiederkehren" ? 6.5 : 5));
    sp = Math.max(z === "Lösen" ? 2 : 3, Math.round(w / ziel)); this.s = w / sp; this.spalten = sp; this.x0 = 0; this.zeilen = Math.max(2, Math.round(hoch / this.s));
    if (z === "Rahmen und wiederkehren") { this.s = Math.min(w / (sp + .3), hoch / (this.zeilen + .3)); this.spalten = Math.max(3, Math.floor(w / this.s - .2)); this.x0 = (w - this.spalten * this.s) / 2; this.y0 = (hoch - this.zeilen * this.s) / 2; }
    else this.y0 = (hoch - this.zeilen * this.s) / 2;
    if (!this.andere || this.andere[0] >= this.zeilen || this.andere[1] >= sp) this.andere = [Math.floor(this.zeilen / 2), sp > 3 ? sp - 2 : 1];
  }
  /* Für jeden Punkt: wie viel erste und wie viel zweite Farbe? s = Feldgrösse in Pixeln, px = ein Gerätepixel in Feldeinheiten */
  sprache() {
    const m = felder(), { D, weit } = m, { s, x0, y0, spalten, zeilen, zug, d } = this, px = 1 / (s * d), voll = (a, b) => klemm((b - a) / px + .5), band = (a, von, bis) => Math.min(voll(von, a), voll(a, bis)), mod = (a, n) => ((a % n) + n) % n;
    const { w, hoch } = this, S = D.rand, haar = Math.max(.007, .8 / s);
    /* Licht von links oben: Auf der hellen Seite bleiben die Stichellinien fein, auf der dunklen werden sie kräftig */
    const schatten = (F, a, b, e, fx = 1, fy = 1) => { const h = .02, x = (lies(F, a + h, b) - e) * fx, y = (lies(F, a, b + h) - e) * fy, l = Math.hypot(x, y) || 1; return klemm(.5 + (x * .6 + y * .8) / l * .5); };
    /* Stichellinien im Abstand t, deren Stärke st (0 bis 1) an- und abschwillt */
    const stich = (e, t, st) => { const q = e / t, f = Math.abs(q - Math.floor(q) - .5) * 2; return st <= 0 ? 0 : klemm((st - f) * t / 2 / px + .5); };
    /* Rosette: Ringe aus dem Zeichen, jeder nach innen kleiner. Die Abbildung hält alle Winkel, darum bleibt die Form erhalten.
       Helle und dunkle Ringe wechseln sich ab, der Abstand der Stichellinien bleibt auf dem ganzen Blatt gleich fein. */
    if (zug === "Wiederholen") { const N = 12, W = Math.PI * 2 / N, [mx, my] = this.kern || [w / 2, hoch / 2], R = Math.min(w, hoch) * .485, enge = 5.2 / d < 2.1 ? 1.9 : 5.2 / d, klein = 10, G = 1.13;
      /* Linien im Abstand von etwa „enge“ Pixeln; wo das Feld kleiner wird, laufen jede zweite Linie aus */
      const fein = (e, g, st) => { const l = Math.log2(enge / g / .0125), k = Math.floor(l), T = .0125 * 2 ** k, q = e / T, n = l - k, a = Math.abs(q - 2 * Math.round(q / 2)); return klemm(Math.max(st * (1 + n) / 2 - a, n > .95 ? -1 : st * (1 - n) / 2 - 1 + a) * T * g * d + .5); };
      return (x, y, o) => {
        const X = x - mx, Y = y - my, r = Math.hypot(X, Y) || .001, g0 = r * W, g = g0 / G, kreis = (a, b) => klemm((b - Math.abs(r - a)) * d + .5);
        if (g0 < klein) { const q = r / (klein / W); o[0] = q < .3 ? 1 : fein(q, klein / W, .5); o[1] = q < .62 && q > .3 ? 1 : 0; return; }
        const V = Math.log(r / R) / W, z = Math.floor(V), v = V - z, U = Math.atan2(Y, X) / W + N + (z & 1), c = Math.floor(U), sp = c & 1, u = sp ? 1 - U + c : U - c;
        const a = .5 + (u - .5) * G, b = .5 + (.5 - v) * G, e = lies(S, a, b), E = e * g, h = .02, dunkel = z & 1, saum = Math.min(v, 1 - v) * g0;
        if (saum < 3.4) { o[0] = saum < .9 ? 1 : klemm((.5 - Math.abs(saum - 2.5)) * d + .5); return; }
        /* Licht von links oben, in das gedrehte Feld übertragen */
        const cx = X / r, cy = Y / r, tx = (-.6 * cy + .8 * cx) * (sp ? -1 : 1), ty = -(.6 * cx + .8 * cy), gx = lies(S, a + h, b) - e, gy = lies(S, a, b + h) - e, k = klemm(.5 + (gx * tx + gy * ty) / (Math.hypot(gx, gy) || 1) * .5);
        const strich = (von, bis) => klemm((Math.min(E - von, bis - E)) * d + .5), stark = g > 34;
        if (dunkel) {
          if (e < 0) { o[1] = stark ? fein(-e, g, .22 + .55 * (1 - k)) : 0; if (E > -.9) o[1] = 0; return; }
          o[0] = E < 1.7 ? 0 : E < 2.6 ? 1 : fein(e, g, .42 + .34 * k); o[1] = E > 2.6 && e > weit * .55 ? klemm((e - weit * .55) * g * d) : 0;
        } else {
          if (E < .5) { o[0] = klemm(.5 - E * d); if (stark && E < -2.6) o[0] *= 1 - fein(-e, g, .16 + .34 * (1 - k)); return; }
          if (stark && E < 3.2) { o[0] = strich(1.9, 2.5); return; }
          o[1] = fein(e, g, .1 + .5 * k); if (e > weit * .8) o[0] = klemm((e - weit * .8) * g * d) * (stark ? fein(e, g, .8) : 1);
        }
      };
    }
    if (zug === "Abweichen") { const [ar, ac] = this.andere; return (x, y, o) => {
      const u = (x - x0) / s, v = (y - y0) / s, c = Math.floor(u), r = Math.floor(v), a = u - c, b = v - r;
      if (r === ar && c === ac) { const p = (a - .5) * .7071, q = (b - .5) * .7071, A = .5 + (p + q) * 1.05, B = .5 + (q - p) * 1.05, e = lies(S, A, B); o[1] = voll(.012, e); o[0] = e > .035 ? stich(e, .02, .2 + .6 * schatten(S, A, B, e)) : band(e, -.022, -.022 + haar); return; }
      const e = lies(S, a, b), ab = Math.hypot(u - ac - .5, v - ar - .5); o[0] = Math.max(voll(e, 0), band(e, .028, .028 + haar)); o[1] = e > .055 ? stich(ab, .03, .1 + .3 * klemm(1.6 / (ab + .6) - .35) + .12 * schatten(S, a, b, e)) : 0;
    }; }
    if (zug === "Lösen") { const z = wuerfel(zahl("los" + Math.round(weit * 1e4))), p = D.linie, teile = Array.from({ length: (zeilen + 3) * (spalten + 1) }, () => { const q = p[Math.floor(z() * p.length)]; return [q[0], q[1], Math.floor(z() * 4)]; }), g = 2.7, P = px / g, T = .0064; return (x, y, o) => {
      const u = (x - x0) / s, v = (y - y0) / s, c = Math.floor(u), r = Math.floor(v), t = teile[mod(r, zeilen + 3) * spalten + mod(c, spalten)]; let a = (u - c - .5) / g, b = (v - r - .5) / g; if (t[2] & 1) [a, b] = [b, -a]; if (t[2] & 2) { a = -a; b = -b; }
      const A = t[0] + a, B = t[1] + b, e = lies(S, A, B) - .012, n = klemm(-e / P + .5), q = e / T, f = Math.abs(q - Math.floor(q) - .5) * 2, k = schatten(S, A, B, e + .012), linien = m => klemm((m - f) * T / 2 / P + .5);
      if (mod(r + c, 2)) { o[1] = n; o[0] = n > .5 ? linien(.12 + .3 * k) : linien(.35 + .5 * k); } else { o[0] = n > .5 ? 1 - linien(.14) * (e < -.006) : linien(.12 + .3 * k); o[1] = e > .006 && lies(S, A - .03, B - .035) < .012 ? 1 : 0; }
    }; }
    if (zug === "Übersetzen") { const netz = (x, y, w, g, tiefe) => { const co = Math.cos(w), si = Math.sin(w), p = (x * co + y * si) / g, q = (y * co - x * si) / g, i = Math.round(p), j = Math.round(q), X = (i * co - j * si) * g, Y = (i * si + j * co) * g, r = tiefe(X, Y) * g; return klemm((r - Math.hypot((p - i) * g, (q - j) * g)) * d + .5); }, g = Math.max(4.6, s / 72);
      return (x, y, o) => {
        o[0] = netz(x, y, .42, g, (X, Y) => { const e = lies(D, (X - x0) / s, (Y - y0) / s), h = .5 + .5 * Math.cos(e * 62); return .66 * Math.exp(-((e / .05) ** 2)) + .34 * h * Math.exp(-e * 5.5) + .05; });
        o[1] = netz(x, y, 1.2, g, (X, Y) => { const e = lies(D, (X - x0) / s - .035, (Y - y0) / s - .042); return .6 * Math.exp(-((e / .045) ** 2)); });
      }; }
    if (zug === "Weitergeben") { const n = spalten * zeilen; return (x, y, o) => {
      const u = (x - x0) / s, v = (y - y0) / s, r = Math.floor(v), c = Math.floor(u), i = klemm((r * spalten + (mod(r, 2) ? spalten - 1 - c : c)) / (n - 1)), w = i * 1.3, co = Math.cos(w), si = Math.sin(w), a = u - c - .5, b = v - r - .5;
      const F = kopie(m, Math.round(i * 5)).rand, A = .5 + (a * co - b * si) * 1.12, B = .5 + (b * co + a * si) * 1.12, e = lies(F, A, B), k = Math.floor(e / .027);
      o[0] = voll(e, 0); o[1] = k > 0 && k < 2 + i * 9 ? stich(e, .027, (.2 + .5 * schatten(F, A, B, e)) * (1 - k / (3 + i * 11))) : 0;
    }; }
    if (zug === "Rahmen und wiederkehren") { const aus = Math.floor(spalten / 2); return (x, y, o) => {
      const u = (x - x0) / s, v = (y - y0) / s, c = Math.floor(u), r = Math.floor(v); if (c < 0 || r < 0 || c >= spalten || r >= zeilen) return;
      const li = c === 0, re = c === spalten - 1, ob = r === 0, un = r === zeilen - 1; if (!(li || re || ob || un)) { const k = Math.min(u - 1, spalten - 1 - u, v - 1, zeilen - 1 - v); o[0] = Math.max(band(k, .07, .07 + haar * 2), band(k, .11, .135)); o[1] = band(k, .17, .17 + haar * 2); return; }
      let a = u - c, b = v - r; if ((li || re) && !ob && !un) { [a, b] = [b, a]; if (re) b = 1 - b; if (mod(r, 2)) a = 1 - a; } else { if (un) b = 1 - b; if (mod(c, 2)) a = 1 - a; }
      if (un && c === aus && spalten > 3) return;
      const ecke = (li || re) && (ob || un), e = lies(S, a, b), k = schatten(S, a, b, e), innen = band(e, -.026, -.026 + haar);
      if (ecke) { o[1] = Math.max(voll(e, 0) * (1 - innen), band(e, .026, .026 + haar)); o[0] = e > .05 ? stich(e, .021, .12 + .45 * k) : 0; } else { o[0] = e > .03 ? stich(e, .021, .4 + .55 * k) : 0; o[1] = voll(e, 0) * (1 - innen); }
    }; }
    return (x, y, o) => { /* Verkörpern: ein breiter Zug, geschnitten wie Holz */
      const u = (x - x0) / s, v = (y - y0) / s, e = lies(D, u, v), innen = e < .125, k = schatten(D, u, v, e), t = .0095;
      o[0] = innen ? stich(e, t, .85 - .6 * k) : stich(e, t, Math.max(.09, (.75 - e * 1.6) * (.15 + .85 * k))); o[1] = voll2(lies(D, u - .022, v - .026), .128, px);
    };
    function voll2(a, b, p) { return klemm((b - a) / p + .5); }
  }
  rechne() {
    const { width: W, height: H } = this.cv, blatt = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; };
    this.papier = BLAETTER[this.zug][0]; this.punkt = this.sprache(); this.eins = blatt(); this.zwei = blatt(); this.fertig = 0;
  }
  /* Streifen um Streifen rechnen, damit das Handy dabei flüssig bleibt */
  streifen(ms) {
    /* Verwandelte Abschriften kosten je ein Feld: höchstens eine pro Bild */
    if (this.zug === "Weitergeben" && ms < 1e3) { const m = felder(); for (let k = 1; k < 6; k++) if (!m.kopien?.[k]) { kopie(m, k); return; } }
    const bis = performance.now() + ms, { cv, d, punkt: f } = this, W = cv.width, H = cv.height, [p0, p1, p2, p3] = BLAETTER[this.zug].map(farbe), o = [0, 0], N = 24;
    while (this.fertig < H && performance.now() < bis) {
      const von = this.fertig, z = Math.min(N, H - von), a = new ImageData(W, z), b = new ImageData(W, z), A = a.data, B = b.data;
      for (let j = von, n = 0; j < von + z; j++) for (let i = 0; i < W; i++, n += 4) {
        const k = korn[(j & 255) * K + (i & 255)], k2 = korn[((j * 3 + 91) & 255) * K + ((i * 3 + 37) & 255)], rau = (k - .5) * .22;
        o[0] = o[1] = 0; f(i / d + rau, j / d + rau * .7, o); let u = o[0], v = o[1];
        /* Der Farbauftrag deckt nicht überall */
        const l = k * .6 + k2 * .4; if (u > 0) u *= l < .14 ? .72 : .95 + k * .05; if (v > 0) v *= l > .86 ? .74 : .93 + k2 * .07;
        const s = (k - .5) * 6;
        for (let c = 0; c < 3; c++) { const e = p0[c] * (1 - u) + p1[c] * u; A[n + c] = e + s; B[n + c] = e * (1 - v) + (p2[c] * (1 - u) + p3[c] * u) * v + s; }
        A[n + 3] = B[n + 3] = 255;
      }
      this.eins.getContext("2d").putImageData(a, 0, von); this.zwei.getContext("2d").putImageData(b, 0, von); this.fertig += z;
    }
  }
  anstossen() { if (!this.fort && !this.bild) this.bild = requestAnimationFrame(t => { this.bild = 0; this.male(t); }); }
  /* Erst druckt die eine Farbe Streifen um Streifen, dann kommt die zweite darüber */
  male(jetzt) {
    if (!this.zug || !this.eins) return; const { g, cv, d } = this, W = cv.width, H = cv.height; let weiter = false;
    if (this.fertig < H) { this.streifen(this.still || RUHIG.matches ? 1e4 : 9); weiter = this.fertig < H; }
    if (this.t < 1) { this.start ||= jetzt; this.t = Math.min(1, (jetzt - this.start) / 1500); weiter ||= this.t < 1; }
    const weich = x => { x = klemm(x); return x * x * (3 - 2 * x); };
    if (this.t >= 1 && this.fertig >= H) g.drawImage(this.zwei, 0, 0);
    else { g.fillStyle = this.papier; g.fillRect(0, 0, W, H); const V = this.t >= 1 ? H : Math.min(H, Math.ceil((this.hoch + 12) * d)), e = Math.min(this.fertig, Math.round(V * weich(this.t / .55))), z = Math.min(this.fertig, Math.round(V * weich((this.t - .42) / .58))); if (e) g.drawImage(this.eins, 0, 0, W, e, 0, 0, W, e); if (z) g.drawImage(this.zwei, 0, 0, W, z, 0, 0, W, z); }
    if (this.t > .25 || this.still) { this.gedeckt?.(); this.gedeckt = null; }
    const b = W / this.spalten; this.stoss.forEach((v, c) => { if (this.t >= 1 && this.fertig >= H) { g.globalAlpha = v * .55; g.drawImage(this.eins, Math.round(c * b), 0, Math.ceil(b), H, Math.round(c * b), 0, Math.ceil(b), H); g.globalAlpha = 1; } v *= .93; v < .04 ? this.stoss.delete(c) : this.stoss.set(c, v); weiter = true; });
    if (weiter) this.anstossen(); else this.still = false;
  }
  /* Beim Klang tritt in dieser Spalte die zweite Farbe kurz zurück */
  spalteAn(c) { this.stoss.set(c, 1); this.anstossen(); }
  tipp(e) {
    if (!this.zug) return; const b = this.cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; Klang.ton(1 - y / this.hoch, x / this.w);
    const c = Math.floor((x - this.x0) / this.s), r = Math.floor((y - this.y0) / this.s);
    if (this.zug === "Wiederholen") { this.kern = [x, y]; this.rechne(); this.still = true; this.anstossen(); }
    else if (this.zug === "Abweichen" && r >= 0) { this.andere = [r, c]; this.rechne(); this.still = true; this.anstossen(); } else this.spalteAn(Math.min(this.spalten - 1, Math.floor(x / this.w * this.spalten)));
  }
};
}
