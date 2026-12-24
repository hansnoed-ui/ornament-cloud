'use strict';
// Ablauf in Takten der Musik: 165 Schläge pro Minute, vier Schläge je Takt, der erste Takt beginnt bei 0.
// Die Musik wechselt bei Takt 8, 24, 32, 64 und 80; dort wechseln auch die Kapitel.
const FPS = 30, TAKT = 240 / 165, ENDE = 84, BILDER = Math.round(ENDE * TAKT * FPS);
const PZ = window.PROZESSE, cv = document.getElementById('c'), o = cv.getContext('2d');
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const LK = makeLK(1080, 1920, .5, .3, { papier: hx('#121b30'), tinte: hx('#eeeae2'), licht: hx('#9fb8ff'), gold: [1, .8, .5], kg: .85, hof: .95 });
const HELL = '#eeeae2', LEISE = '#a7abb5', AKZENT = '#9fb8ff', LINIE = '#323d58';
const SANS = '"Instrument Sans"', SERIF = 'Newsreader', RAND = 84;

const bew = PZ.bewegungen.find(b => b.n === 'Tatsumi Hijikata'), zet = PZ.zettel.find(z => z.id === '7/2'), schw = PZ.schwellen[1];
const ZUG = [PZ.bewegungen.indexOf(bew), PZ.zettel.indexOf(zet), 1];
const nB = PZ.bewegungen.length, nZ = PZ.zettel.length + 1 + PZ.gaeste.length, nS = PZ.schwellen.length;
const zahl = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '’');
RAD.n = [nB, nZ, nS]; RAD.offen = nZ - 1;

// Karte: gleiche Lage wie prozesse.js
const LAGE = (() => { const g = {}; PZ.prozesse.forEach(p => { if (!p.bereich) (g[p.x + ',' + p.y] = g[p.x + ',' + p.y] || []).push(p); });
  return PZ.prozesse.map(p => { if (p.bereich) return { nr: p.nr, x0: 3.65, x1: 5.35, y0: 3.65, y1: 5.35 }; const r = g[p.x + ',' + p.y]; return { nr: p.nr, x: p.x, y: p.y, d: r.length > 1 ? r.indexOf(p) - (r.length - 1) / 2 : 0 }; }); })();

const KURZ = ['Ein Körper zeichnet zwanzig Mal auf demselben Blatt.', 'Ein Körperereignis läuft in zwei Bahnen durch sieben Schwellen.',
  'Steht ein Messgerät am Eingang, zerfällt das gemeinsame Muster in zwei Haufen.', 'Ein Feed, der langsamer wird, je mehr man liest.',
  'Zwei Performer:innen führen dieselbe Bewegung in Gegenrichtung aus.', 'Zwölf Körperberichte, erst nacheinander, dann alle zugleich.',
  'Nachgedruckt wird nur, was mit einer Antwort zurückkommt.'];

