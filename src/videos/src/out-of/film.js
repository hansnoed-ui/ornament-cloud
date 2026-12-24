'use strict';
// Erklärvideo «Out Of», Fassung 4:5 (1080 × 1350), konkret erklärt (Christian, 24.12.2026: «bitte 4:5, weniger abstrakt erklären»).
// Ablauf in Takten der Musik: 165 Schläge pro Minute, vier Schläge je Takt, der erste Takt beginnt bei 0.
// Die Musik wechselt bei Takt 8, 24, 32, 64 und 80; dort wechseln auch die Kapitel.
const FPS = 30, TAKT = 240 / 165, ENDE = 84, BILDER = Math.round(ENDE * TAKT * FPS), B = 1080, H = 1350, CY = .285;
const PZ = window.PROZESSE, cv = document.getElementById('c'), o = cv.getContext('2d');
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const LK = makeLK(B, H, .5, CY, { papier: hx('#121b30'), tinte: hx('#eeeae2'), licht: hx('#9fb8ff'), gold: [1, .8, .5], kg: .85, hof: .95 });
const HELL = '#eeeae2', LEISE = '#a7abb5', AKZENT = '#9fb8ff', LINIE = '#323d58';
const SANS = '"Instrument Sans"', SERIF = 'Newsreader', RAND = 84, TEXT_Y = 712, LAUF_Y = 1296;

// Der Beispielzug ist der Zug von Prozess 1: so führt das Beispiel vom Rad bis zur Anleitung. Alles aus den Daten der Seite, nichts abgetippt.
// (Die Nummern der Bewegungen sind doppelt vergeben, darum Suche nach dem Namen.)
const P1 = PZ.prozesse[0], bew = PZ.bewegungen.find(b => b.n === P1.bewegung), zet = PZ.zettel.find(z => z.id === P1.zettel), schw = PZ.schwellen[P1.schwelle];
const ZUG = [PZ.bewegungen.indexOf(bew), PZ.zettel.indexOf(zet), P1.schwelle];
const nB = PZ.bewegungen.length, nZ = PZ.zettel.length + 1 + PZ.gaeste.length, nS = PZ.schwellen.length;
const zahl = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '’');
RAD.n = [nB, nZ, nS]; RAD.offen = nZ - 1;

// Karte: gleiche Lage wie prozesse.js
const LAGE = (() => { const g = {}; PZ.prozesse.forEach(p => { if (!p.bereich) (g[p.x + ',' + p.y] = g[p.x + ',' + p.y] || []).push(p); });
  return PZ.prozesse.map(p => { if (p.bereich) return { nr: p.nr, x0: 3.65, x1: 5.35, y0: 3.65, y1: 5.35 }; const r = g[p.x + ',' + p.y]; return { nr: p.nr, x: p.x, y: p.y, d: r.length > 1 ? r.indexOf(p) - (r.length - 1) / 2 : 0 }; }); })();

// Was bei jedem Prozess tatsächlich geschieht, in einfachen Sätzen (nach «ablauf» und «ort» in den Daten der Seite)
const KONKRET = [
  'Ein Blatt am Boden, Graphit an Händen und Füssen. Zwanzig Tage lang, jeden Tag ein Durchgang: nachzeichnen, radieren, Reste stehen lassen. Dazu jeden Tag ein Foto.',
  'Erschöpfung nach einer Schicht, zweimal beschrieben: selbst, mit Geste, Wort und Bild, und von aussen, mit Messwert, Formular und Akte. Was verloren geht, bleibt liegen.',
  'Ein Platz mit zwei Zugängen, Kreide am Boden. Die Wege aller überlagern sich zu einem Muster. Zählt ein Gerät, wer woher kommt, zerfällt es in zwei Haufen.',
  'Eine Seite auf ornament.cloud. Jeder Beitrag hat eine feste Adresse. Wer liest, wartet länger auf den nächsten Beitrag.',
  'Ein Duett im Stadtraum. Eine Person wiederholt, bis eine Form entsteht. Die andere beginnt mit der fertigen Form und lässt sie sich verbrauchen.',
  'Ein Chor auf einem Platz. Zwölf Personen berichten kurz von ihrem Körper: erst einzeln, dann alle zugleich. Dann hört man nur noch das Ganze.',
  'Ein Stapel Zettel mit Leitsätzen, etwa an einem Bahnhof. Wer einen mitnimmt, kann antworten. Nachgedruckt wird nur, was eine Antwort bekommt.'];
const PA = [32, 37, 41.5, 46, 50.5, 55, 59.5, 64]; // Anfang der sieben Prozesse, Ende des letzten

