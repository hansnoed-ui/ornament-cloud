/* Das Zeichen und seine Fortsetzungen.
   Ein Zeichen ist eine Liste von Strichen, jeder Strich eine Liste von Punkten [x, y] in Zelleneinheiten (0 bis 1, darf überstehen).
   Aus demselben Zeichen entstehen alle Ornamente der Seite; die sieben Züge ändern nur, was mit ihm geschieht. */

const ZUEGE = {
  "Wiederholen": { name: "Wiederholen", tut: "Dasselbe Zeichen, viele Male. Zwischen den Nachbarn entstehen neue Formen." },
  "Abweichen": { name: "Abweichen", tut: "Eine Stelle ändert sich, die Reihe hält. Tippe, wohin die Abweichung soll." },
  "Lösen": { name: "Lösen", tut: "Nur noch ein Ausschnitt. Was war das vorher?" },
  "Übersetzen": { name: "Übersetzen", tut: "Aus der Linie werden Töne. Oben ist hoch, unten ist tief." },
  "Verkörpern": { name: "Verkörpern", tut: "Die Linie wird breit, wie mit der ganzen Hand gezogen." },
  "Weitergeben": { name: "Weitergeben", tut: "Jedes Feld zeichnet das vorherige ab. Unterwegs ändert sich etwas." },
  "Rahmen und wiederkehren": { name: "Rahmen", tut: "Ein Rand, eine offene Mitte und ein Ausgang." }
};

/* Zeichen zum Anfangen, falls man nicht zeichnen mag oder kann */
const VORLAGEN = [
  [[[.12, .86], [.16, .5], [.36, .22], [.64, .2], [.8, .4], [.7, .6], [.5, .58], [.46, .42]], [[.3, .9], [.52, .8], [.86, .84]]],
  [[[.08, .5], [.28, .18], [.5, .5], [.72, .82], [.92, .5]], [[.5, .12], [.5, .3]]],
  [[[.5, .92], [.2, .6], [.24, .26], [.5, .08], [.76, .26], [.8, .6], [.5, .92]], [[.5, .92], [.5, .36]]],
  [[[.1, .1], [.1, .62], [.36, .88], [.88, .88]], [[.4, .12], [.62, .36], [.88, .4]]],
  [[[.2, .5], [.3, .24], [.56, .2], [.76, .4], [.7, .7], [.42, .78], [.2, .5]], [[.76, .4], [1.06, .22]]]
];

/* Farbpaare je Abteilung: Grund, zweiter Grund, Linie, Akzent */
const FARBEN = {
  ankommen: ["#cbb9f2", "#bda8ec", "#1a2442", "#c8452f"], ornament: ["#343ab8", "#2b2f9f", "#dccffa", "#eebf45"],
  bedeutung: ["#f3eefd", "#e4dbf7", "#343ab8", "#9b2742"], sprache: ["#93c4de", "#83b7d4", "#16213d", "#9b2742"],
  farbe: ["#cb5038", "#bb432d", "#f8ecf4", "#f0cb62"], material: ["#5b4639", "#4e3b30", "#f0bccb", "#93c4de"],
  bewegung: ["#e4bb48", "#d8ad36", "#1a2442", "#b93b26"], koerper: ["#f0b9c8", "#e8a8ba", "#8f2039", "#343ab8"],
  klang: ["#18233f", "#223054", "#93c4de", "#e8c25a"], geruch: ["#1f6656", "#195748", "#b9e2d0", "#f0b9c8"],
  traum: ["#2b2463", "#362e78", "#cbb9f2", "#f0a9bd"], anteile: ["#962640", "#842038", "#f4c3d0", "#93c4de"],
  zuzweit: ["#a9d8c5", "#97cbb6", "#17503f", "#c23f29"], gruppe: ["#f0cf78", "#e8c361", "#343ab8", "#9b2742"],
  ort: ["#3d7a5b", "#336a4e", "#e2f2cd", "#eebf45"], schauen: ["#16213d", "#1f2d50", "#f3eefd", "#dd6a50"],
  medien: ["#c1dfee", "#afd3e6", "#3036a8", "#bd3d28"], schwere: ["#4b5068", "#41465d", "#dcd8ec", "#f0b9c8"],
  kindheit: ["#ee9379", "#e58369", "#1a2442", "#fbf0fa"], lagen: ["#b2a0e4", "#a490da", "#241d58", "#f8f3ff"],
  team: ["#dad5e8", "#ccc6de", "#54402f", "#343ab8"]
};