// Texte: von, bis (Takte), marke, titel, text, liste [[Takt, Text, Zusatz]]
const TEXTE = [
  { a: 0, e: 4, marke: 'Erklärvideo', gross: 'Out Of', kursiv: 'Das Projekt und sein Arbeitsstand am 24. Dezember 2026' },
  { a: 4, e: 8, titel: 'Wie entsteht ein Prozess, den es noch nicht gibt?', kursiv: 'Aus einer Bewegung, einem Zettel und einer Schwelle.' },
  { a: 8, e: 12.5, marke: 'Ausgangspunkt', titel: 'Fünf Bestände treffen sich.', liste: [[8.3, 'Prüfraster Nebeneinander, Nacheinander'], [8.8, 'Verteilapparat des Körpers'], [9.3, 'Kunsttheorie'], [9.8, 'ornament.world'], [10.3, 'ORNA']] },
  { a: 12.5, e: 17, marke: 'Das Werkzeug', titel: 'Daraus wird ein Dreifachrad.', liste: [[13, nB + ' Bewegungen', 'von ornament.world'], [14, PZ.zettel.length + ' Zettel', 'der Kunsttheorie'], [15, nS + ' Schwellen', 'des Verteilapparats']] },
  { a: 17, e: 20.5, marke: 'Ziehen', titel: 'Der Zufall zieht aus', zaehler: nB * nZ * nS, kursiv: 'möglichen Zügen.' },
  { a: 20.5, e: 24.5, marke: 'Ein Zug als Beispiel', zug: [['Bewegung', bew.v, bew.n], ['Zettel ' + zet.id, zet.t, 'Kunsttheorie'], ['Schwelle', schw.n, schw.f]] },
  { a: 24.5, e: 28, marke: 'Vom Zug zum Prozess', titel: 'Übersetzen, ausführen, prüfen.', text: 'Der Zug wird zur Partitur. Nach dem Ausführen prüfen beide Raster den Befund.' },
  { a: 28, e: 32, marke: 'Die Regel', titel: 'Neu ist ein Prozess erst, wenn er ausgeführt und dokumentiert ist.', kursiv: 'Bis dahin ist jede Angabe eine Hypothese.' },
  ...PZ.prozesse.map((p, i) => ({ a: 32 + 3 * i, e: 35 + 3 * i, marke: 'Prozess ' + p.nr + ' von 7 · ' + p.ort.art, titel: p.titel + '.', text: KURZ[i] })),
  { a: 53, e: 58, marke: 'Karte', titel: 'Wo die sieben vermutlich liegen.', text: 'Nach rechts: an eine Stelle zurückkehren können. Nach oben: was sich nicht zurückholen lässt.' },
  { a: 58, e: 64, marke: 'Theorie', titel: 'So wächst die Theorie.', liste: [[58.3, 'Was das Modell nicht erklärt, wird ein neuer Zettel.'], [60, 'Neue Begriffe kommen als Gäste ins Rad.'], [62, 'Passt ein Prozess in keine Zelle, ändern sich die Raster.']] },
  { a: 64, e: 68, marke: 'Arbeitsstand · 17. Dezember', titel: 'Die Seite ist live.', kursiv: 'ornament.cloud/prozesse/', text: 'Nirgends verlinkt, nur mit der Adresse erreichbar.' },
  { a: 68, e: 72, marke: 'Arbeitsstand · 24. Dezember', titel: 'Version 0.2 ist live.', text: 'Jeder Zug bekommt sein eigenes Lichtbild. Die Seite gibt es auch auf Englisch.' },
  { a: 72, e: 77, marke: 'Noch offen', titel: 'Was als Nächstes ansteht.', liste: [[72.3, 'Die Texte der Prozesse freigeben'], [73.3, 'Idee: den offenen Platz bespielbar machen'], [74.3, 'Idee: einen Zug als Bild teilen']] },
  { a: 77, e: 80, titel: 'Alle sieben Prozesse sind bis heute Hypothesen.' },
  { a: 80, e: 84, gross: 'Out Of', kursiv: 'ornament.cloud/prozesse/', klein: 'Musik: Strikk, The Dancer Reprise (Liquid Radio Remix)' },
];

// Szenen: Nummer in szenen.js, von, bis, Zeit der Szene zt(Takt seit Anfang der Szene, Sekunde)
const S = TAKT;
const BILDFOLGE = [
  { n: 0, a: 0, e: 28, zt: (d, t) => t },
  { n: 9, a: 28, e: 32, hell: 2.4, zt: (d, t) => t, lage: () => [] },
  { n: 1, a: 32, e: 35, zt: d => 11 + d * S * 1.2 }, { n: 2, a: 35, e: 38, zt: d => 1.4 + d * S * 2.5 }, { n: 3, a: 38, e: 41, zt: d => 20 + d * S * 1.3 },
  { n: 4, a: 41, e: 44, hell: 2, zt: d => 30 + d * S * 1.6 }, { n: 5, a: 44, e: 47, hell: 2.2, zt: d => 2 + d * S * 3 }, { n: 6, a: 47, e: 50, zt: d => 24 + d * 2 / 1.5 }, { n: 7, a: 50, e: 53, zt: d => 40 + d * S * 1.8 },
  { n: 9, a: 53, e: 58, hell: 1.9, zt: (d, t) => t, lage: d => LAGE.filter((l, i) => d > .3 + i * .3), schrift: true },
  { n: 8, a: 58, e: 64, hell: 1.6, zt: d => d / 2 / .11 },
  { n: 0, a: 64, e: 72, hell: 1.3, zt: (d, t) => t, leise: d => d < 4 ? .3 : 1 },
  { n: 8, a: 72, e: 77, hell: 1.6, zt: d => 9.0909 + d / 2.5 / .11 },
  { n: 9, a: 77, e: 80, hell: 1.9, zt: (d, t) => t, lage: () => LAGE },
  { n: 0, a: 80, e: 84, zt: (d, t) => t },
];