// Texte: von, bis (Takte), marke, titel, text, beispiel [Kennzeile, Satz], liste [[Takt, Text]], zug [[Art, Titel]]
const TEXTE = [
  { a: 0, e: 4, marke: 'Erklärvideo', gross: 'Out Of', kursiv: 'Ein Rad, das Kunstprojekte vorschlägt.', klein: 'Arbeitsstand am 24. Dezember 2026' },
  { a: 4, e: 8, marke: 'Worum es geht', titel: 'Aus dem, was schon da ist, sollen neue Kunstprojekte entstehen.', text: 'Da sind: eine Kunsttheorie auf ' + PZ.zettel.length + ' Zetteln, ' + nB + ' Bewegungsbilder und zwei Prüfraster mit Fragen.' },
  { a: 8, e: 12, marke: 'So geht es', titel: 'Ein Rad mit drei Ringen.', text: 'Wer auf «Ziehen» tippt, bekommt aus jedem Ring einen Eintrag: eine Bewegung, einen Zettel, eine Schwelle.' },
  { a: 12, e: 16, marke: 'Ring 1 · aussen', titel: nB + ' Bewegungen.', text: 'Was Künstler:innen und Denker:innen getan haben, je in einem Satz.', beispiel: ['Beispiel · ' + bew.n + ' · «' + bew.v + '»', bew.s] },
  { a: 16, e: 20, marke: 'Ring 2 · Mitte', titel: PZ.zettel.length + ' Zettel.', text: 'Die Leitsätze der Kunsttheorie, jeder auf einem Zettel.', beispiel: ['Beispiel · Zettel ' + zet.id + ' · «' + zet.t + '»', zet.s] },
  { a: 20, e: 24, marke: 'Ring 3 · innen', titel: nS + ' Schwellen.', text: 'Sieben Fragen dazu, ob gehört wird, was ein Körper erlebt.', beispiel: ['Beispiel · Schwelle ' + (P1.schwelle + 1) + ' · «' + schw.n + '»', schw.f] },
  { a: 24, e: 28, marke: 'Ziehen', titel: 'Ein Zug verbindet drei Einträge.', zug: [[bew.n, bew.v], ['Zettel ' + zet.id, zet.t], ['Schwelle ' + (P1.schwelle + 1), schw.n]], klein: zahl(nB * nZ * nS) + ' verschiedene Züge sind möglich.' },
  { a: 28, e: 32, marke: 'Vom Zug zur Anleitung', titel: 'Aus dem Zug wird eine Anleitung.', text: 'Die drei Einträge werden in eine Handlung übersetzt: Wer tut was, womit und wie oft?' },
  ...PZ.prozesse.map((p, i) => ({ a: PA[i], e: PA[i + 1], marke: 'Prozess ' + p.nr + ' von 7 · ' + (i ? p.ort.art : 'aus diesem Zug'), titel: p.titel + '.', text: KONKRET[i] })),
  { a: 64, e: 68, marke: 'Die Regel', titel: 'Erst machen, dann prüfen.', text: 'Alle sieben sind bisher Vorschläge. Auf der Karte stehen sie als hohle Kreise: noch nicht ausgeführt, noch nicht geprüft.' },
  { a: 68, e: 71, marke: 'Arbeitsstand · was steht', titel: 'Rad und Anleitungen sind online.', kursiv: 'ornament.cloud/prozesse/', text: 'Auf Deutsch und Englisch. Nirgends verlinkt, nur mit der Adresse erreichbar.' },
  { a: 71, e: 75, marke: 'Arbeitsstand · neu seit heute', titel: 'Jeder Zug bekommt sein eigenes Lichtbild.', text: 'Neun Grundformen, je nach gezogener Bewegung.' },
  { a: 75, e: 80, marke: 'Arbeitsstand · was fehlt', titel: 'Noch offen.', liste: [[75.3, 'Noch kein Prozess ist ausgeführt.'], [76.3, 'Die Texte warten auf die Freigabe.'], [77.3, 'Idee: eigene Begriffe ins Rad eintragen.'], [78.3, 'Idee: einen Zug als Bild teilen.']] },
  { a: 80, e: 84, gross: 'Out Of', kursiv: 'ornament.cloud/prozesse/', klein: 'Musik: Strikk, The Dancer Reprise (Liquid Radio Remix)' },
];