function zahl(text) { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function wuerfel(saat) { return () => { saat = (saat + 0x6D2B79F5) | 0; let t = Math.imul(saat ^ saat >>> 15, 1 | saat); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- Zeichen speichern (nur auf diesem Gerät) ---------- */
/* Eigener Vorsatz, weil auf ornament.cloud auch andere Anwendungen speichern. Ältere Einträge ohne Vorsatz gelten nur in der privaten Fassung weiter. */
const Speicher = {
  lies: k => localStorage.getItem("i365." + k) ?? (/(^|\.)ornament\.cloud$/.test(location.hostname) ? null : localStorage.getItem(k)),
  setze: (k, v) => localStorage.setItem("i365." + k, v), weg: k => { localStorage.removeItem("i365." + k); if (!/(^|\.)ornament\.cloud$/.test(location.hostname)) localStorage.removeItem(k); }
};
const Zeichen = {
  striche: VORLAGEN[0], eigen: false, vorlage: 0, fassung: 0, hoerer: new Set(),
  laden() {
    try {
      const z = JSON.parse(Speicher.lies("zeichen"));
      if (Array.isArray(z) && z.length && z.every(s => Array.isArray(s) && s.every(p => p.every(Number.isFinite)))) { this.striche = z; this.eigen = true; }
    } catch (e) { /* ohne Speicher geht es mit der Vorlage weiter */ }
  },
  /* Fürs Muster zählt die Gestalt, nicht der Ort im Sand: in die Mitte gerückt und auf Feldgrösse gebracht */
  get form() {
    if (!this.eigen || !this.striche.length) return this.striche; if (this.gemerkt?.[0] === this.striche) return this.gemerkt[1];
    const p = this.striche.flat(), x = p.map(q => q[0]), y = p.map(q => q[1]), x0 = Math.min(...x), y0 = Math.min(...y), b = Math.max(...x) - x0, h = Math.max(...y) - y0, k = Math.min(4, .84 / Math.max(b, h, .01));
    const f = this.striche.map(s => s.map(([u, v]) => [.5 + (u - x0 - b / 2) * k, .5 + (v - y0 - h / 2) * k])); this.gemerkt = [this.striche, f]; return f;
  },
  setzen(striche, eigen = true) {
    this.striche = striche; this.eigen = eigen; this.fassung++;
    try { eigen ? Speicher.setze("zeichen", JSON.stringify(striche)) : Speicher.weg("zeichen"); } catch (e) { /* bleibt bis zum Neuladen */ }
    this.hoerer.forEach(f => f());
  },
  naechsteVorlage() { this.vorlage = (this.vorlage + 1) % VORLAGEN.length; this.setzen(VORLAGEN[this.vorlage], false); }
};

/* Glatte Linie durch die Punkte. Eine Abschrift k > 0 verschiebt sie leicht, wie beim Abzeichnen. */
function abschrift(striche, k) { return striche.map((s, j) => s.map(([x, y], i) => [x + Math.sin(i * 1.7 + j * 2.1 + k) * .022 * k, y + Math.cos(i * 2.3 + j + k * 1.4) * .022 * k])); }
function pfadAus(striche, k = 0) {
  const p = new Path2D();
  (k ? abschrift(striche, k) : striche).forEach(q => {
    p.moveTo(...q[0]);
    if (q.length === 1) p.lineTo(q[0][0] + .001, q[0][1]);
    for (let i = 1; i < q.length - 1; i++) p.quadraticCurveTo(...q[i], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2);
    if (q.length > 1) p.lineTo(...q[q.length - 1]);
  });
  return p;
}
/* gleichmässige Punkte auf der Linie, für die Übersetzung in Punkte und Töne */
function abtasten(striche, anzahl) {
  const st = []; let laenge = 0;
  for (const s of striche) for (let i = 1; i < s.length; i++) { const l = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); st.push([s[i - 1], s[i], laenge, l]); laenge += l; }
  if (!st.length) return striche.map(s => s[0]);
  return Array.from({ length: anzahl }, (_, k) => {
    const t = laenge * (k + .5) / anzahl, [a, b, von, l] = st.find(x => x[2] + x[3] >= t) || st[st.length - 1], u = l ? (t - von) / l : 0;
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  });
}
let vorrat = { fassung: -1 };
function formen() {
  if (vorrat.fassung !== Zeichen.fassung) {
    const s = Zeichen.form;
    vorrat = { fassung: Zeichen.fassung, pfad: pfadAus(s), kopien: Array.from({ length: 7 }, (_, i) => pfadAus(s, i)), punkte: abtasten(s, 11) };
  }
  return vorrat;
}

/* ---------- Feines Ornament ---------- */
/* Das Zeichen steht als schlanke, an- und abschwellende Linie da. Haarlinien führen es weiter: Jede ist dasselbe Zeichen, ein kleines Stück verwandelt.
   Fünf Bewegungen gibt es (schwung); welche eine Übung bekommt, steht in ihrem Plan. */
function gleich(s, a) {
  const r = [s[0]]; let rest = a;
  for (let i = 1; i < s.length; i++) { let [x, y] = s[i - 1]; const [X, Y] = s[i]; let l = Math.hypot(X - x, Y - y); while (l >= rest) { x += (X - x) * rest / l; y += (Y - y) * rest / l; r.push([x, y]); l -= rest; rest = a; } rest -= l; }
  if (r.length < 2) r.push(s.length > 1 ? s[s.length - 1] : [s[0][0] + .02, s[0][1]]); else if (rest < a * .7) r.push(s[s.length - 1]); return r;
}
function weichen(r, k) { for (; k && r.length > 2; k--) r = [r[0], ...r.slice(1).flatMap((p, i) => { const a = r[i]; return [[a[0] * .75 + p[0] * .25, a[1] * .75 + p[1] * .25], [a[0] * .25 + p[0] * .75, a[1] * .25 + p[1] * .75]]; }), r[r.length - 1]]; return r; }
const geglaettet = striche => striche.map(s => gleich(weichen(gleich(Zeichen.eigen ? s : weichen(s, 3), .085), 4), .018));
/* Umriss einer Linie, die wie mit der Feder gezogen quer breit und längs fein ist und spitz ausläuft */
function federzug(linien, breite) {
  const f = new Path2D();
  for (const r of linien) {
    const n = r.length, roh = r.map((_, i) => { const a = r[Math.max(0, i - 1)], b = r[Math.min(n - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l, Math.abs(x * .57 + y * .82) / l]; });
    const w = roh.map((q, i) => { let m = 0, g = 0; for (let k = Math.max(0, i - 5); k <= Math.min(n - 1, i + 5); k++) { m += roh[k][2]; g++; } const e = Math.min(1, Math.min(i, n - 1 - i) / Math.min(14, n / 2)); return breite * (.16 + .84 * (m / g) ** 1.6) * (.1 + .9 * e * (2 - e)); });
    r.forEach(([x, y], i) => f[i ? "lineTo" : "moveTo"](x + roh[i][0] * w[i], y + roh[i][1] * w[i]));
    for (let i = n - 1; i >= 0; i--) f.lineTo(r[i][0] - roh[i][0] * w[i], r[i][1] - roh[i][1] * w[i]);
    f.closePath();
  }
  return f;
}
/* Wohin ein Punkt der u-ten Haarlinie wandert (u von 0 bis 1), m = wie weit die Bewegung geht */
function wandern([x, y], u, p, m) {
  const a = x - .5, b = y - .5, dreh = (w, k, mx = 0, my = 0) => { const c = Math.cos(w) * k, s = Math.sin(w) * k; return [.5 + mx + (a - mx) * c - (b - my) * s, .5 + my + (a - mx) * s + (b - my) * c]; }, q = p.eigenart;
  if (p.schwung === 0) return dreh(u * (1.1 + q) * m, 1 - .74 * u * m);
  if (p.schwung === 1) { const v = Math.abs(u - .5) * m, ziel = u > .5 ? 2 - 2 * x : -2 * x; /* nach beiden Seiten bis zur Mitte des Nachbarn, so entsteht ein durchgehendes Band */ return [x + ziel * v, y + Math.sin(v * Math.PI) * (q - .5) * .5 * (1 - Math.abs(b))]; }
  if (p.schwung === 2) return dreh(u * .3 * m, 1 - .93 * u * m, (q - .5) * .56, .3 - q * .3);
  if (p.schwung === 3) { const w = u * m; const r = dreh(w * (.5 + q * .5), 1 - .3 * w); return [r[0] + w * .52, r[1] - Math.sin(w * 2.6) * .3]; }
  const w = u * Math.PI * 2 * m, c = Math.cos(w), s = Math.sin(w), A = a * .56 + .16 + q * .12, B = b * .56; return [.5 + A * c - B * s, .5 + A * s + B * c]; /* Rosette um die Mitte */
}
const HAARE = [17, 29, 15, 15, 14];
function feines(p, kopie, klein) {
  const v = p.feinvorrat.fassung === Zeichen.fassung ? p.feinvorrat : (Object.keys(p.feinvorrat).forEach(k => delete p.feinvorrat[k]), Object.assign(p.feinvorrat, { fassung: Zeichen.fassung })), weiter = p.zuege.includes("Weitergeben"), k = kopie + "|" + (klein ? "k" : "") + p.zuege.join();
  if (v[k]) return v[k];
  const linien = geglaettet(kopie ? abschrift(Zeichen.form, kopie) : Zeichen.form), haare = new Path2D(), n = klein ? (p.schwung === 1 ? 9 : 5) : HAARE[p.schwung], m = weiter ? .12 + .88 * kopie / 6 : 1;
  for (let i = 1; i <= n; i++) for (const r of linien) r.forEach((q, j) => { if (klein && j % 3 && j < r.length - 1) return; const [x, y] = wandern(q, i / (p.schwung === 4 ? n + 1 : n), p, m); haare[j ? "lineTo" : "moveTo"](x, y); });
  /* Borsten: Haarlinien dicht neben dem Zug, wie von einem trockenen Pinsel */
  const borsten = new Path2D(); if (p.zuege.includes("Verkörpern") && !klein) for (let i = -5; i <= 5; i++) for (const r of linien) r.forEach(([x, y], j) => { const t = i * .017 * (1 + .5 * Math.sin(j * .1 + i)); borsten[j ? "lineTo" : "moveTo"](x + t, y + t * .8); });
  return v[k] = { feder: federzug(linien, (klein ? .024 : .0155) * (p.zuege.includes("Lösen") ? .62 : 1)), haare, borsten };
}

/* ---------- Muster ---------- */
/* Aus Schlüssel, Zügen und Richtung wird ein Bauplan. Gleicher Schlüssel, gleiches Muster. */
function plan(schluessel, zuege, richtung, farben) {
  const w = wuerfel(zahl(schluessel)), hat = z => zuege.includes(z);
  let n = 2 + Math.floor(w() * 2);
  if (hat("Wiederholen") || hat("Weitergeben")) n = 3 + Math.floor(w() * 2);
  if (hat("Lösen")) n = 1 + Math.floor(w() * 2);
  if (hat("Rahmen und wiederkehren")) n = 3 + Math.floor(w() * 2);
  const z = wuerfel(zahl(schluessel + " fein"));
  return { schwung: Math.floor(z() * 5), eigenart: z(), feinvorrat: {}, n, zuege, richtung, farben, art: Math.floor(w() * 5), dreh: Math.floor(w() * 4), andere: [Math.floor(w() * n), Math.floor(w() * n)], voll: w() < .4, blick: [w() - .5, w() - .5] };
}
/* Zustand einer Zelle als Zahlen, damit zwischen zwei Zügen überblendet werden kann */
function zelle(p, r, c, zeilen, spalten) {
  const hat = z => p.zuege.includes(z), v = Math.PI / 2;
  const o = { vx: 0, vy: 0, dreh: p.dreh * v, sx: 1, sy: 1, gr: 1, da: 1, x: 0, kopie: 0, stil: 0, akzent: 0 };
  if (p.schwung === 1) { o.dreh = 0; o.sx = c % 2 ? -1 : 1; o.sy = r % 2 ? -1 : 1; }
  else if (p.art === 1) o.dreh += (r + c) % 4 * v;
  else if (p.art === 2) { o.sx = c % 2 ? -1 : 1; o.sy = r % 2 ? -1 : 1; }
  else if (p.art === 3) o.dreh += (r % 2) * 2 * v;
  else if (p.art === 4) { o.dreh += ((r % 2) * 2 + (r % 2 ? 1 - c % 2 : c % 2)) * v; }
  if (hat("Lösen")) { o.gr = 1.95; if (p.blick) { o.vx = p.blick[0] * .5; o.vy = p.blick[1] * .3; } }
  if (hat("Weitergeben")) { const k = (r * spalten + c) % 13; o.kopie = k > 6 ? 12 - k : k; o.dreh += o.kopie * .1; }
  if (hat("Verkörpern")) o.stil = 2;
  if (hat("Übersetzen")) o.stil = 1;
  if (hat("Rahmen und wiederkehren")) {
    const rand = r === 0 || c === 0 || r === zeilen - 1 || c === spalten - 1;
    if (!rand) o.da = 0;
    if (r === zeilen - 1 && c === Math.floor(spalten / 2) && p.richtung !== "halten") o.da = 0;
    if (rand) o.gr *= .86;
  }
  if (hat("Abweichen") && r === p.andere[0] && c === p.andere[1]) { o.dreh += v / 2; o.gr *= .8; o.akzent = 1; o.da = 1; }
  return o;
}
function maleZelle(g, x, y, s, o, p, puls = 0) {
  if (o.da < .02) return;
  const [, , linie, akzent] = p.farben;
  g.save();
  g.translate(x + s / 2, y + s / 2); g.rotate(o.dreh); const k = s * o.gr * (1 + puls * .16); g.scale(k * o.sx, k * o.sy); g.translate(-.5 + (o.vx || 0), -.5 + (o.vy || 0));
  g.globalAlpha = o.da; g.lineCap = g.lineJoin = "round";
  g.strokeStyle = g.fillStyle = o.akzent || puls > .5 ? akzent : linie;
  const klein = s * o.gr < 60, f = feines(p, Math.round(o.kopie), klein), px = 1 / k;
  /* Haarlinien bleiben auf jeder Grösse gleich fein */
  g.lineWidth = (klein ? .55 : .7) * px; g.globalAlpha = o.da * .8;
  if (o.stil === 1) { g.lineWidth = (klein ? 1 : 1.5) * px; g.setLineDash([0, (klein ? 3.4 : 4.6) * px]); }
  g.stroke(f.haare); g.setLineDash([]); g.globalAlpha = o.da;
  if (o.stil === 2) { g.lineWidth = .8 * px; g.stroke(f.borsten); }
  g.fill(f.feder);
  g.restore();
}
function maleGrund(g, w, h, p) {
  g.fillStyle = p.farben[0]; g.fillRect(0, 0, w, h);
}
/* Kleines quadratisches Ornament für Liste und Teppich */
function kachel(cv, p) {
  const b = cv.clientWidth || 72, d = Math.min(devicePixelRatio || 1, 2), g = cv.getContext("2d");
  cv.width = cv.height = Math.round(b * d); g.scale(d, d);
  const s = b / p.n; maleGrund(g, b, b, p);
  for (let r = 0; r < p.n; r++) for (let c = 0; c < p.n; c++) {
    if (p.zuege.includes("Lösen")) { g.save(); g.beginPath(); g.rect(c * s, r * s, s, s); g.clip(); }
    maleZelle(g, c * s, r * s, s, zelle(p, r, c, p.n, p.n), p);
    if (p.zuege.includes("Lösen")) g.restore();
  }
  if (p.zuege.includes("Rahmen und wiederkehren") && p.voll) { const m = b * .5; maleZelle(g, (b - m) / 2, (b - m) / 2, m, { dreh: 0, sx: 1, sy: 1, gr: .62, da: 1, kopie: 0, stil: 0, akzent: 1 }, p); }
}

/* ---------- Stoff: grosse Fläche, die auf Berührung antwortet ---------- */
const RUHIG = matchMedia("(prefers-reduced-motion: reduce)");
class Stoff {
  constructor(cv, p, { zelle: groesse = 96 } = {}) {
    Object.assign(this, { cv, p, groesse, extra: new Map(), puls: new Map(), alt: null, t: 1 });
    this.g = cv.getContext("2d");
    this.ro = new ResizeObserver(() => this.messen()); this.ro.observe(cv);
    this.beiZeichen = () => this.anstossen(); Zeichen.hoerer.add(this.beiZeichen);
    cv.addEventListener("click", e => this.tipp(e));
    this.messen();
  }
  weg() { this.ro.disconnect(); Zeichen.hoerer.delete(this.beiZeichen); cancelAnimationFrame(this.bild); this.fort = true; }
  messen() {
    const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return;
    const d = Math.min(devicePixelRatio || 1, 2); this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); this.d = d;
    const rahmen = this.p.zuege.includes("Rahmen und wiederkehren");
    this.zeilen = Math.max(rahmen ? 3 : 1, Math.round(h / this.groesse / (rahmen ? .72 : 1))); this.s = h / this.zeilen;
    this.spalten = rahmen ? Math.max(3, Math.floor(w / this.s)) : Math.ceil(w / this.s);
    this.w = w; this.h = h; this.rand = (w - this.spalten * this.s) / 2;
    /* Die abweichende Stelle liegt immer im sichtbaren Teil, bis jemand selbst eine wählt */
    if (!this.p.gewaehlt) { const [r, c] = this.p.andere, m = this.spalten > 2 ? 1 : 0; this.p.andere = [Math.min(r, this.zeilen - 1), Math.max(m, Math.min(c, this.spalten - 1 - m))]; }
    this.anstossen();
  }
  /* allein: ein einziges grosses Zeichen in der Mitte. Von dort breitet sich das Muster langsam aus. */
  setzeZug(zuege, allein = false) {
    this.alt = this.p; this.p = { ...this.p, zuege, allein }; this.t = RUHIG.matches ? 1 : 0; this.start = performance.now(); this.extra.clear();
    const alt = [this.spalten, this.zeilen]; this.messen(); this.ort = [Math.floor((this.zeilen - 1) / 2), Math.floor((this.spalten - 1) / 2)];
    if (allein || (alt[0] !== this.spalten && !this.alt.allein)) this.t = 1;
    this.dauer = this.alt.allein ? 2600 : 1100; this.anstossen();
  }
  anstossen() { if (!this.fort && !this.bild) this.bild = requestAnimationFrame(t => { this.bild = 0; this.male(t); }); }
  male(jetzt) {
    const { g, p, s } = this; if (!s) return;
    let weiter = false;
    if (this.t < 1) { this.t = Math.min(1, (jetzt - this.start) / (this.dauer || 1100)); weiter = true; }
    g.setTransform(this.d, 0, 0, this.d, 0, 0); g.fillStyle = p.farben[0]; g.fillRect(0, 0, this.w, this.h);
    if (p.allein) {
      const k = this.h * .8, o = this.einzeln(), pu = this.puls.size ? Math.max(...this.puls.values()) : 0;
      this.puls.forEach((v, id) => v * .93 < .02 ? this.puls.delete(id) : this.puls.set(id, v * .93));
      maleZelle(g, (this.w - k) / 2, (this.h - k) / 2, k, o, p, pu * .3); if (this.puls.size) this.anstossen(); return;
    }
    const ausEinem = this.t < 1 && this.alt?.allein;
    g.translate(this.rand, 0); if (!ausEinem) maleGrund(g, this.spalten * s, this.h, p);
    const weich = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x), fern = Math.hypot(this.spalten, this.zeilen);
    for (let r = 0; r < this.zeilen; r++) for (let c = 0; c < this.spalten; c++) {
      let o = zelle(p, r, c, this.zeilen, this.spalten);
      if (this.t < 1 && this.alt) {
        if (ausEinem) {
          /* Zuerst wird das grosse Zeichen klein und findet sein Feld, dann kommt ein Nachbar nach dem anderen dazu */
          const mitte = r === this.ort[0] && c === this.ort[1], ab = Math.max(Math.abs(r - this.ort[0]), Math.abs(c - this.ort[1])), weit = Math.max(this.spalten, this.zeilen) / 2;
          const u = mitte ? weich(this.t / .32) : weich((this.t - .3 - .5 * ab / weit) / .2), k = this.h * .8;
          if (mitte) { const gross = k + (s - k) * u, x0 = (this.w - k) / 2 - this.rand, y0 = (this.h - k) / 2; if (o.da < .5 && u >= 1) continue; maleZelle(g, x0 + (c * s - x0) * u, y0 + (r * s - y0) * u, gross, { ...o, da: o.da < .5 ? 1 - u : 1, dreh: o.dreh * u, sx: 1 + (o.sx - 1) * u, sy: 1 + (o.sy - 1) * u, gr: 1 + (o.gr - 1) * u }, p); continue; }
          o.da *= u;
        } else {
        const v = zelle(this.alt, r, c, this.zeilen, this.spalten), u = weich(this.t * 1.7 - .7 * Math.hypot(r - this.ort[0], c - this.ort[1]) / fern), m = {};
        for (const k in o) m[k] = k === "stil" || k === "akzent" ? (u < .5 ? v[k] : o[k]) : v[k] + (o[k] - v[k]) * u; o = m; }
      }
      const id = r + "," + c, e = this.extra.get(id);
      if (e) { e.ist += (e.soll - e.ist) * (RUHIG.matches ? 1 : .16); if (Math.abs(e.soll - e.ist) > .004) weiter = true; else e.ist = e.soll; o.dreh += e.ist * Math.PI / 2; }
      let pu = this.puls.get(id) || 0; if (pu) { pu *= .93; pu < .02 ? this.puls.delete(id) : this.puls.set(id, pu); weiter = true; }
      if (this.anteil != null && c * this.zeilen + r >= Math.max(1, Math.round(this.anteil * this.zeilen * this.spalten))) continue;
      maleZelle(g, c * s, r * s, s, o, p, pu);
    }
    if (weiter) this.anstossen();
  }
  einzeln() { return { vx: 0, vy: 0, dreh: 0, sx: 1, sy: 1, gr: 1, da: 1, kopie: 0, stil: 0, akzent: 0 }; }
  tipp(e) { if (this.p.allein || !this.s) return; const b = this.cv.getBoundingClientRect(); this.tippe(Math.floor((e.clientY - b.top) / this.s), Math.floor((e.clientX - b.left - this.rand) / this.s)); }
  tippe(r, c) {
    if (this.p.zuege.includes("Abweichen")) { this.p.andere = [r, c]; this.p.gewaehlt = true; }
    else { const id = r + "," + c, e = this.extra.get(id) || { ist: 0, soll: 0 }; e.soll++; this.extra.set(id, e); }
    this.puls.set(r + "," + c, 1); Klang.ton(1 - (r + .5) / this.zeilen, c / this.spalten); this.anstossen();
  }
  spalteAn(i) { for (let r = 0; r < this.zeilen; r++) this.puls.set(r + "," + i, .9); this.anstossen(); }
}