// Rad: Züge zu festen Takten. Wird Bild für Bild mitgerechnet, damit jeder Abschnitt einzeln rechenbar bleibt.
function drehe(k, i, runden) { const T2 = Math.PI * 2; let d = ((radZiel(k, i) - RAD.ziel[k]) % T2 + T2) % T2; if (k === 1) d -= T2; RAD.ziel[k] += d + (k === 1 ? -1 : 1) * runden * (1 + k) * T2; RAD.wahl[k] = i; }
function setze(z, runden) { RAD.faden = 0; RAD.bild = 0; RAD.wahl = [-1, -1, -1]; RAD.motiv = { b: PZ.bewegungen[z[0]].b, k: 2 + z[1] % 6, s: z[2] }; z.forEach((i, k) => drehe(k, i, runden)); }
const bild = takt => Math.round(takt * TAKT * FPS);
function radBild(f) {
  if (f < bild(17)) { RAD.ang[0] += .0016; RAD.ang[1] -= .0022; RAD.ang[2] += .003; RAD.ziel = RAD.ang.slice(); return; }
  if (f === bild(17)) setze(ZUG, 1);
  if (f === bild(80)) setze([40, 26, 4], 1);
  // Takt 68 bis 72: die neun Grundformen, eine je halbem Takt
  if (f >= bild(68) && f < bild(80)) { const j = clamp(Math.floor((f / FPS / TAKT - 68) / 4 * 9), 0, 8); RAD.motiv = { b: j + 1, k: [5, 4, 5, 5, 5, 4, 3, 3, 3][j], s: j % 7 }; }
  radSchritt();
}

let PULS = [], BILDDE = null, BILDEN = null;
const ein = (d, l = 12) => easeS(clamp(d / l)), gewicht = (f, a, e, l = 7) => { const A = bild(a), E = bild(e); return (a === 0 ? ein(f, 30) : ein(f - A + l, 2 * l)) * (e === ENDE ? 1 : 1 - ein(f - E + l, 2 * l)); };

function zeilen(text, font, breite) { o.font = font; const L = []; let z = ''; for (const w of text.split(' ')) { const n = z ? z + ' ' + w : w; if (o.measureText(n).width > breite && z) { L.push(z); z = w; } else z = n; } L.push(z); return L; }
let y = 0;
function absatz(text, font, farbe, gr, zh, a, sperr = '0px') { o.letterSpacing = sperr; const L = zeilen(text, font, 1080 - 2 * RAND); o.fillStyle = farbe; o.globalAlpha = a; for (const z of L) { o.fillText(z, RAND, y + gr * .8); y += zh; } o.letterSpacing = '0px'; o.globalAlpha = 1; }
function text(f) {
  const tk = f / FPS / TAKT;
  for (const b of TEXTE) {
    if (tk < b.a || tk >= b.e) continue;
    const d = f - bild(b.a), aus = b.e === ENDE ? 1 : 1 - ein(f - bild(b.e) + 8, 8);
    const A = v => ein(d - v, 9) * aus, heb = v => 14 * (1 - ein(d - v, 12));
    y = 1095; if (b.gross) y = 1075;
    if (b.marke) { absatz(b.marke.toUpperCase(), `500 30px ${SANS}`, LEISE, 30, 58, A(0), '3.4px'); }
    if (b.gross) { y += heb(2); absatz(b.gross, `500 216px ${SANS}`, HELL, 216, 222, A(2), '-7px'); }
    if (b.titel) { y += heb(2); absatz(b.titel, `500 82px ${SANS}`, HELL, 82, 88, A(2), '-2.2px'); y += 22; }
    if (b.zaehler) { absatz(zahl(b.zaehler * easeS(clamp((d - 4) / 60))), `500 168px ${SANS}`, HELL, 168, 176, A(4), '-5px'); }
    if (b.kursiv) { absatz(b.kursiv, `italic 400 58px ${SERIF}`, AKZENT, 58, 68, A(7)); y += 16; }
    if (b.text) absatz(b.text, `400 46px ${SANS}`, HELL, 46, 62, A(8));
    if (b.klein) { y += 6; absatz(b.klein, `400 32px ${SANS}`, LEISE, 32, 44, A(12)); }
    if (b.liste) for (const [t0, s, zus] of b.liste) { const v = bild(t0) - bild(b.a), a = A(v); if (a <= 0) break;
      if (zus) { const g = `500 60px ${SANS}`; o.font = g; o.letterSpacing = '-1px'; const w = o.measureText(s).width, y0 = y; absatz(s, g, HELL, 60, 84, a, '-1px'); o.font = `400 42px ${SANS}`; o.fillStyle = LEISE; o.globalAlpha = a; o.fillText(zus, RAND + w + 22, y0 + 48); o.globalAlpha = 1; }
      else { const y0 = y; o.fillStyle = AKZENT; o.globalAlpha = a; o.fillRect(RAND, y0 + 21, 22, 3); o.globalAlpha = 1; const L = zeilen(s, `400 45px ${SANS}`, 1080 - 2 * RAND - 48); o.fillStyle = HELL; o.globalAlpha = a; for (const z of L) { o.fillText(z, RAND + 48, y + 37); y += 57; } o.globalAlpha = 1; y += 8; } }
    if (b.zug) b.zug.forEach(([art, t, u], i) => { const v = 4 + i * 18, a = A(v); o.globalAlpha = a; o.fillStyle = LINIE; o.fillRect(RAND, y, 1080 - 2 * RAND, 2); y += 20;
      absatz(art.toUpperCase(), `500 26px ${SANS}`, LEISE, 26, 40, a, '3px'); absatz(t, `500 54px ${SANS}`, HELL, 54, 62, a, '-1px'); absatz(u, `400 36px ${SANS}`, AKZENT, 36, 56, a); });
  }
}