// Szenen: Nummer in szenen.js, von, bis, Zeit der Szene zt(Takt seit Anfang der Szene, Sekunde)
const S = TAKT;
const BILDFOLGE = [
  { n: 0, a: 0, e: 32, zt: (d, t) => t },
  { n: 1, a: PA[0], e: PA[1], zt: d => 11 + d * S * 1.2 }, { n: 2, a: PA[1], e: PA[2], zt: d => 1.4 + d * S * 1.9 }, { n: 3, a: PA[2], e: PA[3], zt: d => 20 + d * S * 1.3 },
  { n: 4, a: PA[3], e: PA[4], hell: 2, zt: d => 30 + d * S * 1.6 }, { n: 5, a: PA[4], e: PA[5], hell: 2.2, zt: d => 2 + d * S * 2.4 }, { n: 6, a: PA[5], e: PA[6], zt: d => 24 + d * 2 / 1.5 }, { n: 7, a: PA[6], e: PA[7], zt: d => 40 + d * S * 1.5 },
  { n: 9, a: 64, e: 68, hell: 1.9, zt: (d, t) => t, lage: d => LAGE.filter((l, i) => d > .2 + i * .3), schrift: true },
  { n: 0, a: 68, e: 75, hell: 1.3, zt: (d, t) => t, leise: d => d < 3 ? .3 : 1 },
  { n: 8, a: 75, e: 80, hell: 1.6, zt: d => d / 2.5 / .11 },
  { n: 0, a: 80, e: 84, zt: (d, t) => t },
];

// Rad: Züge zu festen Takten. Wird Bild für Bild mitgerechnet, damit jeder Abschnitt einzeln rechenbar bleibt.
function drehe(k, i, runden) { const T2 = Math.PI * 2; let d = ((radZiel(k, i) - RAD.ziel[k]) % T2 + T2) % T2; if (k === 1) d -= T2; RAD.ziel[k] += d + (k === 1 ? -1 : 1) * runden * (1 + k) * T2; RAD.wahl[k] = i; }
function setze(z, runden) { RAD.faden = 0; RAD.bild = 0; RAD.wahl = [-1, -1, -1]; RAD.motiv = { b: PZ.bewegungen[z[0]].b, k: 2 + z[1] % 6, s: z[2] }; z.forEach((i, k) => drehe(k, i, runden)); }
const bild = takt => Math.round(takt * TAKT * FPS);
const FORMEN = [1, 2, 3, 5, 6, 7, 8, 9], FORM_K = [5, 4, 5, 5, 4, 3, 3, 3];
function radBild(f) {
  if (f < bild(24)) { RAD.ang[0] += .0016; RAD.ang[1] -= .0022; RAD.ang[2] += .003; RAD.ziel = RAD.ang.slice(); return; }
  if (f === bild(24)) setze(ZUG, 1);
  if (f === bild(80)) setze([40, 26, 4], 1);
  // Takt 71 bis 75: acht weitere Grundformen, eine je halbem Takt
  if (f >= bild(71) && f < bild(80)) { const j = clamp(Math.floor((f / FPS / TAKT - 71) * 2), 0, 7); RAD.motiv = { b: FORMEN[j], k: FORM_K[j], s: j % 7 }; }
  radSchritt();
}

let PULS = [], BILDDE = null, BILDEN = null;
const ein = (d, l = 12) => easeS(clamp(d / l)), gewicht = (f, a, e, l = 7) => { const A = bild(a), E = bild(e); return (a === 0 ? ein(f, 30) : ein(f - A + l, 2 * l)) * (e === ENDE ? 1 : 1 - ein(f - E + l, 2 * l)); };