// Projektion wie im Lichtkern, für Beschriftungen
function punkt(k, X, Y, Z) { let fx = k.tx - k.px, fy = k.ty - k.py, fz = k.tz - k.pz; const l = Math.hypot(fx, fy, fz); fx /= l; fy /= l; fz /= l; let rx = -fz, rz = fx; const q = Math.hypot(rx, rz); rx /= q; rz /= q;
  const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy, dx = X - k.px, dy = Y - k.py, dz = Z - k.pz, z = dx * fx + dy * fy + dz * fz, s = k.f * LK.u / z; return [540 + (dx * rx + dz * rz) * s, 1920 * .3 - (dx * ux + dy * uy + dz * uz) * s]; }
function kartenschrift(k, a, lage) { const C = 150, X = v => (v - 3) * C, Z = v => -(v - 3) * C; o.textAlign = 'center'; o.globalAlpha = a;
  o.font = `500 30px ${SANS}`; o.fillStyle = LEISE; let p = punkt(k, X(4.3), 0, Z(.5)); o.fillText('Nebeneinander →', p[0], p[1] + 46);
  p = punkt(k, X(.5), 0, Z(5.5)); o.textAlign = 'left'; o.fillText('↑ Nacheinander', p[0] - 10, p[1] - 28); o.textAlign = 'center';
  o.font = `500 34px ${SANS}`; o.fillStyle = HELL;
  for (const l of lage) { const q = l.x0 ? punkt(k, X(l.x1), 0, Z(l.y1)) : punkt(k, X(l.x) + l.d * 26, 0, Z(l.y) + l.d * 14); o.fillText(String(l.nr), q[0] + (l.x0 ? 26 : l.d ? l.d * 70 : 0), q[1] + (l.x0 ? 6 : l.d ? 12 : 54)); }
  o.textAlign = 'left'; o.globalAlpha = 1; }