function zeilen(text, font, breite) { o.font = font; const L = []; let z = ''; for (const w of text.split(' ')) { const n = z ? z + ' ' + w : w; if (o.measureText(n).width > breite && z) { L.push(z); z = w; } else z = n; } L.push(z); return L; }
let y = 0;
function absatz(text, font, farbe, gr, zh, a, sperr = '0px', x = RAND) { o.letterSpacing = sperr; const L = zeilen(text, font, B - RAND - x); o.fillStyle = farbe; o.globalAlpha = a; for (const z of L) { o.fillText(z, x, y + gr * .8); y += zh; } o.letterSpacing = '0px'; o.globalAlpha = 1; }
function text(f) {
  const tk = f / FPS / TAKT;
  for (const b of TEXTE) {
    if (tk < b.a || tk >= b.e) continue;
    const d = f - bild(b.a), aus = b.e === ENDE ? 1 : 1 - ein(f - bild(b.e) + 8, 8);
    const A = v => ein(d - v, 9) * aus, heb = v => 14 * (1 - ein(d - v, 12));
    y = TEXT_Y;
    if (b.marke) absatz(b.marke.toUpperCase(), `500 28px ${SANS}`, LEISE, 28, 54, A(0), '3.2px');
    if (b.gross) { y += heb(2); absatz(b.gross, `500 200px ${SANS}`, HELL, 200, 206, A(2), '-7px'); }
    if (b.titel) { y += heb(2); absatz(b.titel, `500 70px ${SANS}`, HELL, 70, 76, A(2), '-1.9px'); y += 20; }
    if (b.kursiv) { absatz(b.kursiv, `italic 400 54px ${SERIF}`, AKZENT, 54, 64, A(7)); y += 12; }
    if (b.text) absatz(b.text, `400 43px ${SANS}`, HELL, 43, 57, A(8));
    if (b.beispiel) { const a = A(26); y += 26; o.globalAlpha = a; o.fillStyle = AKZENT; o.fillRect(RAND, y, 3, 1); o.globalAlpha = 1; const y0 = y;
      absatz(b.beispiel[0].toUpperCase(), `500 25px ${SANS}`, AKZENT, 25, 46, a, '2.6px', RAND + 30); absatz(b.beispiel[1], `italic 400 47px ${SERIF}`, HELL, 47, 58, a, '0px', RAND + 30);
      o.globalAlpha = a; o.fillStyle = AKZENT; o.fillRect(RAND, y0 + 2, 3, y - y0 - 14); o.globalAlpha = 1; }
    if (b.liste) for (const [t0, s] of b.liste) { const a = A(bild(t0) - bild(b.a)); if (a <= 0) break;
      o.fillStyle = AKZENT; o.globalAlpha = a; o.fillRect(RAND, y + 21, 22, 3); o.globalAlpha = 1; absatz(s, `400 43px ${SANS}`, HELL, 43, 57, a, '0px', RAND + 48); y += 10; }
    if (b.zug) b.zug.forEach(([art, t], i) => { const a = A(30 + i * 14); o.globalAlpha = a; o.fillStyle = LINIE; o.fillRect(RAND, y, B - 2 * RAND, 2); o.globalAlpha = 1; y += 16;
      const y0 = y; absatz(art.toUpperCase(), `500 25px ${SANS}`, LEISE, 25, 0, a, '2.6px'); y = y0 - 14; absatz(t, `500 50px ${SANS}`, HELL, 50, 76, a, '-1px', RAND + 330); });
    if (b.klein) { y += 10; absatz(b.klein, `400 32px ${SANS}`, LEISE, 32, 44, A(b.zug ? 80 : 12)); }
  }
}

// Projektion wie im Lichtkern, für Beschriftungen
function punkt(k, X, Y, Z) { let fx = k.tx - k.px, fy = k.ty - k.py, fz = k.tz - k.pz; const l = Math.hypot(fx, fy, fz); fx /= l; fy /= l; fz /= l; let rx = -fz, rz = fx; const q = Math.hypot(rx, rz); rx /= q; rz /= q;
  const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy, dx = X - k.px, dy = Y - k.py, dz = Z - k.pz, z = dx * fx + dy * fy + dz * fz, s = k.f * LK.u / z; return [B / 2 + (dx * rx + dz * rz) * s, H * CY - (dx * ux + dy * uy + dz * uz) * s]; }
function kartenschrift(k, a, lage) { const C = 150, X = v => (v - 3) * C, Z = v => -(v - 3) * C; o.textAlign = 'center'; o.globalAlpha = a;
  o.font = `500 34px ${SANS}`; o.fillStyle = HELL;
  for (const l of lage) { const q = l.x0 ? punkt(k, X(l.x1), 0, Z(l.y1)) : punkt(k, X(l.x) + l.d * 26, 0, Z(l.y) + l.d * 14); o.fillText(String(l.nr), q[0] + (l.x0 ? 26 : l.d ? l.d * 70 : 0), q[1] + (l.x0 ? 6 : l.d ? 12 : 54)); }
  o.textAlign = 'left'; o.globalAlpha = 1; }

// Die drei Ringe leuchten auf, wenn von ihnen die Rede ist: kurz nacheinander (Takt 9 bis 12), dann jeder für sich mit seinem Beispiel
function ringe(tk) {
  for (let k = 0; k < 3; k++) { const a = Math.max(sstep(9 + k, 9.25 + k, tk) * (1 - sstep(9.7 + k, 10.2 + k, tk)), .6 * sstep(12 + 4 * k, 12.4 + 4 * k, tk) * (1 - sstep(15.6 + 4 * k, 16 + 4 * k, tk))); if (a <= 0) continue;
    for (let i = 0; i < RAD.n[k]; i++) { const g = i / RAD.n[k] * TAU + RAD.ang[k], c = Math.cos(g), s = Math.sin(g), R = RING_R[k]; if (k < 2) LK.seg(c * R, 0, s * R, c * (R + RING_L[k]), 0, s * (R + RING_L[k]), ROT, a * 1.1); else LK.seg(c * R, 0, s * R, c * R, 92, s * R, ROT, a * 2.4); }
    if (tk >= 12) { const p = radPunkt(k, ZUG[k]); LK.glow(p[0], p[1], p[2], ROT, a * 34, 9); LK.glow(p[0], p[1] + 40, p[2], WEISS, a * 12, 5); } }
}
// Die echte Seite am Handy, deutsch und englisch (oberer Teil des Bildschirms)
function handys(f) { const d = f - bild(68), a = ein(d - 2, 14) * (1 - ein(f - bild(71) + 8, 12)); if (a <= 0 || !BILDDE) return;
  [[BILDDE, 176, 0], [BILDEN, 558, 8]].forEach(([b, x, v]) => { const e = ein(d - 2 - v, 18), w = 346, sh = b.width * 550 / 360, h = w * 550 / 360, yy = 62 + 30 * (1 - e); o.globalAlpha = a * e; o.fillStyle = '#121b30'; o.fillRect(x, yy, w, h); o.drawImage(b, 0, 0, b.width, sh, x, yy, w, h); o.strokeStyle = '#5a6788'; o.lineWidth = 2.5; o.strokeRect(x, yy, w, h); o.globalAlpha = 1; }); }

function zeichne(f) {
  const t = f / FPS, tk = t / TAKT, p = PULS[f] || 0; let kam9 = null;
  const an = BILDFOLGE.map(s => ({ s, w: gewicht(f, s.a, s.e) })).filter(x => x.w > .004);
  let dec = 0, sum = 0; an.forEach(({ s, w }) => { dec += w * SZENEN[s.n].dec; sum += w; }); LK.decay(sum ? dec / sum : .74);
  an.forEach(({ s, w }) => { const d = Math.max(0, tk - s.a), q = clamp((tk - s.a) / (s.e - s.a)), z = SZENEN[s.n], zt = s.zt(d, t); if (s.lage) KARTE.lage = s.lage(d);
    const k = z.kam(LK, s.n === 0 ? .35 : q, zt, {}); LK.useCam(k); z.mal(LK, s.n === 0 ? .35 : q, w * (s.hell || 1) * (s.leise ? s.leise(tk - s.a) : 1) * (.9 + .4 * p), zt, {});
    if (s.n === 0) ringe(tk); if (s.schrift) kam9 = [k, w * ein(f - bild(s.a), 20), KARTE.lage]; });
  LK.finish(o);
  const g = o.createLinearGradient(0, 600, 0, 700); g.addColorStop(0, 'rgba(18,27,48,0)'); g.addColorStop(1, 'rgba(18,27,48,.95)'); o.fillStyle = g; o.fillRect(0, 600, B, H - 600);
  if (kam9) kartenschrift(...kam9);
  handys(f); text(f);
  // Verlauf: feine Linie unten
  o.fillStyle = LINIE; o.fillRect(RAND, LAUF_Y + 1, B - 2 * RAND, 2); o.fillStyle = AKZENT; o.fillRect(RAND, LAUF_Y, (B - 2 * RAND) * f / BILDER, 4);
  const zu = clamp((f - (BILDER - 24)) / 23); if (zu > 0) { o.fillStyle = `rgba(18,27,48,${zu})`; o.fillRect(0, 0, B, H); }
}
const lade = s => new Promise((ok, nein) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nein; i.src = s; });
window.bereit = async (puls, de, en) => { PULS = puls; [BILDDE, BILDEN] = await Promise.all([lade(de), lade(en)]); await Promise.all([`500 80px ${SANS}`, `400 46px ${SANS}`, `italic 400 58px ${SERIF}`].map(x => document.fonts.load(x, 'Äß→↑’'))); return BILDER; };
// Von Bild a an: Rad bis dorthin mitrechnen, 24 Bilder Vorlauf für das Nachleuchten
let stand = 0; window.gehe = a => { const vor = Math.max(0, a - 24); while (stand < vor) radBild(stand++); while (stand < a) { radBild(stand); zeichne(stand++); } };
window.naechstes = q => { radBild(stand); zeichne(stand++); return cv.toDataURL('image/jpeg', q || .95).slice(23); };