// Fünf Fäden laufen aus fünf Richtungen in die Mitte, je einer pro Bestand; danach leuchten die drei Ringe nacheinander auf
function zusatz(tk, t) {
  if (tk > 8 && tk < 13.2) for (let i = 0; i < 5; i++) { const e = easeS(clamp((tk - 8.3 - i * .5) / 1.6)); if (e <= 0) continue; const g = -Math.PI / 2 + (i - 2) * 1.02, aus = 1 - sstep(12.4, 13.2, tk);
    for (let j = 0; j < 260; j++) { const u = j / 260; if (u > e) break; const r = 900 * (1 - u), w = g + Math.sin(u * 3 + i) * .5 * (1 - u); LK.pt(Math.cos(w) * r, 420 * Math.sin(u * Math.PI) * (1 - u * .4), Math.sin(w) * r, u > e - .04 ? ROT : i % 2 ? GOLD : WEISS, aus * (.5 + (u > e - .04 ? 2 : 0))); }
    if (e < 1) { const r = 900 * (1 - e), w = g + Math.sin(e * 3 + i) * .5 * (1 - e); LK.glow(Math.cos(w) * r, 420 * Math.sin(e * Math.PI) * (1 - e * .4), Math.sin(w) * r, ROT, 16 * aus, 7); } }
  for (let k = 0; k < 3; k++) { const a = sstep(13 + k, 13.3 + k, tk) * (1 - sstep(13.9 + k, 14.4 + k, tk)); if (a <= 0) continue;
    for (let i = 0; i < RAD.n[k]; i++) { const g = i / RAD.n[k] * TAU + RAD.ang[k], c = Math.cos(g), s = Math.sin(g), R = RING_R[k]; if (k < 2) LK.seg(c * R, 0, s * R, c * (R + RING_L[k]), 0, s * (R + RING_L[k]), ROT, a * 1.1); else LK.seg(c * R, 0, s * R, c * R, 92, s * R, ROT, a * 2.4); } }
}
// Die echte Seite am Handy, deutsch und englisch
function handys(f) { const d = f - bild(64), a = ein(d - 2, 14) * (1 - ein(f - bild(68) + 8, 12)); if (a <= 0 || !BILDDE) return;
  [[BILDDE, 118, 0], [BILDEN, 562, 8]].forEach(([b, x, v]) => { const e = ein(d - 2 - v, 18), w = 400, h = w * b.height / b.width, yy = 130 + 40 * (1 - e); o.globalAlpha = a * e; o.fillStyle = '#121b30'; o.fillRect(x, yy, w, h); o.drawImage(b, x, yy, w, h); o.strokeStyle = '#5a6788'; o.lineWidth = 2.5; o.strokeRect(x, yy, w, h); o.globalAlpha = 1; }); }

function zeichne(f) {
  const t = f / FPS, tk = t / TAKT, p = PULS[f] || 0; let kam9 = null;
  const an = BILDFOLGE.map(s => ({ s, w: gewicht(f, s.a, s.e) })).filter(x => x.w > .004);
  let dec = 0, sum = 0; an.forEach(({ s, w }) => { dec += w * SZENEN[s.n].dec; sum += w; }); LK.decay(sum ? dec / sum : .74);
  an.forEach(({ s, w }) => { const d = Math.max(0, tk - s.a), q = clamp((tk - s.a) / (s.e - s.a)), z = SZENEN[s.n], zt = s.zt(d, t); if (s.lage) KARTE.lage = s.lage(d);
    const k = z.kam(LK, s.n === 0 ? .35 : q, zt, {}); LK.useCam(k); z.mal(LK, s.n === 0 ? .35 : q, w * (s.hell || 1) * (s.leise ? s.leise(tk - s.a) : 1) * (.9 + .4 * p), zt, {});
    if (s.n === 0) zusatz(tk, t); if (s.schrift) kam9 = [k, w * ein(f - bild(s.a), 20), KARTE.lage]; });
  LK.finish(o);
  const g = o.createLinearGradient(0, 940, 0, 1080); g.addColorStop(0, 'rgba(18,27,48,0)'); g.addColorStop(1, 'rgba(18,27,48,.93)'); o.fillStyle = g; o.fillRect(0, 940, 1080, 980);
  if (kam9) kartenschrift(...kam9);
  handys(f); text(f);
  // Verlauf: feine Linie unten
  o.fillStyle = LINIE; o.fillRect(RAND, 1716, 1080 - 2 * RAND, 2); o.fillStyle = AKZENT; o.fillRect(RAND, 1715, (1080 - 2 * RAND) * f / BILDER, 4);
  const zu = clamp((f - (BILDER - 24)) / 23); if (zu > 0) { o.fillStyle = `rgba(18,27,48,${zu})`; o.fillRect(0, 0, 1080, 1920); }
}
const lade = s => new Promise((ok, nein) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nein; i.src = s; });
window.bereit = async (puls, de, en) => { PULS = puls; [BILDDE, BILDEN] = await Promise.all([lade(de), lade(en)]); await Promise.all([`500 80px ${SANS}`, `400 46px ${SANS}`, `italic 400 58px ${SERIF}`].map(x => document.fonts.load(x, 'Äß→↑’'))); return BILDER; };
// Von Bild a an: Rad bis dorthin mitrechnen, 24 Bilder Vorlauf für das Nachleuchten
let stand = 0; window.gehe = a => { const vor = Math.max(0, a - 24); while (stand < vor) radBild(stand++); while (stand < a) { radBild(stand); zeichne(stand++); } };
window.naechstes = q => { radBild(stand); zeichne(stand++); return cv.toDataURL('image/jpeg', q || .95).slice(23); };
