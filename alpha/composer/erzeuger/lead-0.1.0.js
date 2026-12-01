// Lead 0.1.0 (ornament.bienne, Phase 3, Schritt f) – ein dunkler, einstimmiger Melodieklang aus eigener Synthese, keine Samples, kein
// fremder Code. Gedacht für Linien, die singen sollen: eine Stimme, die geführt wird wie ein Instrument, nicht wie eine Taste.
//   Schwingung  Sägezahn und Puls (beide bandbegrenzt), leicht gegeneinander verstimmt, darunter ein Sinus eine Oktave tiefer. Die
//               Pulsbreite wandert langsam.
//   Filter      24 dB je Oktave, tief angesetzt: der Klang ist dunkel. Der Anschlag öffnet es kurz, die Stärke öffnet es weiter;
//               es folgt der Tonhöhe nur zum Teil, hohe Töne bleiben darum weich.
//   Führung     der Ton gleitet vom vorigen her (wenn die Note gebunden ist), wandert um wenige Cent und bekommt nach einem Moment
//               ein Vibrato, dessen Tempo und Tiefe schwanken. Nichts davon ist gleichmässig.
//   Röhre       leichte, ungleiche Sättigung nach dem Filter: wärmer, bei lauten Tönen kerniger
//   Atem        bei der Stimme «bogen» schwillt der Ton an wie gestrichen oder geblasen, mit etwas Luft im Ansatz
//   Raum        für die ganze Spur gemeinsam (in «nach»): erste Rückwürfe links und rechts verschieden. Der Lead steht im Raum, nicht
//               am Lautsprecher (Lehre aus den Streichern, 1.12.2026).
// Stimmen: dunkel (Röhre, hohl, rau, fern) und bogen (singend, Glas). Einstimmig gedacht: das Arrangement gibt je Note «von» mit
// (die Tonhöhe der vorigen Note), wenn gebunden gespielt wird.
// Nach der Veröffentlichung nicht mehr verändern; neue Klänge in lead-0.2.0.js.

import { zufall, SVF, spitze } from "./grund.js";

const P = (key, name, gruppe, min, max, std, einheit = "", mehr = {}) => ({ key, name, gruppe, min, max, std, einheit, ...mehr });
const V = (name, beschreibung, werte) => ({ name, beschreibung, werte });
const TAU = 2 * Math.PI;

function fertig(L, R, staerke) {
  const m = spitze(L, R) || 1, g = (0.9 * Math.min(1.2, staerke)) / m, n = L.length, aus = Math.min(n, 256);
  for (let i = 0; i < n; i++) { L[i] *= g; R[i] *= g; }
  for (let i = 0; i < aus; i++) { const k = i / aus; L[n - 1 - i] *= k; R[n - 1 - i] *= k; }
  return [L, R];
}
/** langsamer, glatter Zufall: für alles, was eine Hand oder ein Atem nicht gleichmässig tut */
function wolke(rnd, sek, hz) {
  const a = new Float32Array(Math.ceil(sek * hz) + 3);
  for (let i = 0; i < a.length; i++) a[i] = rnd() * 2 - 1;
  return (t) => { const x = t * hz, i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return a[i] * (1 - k) + a[i + 1] * k; };
}
/** bandbegrenzter Sägezahn aus der Phase (PolyBLEP) */
const saege = (ph, d) => { let y = 2 * ph - 1; if (ph < d) { const x = ph / d; y -= x + x - x * x - 1; } else if (ph > 1 - d) { const x = (ph - 1) / d; y -= x * x + x + x + 1; } return y; };

/** Eine Note. o: { frequenz, dauer, staerke, seed, gleitVon? (Hz) } */
function stimme(w, rate, o) {
  const f0 = o.frequenz, dauer = Math.max(0.03, o.dauer ?? 0.5), st = Math.max(0.05, Math.min(1.1, o.staerke ?? 0.8)), rnd = zufall(o.seed ?? 1);
  const ab = w.ab / 1000, sek = dauer + ab * 1.6 + 0.03, n = Math.ceil(sek * rate), ende = Math.min(n, Math.round(dauer * rate)), s = new Float32Array(n);
  const wTon = wolke(rnd, sek, 2.1), wVib = wolke(rnd, sek, 2.6), wTiefe = wolke(rnd, sek, 1.3), wPuls = wolke(rnd, sek, 0.9), wAtem = wolke(rnd, sek, 3.3);
  const gebunden = o.gleitVon > 0, startCent = gebunden ? 1200 * Math.log2(o.gleitVon / f0) : (rnd() - 0.6) * w.ansatzTon;
  const gleitT = Math.max(0.004, (gebunden ? w.gleiten : 28) / 1000), vibAb = (w.vibratoAb / 1000) * (0.8 + 0.4 * rnd()), vibTempo = w.vibratoTempo * (0.94 + 0.12 * rnd());
  const vibMenge = Math.min(1, Math.max(0, (dauer - 0.18) / 0.5));
  // gebunden gespielt setzt der Ton nicht neu an: kurzer Ansatz, das Filter öffnet weniger
  const an = Math.max(0.002, (w.ansatz / 1000) * (gebunden ? 0.35 : 1) * (1.2 - 0.4 * st)), na = Math.max(1, Math.round(an * rate)), rAb = Math.exp(-6.9 / Math.max(1, ab * rate));
  const zu = w.filter * 2 ** ((w.folgen / 100) * Math.log2(f0 / 220)), auf = (w.oeffnen / 100) * (0.35 + 0.65 * st) * (gebunden ? 0.55 : 1), fall = Math.exp(-1 / Math.max(1, (w.schliessen / 1000) * rate / 16));
  const f1 = new SVF(), f2 = new SVF(), hp = new SVF().setze(Math.max(30, f0 * 0.45), 0.7, rate), q = 0.6 + 2.2 * (w.resonanz / 100);
  const g = 10 ** (w.roehre / 20), gn = Math.tanh(g), verst = 2 ** (w.verstimmt / 1200), luft = (w.luft / 100) * 0.25, hauch = new SVF().setze(Math.min(rate * 0.4, 1400 + f0 * 2), 0.8, rate);
  let p1 = rnd(), p2 = rnd(), p3 = rnd(), amp = 0, d = f0 / rate, pb = 0.5, vph = TAU * rnd(), huelle = 1, druck = 1;
  for (let i = 0; i < n; i++) {
    if ((i & 15) === 0) {
      const t = i / rate, vib = t > vibAb ? Math.min(1, (t - vibAb) / 0.3) * w.vibrato * vibMenge * (1 + 0.5 * wTiefe(t)) : 0;
      vph += (TAU * vibTempo * (1 + 0.12 * wVib(t)) * 16) / rate;
      const cent = startCent * Math.exp(-t / gleitT) + w.wandern * wTon(t) + vib * Math.sin(vph);
      d = Math.min(0.45, (f0 * 2 ** (cent / 1200)) / rate);
      pb = 0.5 - 0.5 * (w.puls / 100) * (0.75 + 0.25 * wPuls(t));
      druck = 1 + 0.1 * wAtem(t) + 0.04 * (vib / (w.vibrato || 1)) * Math.sin(vph + 1.2);
      // Filter: zu Beginn offen, schliesst sich; laute Töne und der Atem öffnen es
      const fc = Math.min(rate * 0.42, zu * 2 ** (4.5 * auf * (0.35 + 0.65 * huelle) * druck)); huelle *= fall;
      f1.setze(fc, q, rate); f2.setze(fc * 1.3, 0.6, rate);
    }
    // zwei Schwingungen und ein Sinus darunter
    const sg = saege(p1, d), d2 = d * verst;
    let pq = p2 + pb; if (pq >= 1) pq -= 1;
    const puls = saege(p2, d2) - saege(pq, d2), tief = Math.sin(TAU * p3);
    p1 += d; if (p1 >= 1) p1 -= 1; p2 += d2; if (p2 >= 1) p2 -= 1; p3 += d * 0.5; if (p3 >= 1) p3 -= 1;
    if (i < ende) amp = i < na ? 0.5 - 0.5 * Math.cos((Math.PI * i) / na) : 1; else amp *= rAb;
    const roh = (1 - w.mischung / 100) * sg + (w.mischung / 100) * puls * 0.9 + (w.unten / 100) * tief + hauch.schritt(rnd() * 2 - 1).band * luft * (0.4 + 1.6 * (i < ende ? 1 - amp : 0));
    let y = f2.schritt(f1.schritt(hp.schritt(roh).hoch).tief).tief * amp * druck;
    // Röhre: ungleiche Sättigung (oben weicher als unten), gibt gerade Obertöne
    if (g > 1) { const x = y * g * (0.45 + 0.55 * st); y = (Math.tanh(x + 0.18 * x * x) / gn) * 0.9; }
    s[i] = y;
    if (i >= ende && amp < 1e-4) break;
  }
  return fertig(s, Float32Array.from(s), st);
}

/** Raum, einmal für die ganze Spur: leichter Korpus in den Mitten, Glanz als Tiefpass, erste Rückwürfe links und rechts verschieden */
function raum([L, R], rate, w) {
  const saal = (w.saal ?? 0) / 100, n = L.length;
  for (const s of [L, R]) { const lp = new SVF().setze(w.glanz, 0.6, rate), k = new SVF().setze(w.korpus, 1.6, rate); for (let i = 0; i < n; i++) { const x = s[i]; s[i] = lp.schritt(x + 0.35 * k.schritt(x).band).tief; } }
  if (saal > 0) {
    const WEGE = [[[7.9, 0.4, 0], [13.7, 0.33, 1], [21.3, 0.3, 0], [31.9, 0.25, 1], [44.3, 0.2, 0], [59.9, 0.15, 1], [79.3, 0.11, 0], [103.1, 0.08, 1]], [[9.1, 0.4, 0], [15.9, 0.33, 1], [24.7, 0.3, 0], [35.3, 0.25, 1], [49.1, 0.2, 0], [66.7, 0.15, 1], [86.9, 0.11, 0], [111.7, 0.08, 1]]];
    const roh = [Float32Array.from(L), Float32Array.from(R)];
    [L, R].forEach((s, c) => {
      const lp = new SVF().setze(3200, 0.6, rate), wege = WEGE[c].map(([ms, a, x]) => [Math.round((ms / 1000) * rate), a * (x ? 1 : c ? 0.8 : 1.15), roh[x ? 1 - c : c]]);
      for (let i = 0; i < n; i++) { let r = 0; for (const [d2, a, q] of wege) if (i >= d2) r += q[i - d2] * a; s[i] = s[i] * (1 - 0.2 * saal) + lp.schritt(r).tief * saal * 0.8; }
    });
  }
  return [L, R];
}

const LEAD = (std) => [
  P("mischung", "Säge ↔ Puls", "Schwingung", 0, 100, std.mischung ?? 35, "%", { hilfe: "0 = nur Sägezahn (voll), 100 = nur Puls (hohl)" }),
  P("puls", "Pulsbreite", "Schwingung", 0, 90, std.puls ?? 30, "%", { hilfe: "0 = Rechteck (hohl, wie ein Rohrblatt), mehr = schmaler und näselnder; die Breite wandert langsam" }),
  P("verstimmt", "Verstimmung", "Schwingung", 0, 25, std.verstimmt ?? 7, "Cent", { schritt: 0.5, hilfe: "Säge und Puls gegeneinander: der Ton schwebt" }),
  P("unten", "Oktave darunter", "Schwingung", 0, 100, std.unten ?? 30, "%", { hilfe: "ein Sinus eine Oktave tiefer: Gewicht" }),
  P("filter", "Filter", "Filter", 120, 4000, std.filter ?? 520, "Hz", { skala: "log", hilfe: "Grundstellung beim a (220 Hz): tief = dunkel" }),
  P("oeffnen", "Öffnen", "Filter", 0, 100, std.oeffnen ?? 45, "%", { hilfe: "wie weit Anschlag und Stärke das Filter öffnen" }),
  P("schliessen", "Schliessen", "Filter", 30, 4000, std.schliessen ?? 420, "ms", { skala: "log", hilfe: "wie schnell es sich nach dem Anschlag wieder schliesst" }),
  P("resonanz", "Resonanz", "Filter", 0, 100, std.resonanz ?? 22, "%"),
  P("folgen", "folgt der Tonhöhe", "Filter", 0, 100, std.folgen ?? 55, "%", { hilfe: "unter 100: hohe Töne bleiben weicher als tiefe" }),
  P("ansatz", "Ansatz", "Hülle", 2, 1500, std.ansatz ?? 18, "ms", { skala: "log" }),
  P("ab", "Ausklang", "Hülle", 20, 2000, std.ab ?? 160, "ms", { skala: "log" }),
  P("luft", "Luft", "Hülle", 0, 100, std.luft ?? 8, "%", { hilfe: "Rauschen im Ansatz, wie Atem oder Bogenhaar" }),
  P("gleiten", "Gleiten", "Führung", 0, 400, std.gleiten ?? 70, "ms", { hilfe: "gebundene Töne gleiten vom vorigen her" }),
  P("ansatzTon", "Ansatz von unten", "Führung", 0, 60, std.ansatzTon ?? 14, "Cent", { hilfe: "neu angesetzte Töne beginnen einen Hauch daneben, meist tiefer" }),
  P("wandern", "Wandern", "Führung", 0, 15, std.wandern ?? 4, "Cent", { schritt: 0.5 }),
  P("vibrato", "Vibrato", "Führung", 0, 50, std.vibrato ?? 16, "Cent"),
  P("vibratoTempo", "Vibrato-Tempo", "Führung", 3, 8, std.vibratoTempo ?? 5.3, "Hz", { schritt: 0.1 }),
  P("vibratoAb", "Vibrato ab", "Führung", 0, 1200, std.vibratoAb ?? 260, "ms", { hilfe: "setzt erst nach diesem Moment ein; kurze Töne bleiben gerade" }),
  P("roehre", "Röhre", "Klang", 0, 24, std.roehre ?? 7, "dB", { schritt: 0.1 }),
  P("korpus", "Korpus", "Raum", 200, 2000, std.korpus ?? 620, "Hz", { skala: "log", hilfe: "eine Betonung in den Mitten, wie ein Körper" }),
  P("glanz", "Glanz", "Raum", 1500, 14000, std.glanz ?? 5200, "Hz", { skala: "log" }),
  P("saal", "Saal", "Raum", 0, 100, std.saal ?? 40, "%", { hilfe: "erste Rückwürfe eines Saals: der Lead steht im Raum" }),
];

const dunkel = {
  key: "dunkel", name: "Lead dunkel", rolle: "melodie", pan: 0, pegel: -7,
  parameter: LEAD({}),
  varianten: [
    V("Röhre", "Säge und Puls, tief gefiltert, warm angefahren", {}),
    V("hohl", "fast nur Rechteck: hohl wie ein Rohrblatt, wenig Röhre", { mischung: 92, puls: 4, unten: 12, filter: 700, oeffnen: 35, roehre: 3, verstimmt: 3, korpus: 900, luft: 14 }),
    V("rau", "mehr Röhre, mehr Resonanz: kernig, bei lauten Tönen knurrend", { roehre: 17, resonanz: 45, filter: 430, oeffnen: 62, schliessen: 650, unten: 40, verstimmt: 10, glanz: 4200 }),
    V("fern", "sehr dunkel, viel Saal, langer Ausklang: von weit her", { filter: 330, oeffnen: 30, saal: 85, ab: 520, ansatz: 60, vibrato: 12, roehre: 4, glanz: 3600, unten: 20 }),
  ],
  rechne(w, rate, o) { return stimme(w, rate, o); },
  nach(k, rate, w) { return raum(k, rate, w); },
};

const bogen = {
  key: "bogen", name: "Lead gestrichen", rolle: "melodie", pan: 0, pegel: -8,
  parameter: LEAD({ ansatz: 240, ab: 380, luft: 26, oeffnen: 55, schliessen: 2400, filter: 480, vibrato: 22, vibratoAb: 380, gleiten: 110, mischung: 20, roehre: 5, saal: 50 }),
  varianten: [
    V("singend", "der Ton schwillt an wie gestrichen, mit Luft im Ansatz und spätem Vibrato", {}),
    V("Glas", "fast reiner Ton mit wenig Obertönen: gläsern, schwebend", { mischung: 100, puls: 0, unten: 55, filter: 380, oeffnen: 28, resonanz: 38, roehre: 2, luft: 12, verstimmt: 4, vibrato: 14, glanz: 6500 }),
  ],
  rechne(w, rate, o) { return stimme(w, rate, o); },
  nach(k, rate, w) { return raum(k, rate, w); },
};

export default {
  id: "lead", version: "0.1.0", name: "Lead", melodisch: true,
  beschreibung: "Dunkler, einstimmiger Melodieklang aus eigener Synthese (Säge, Puls, tiefes Filter, Röhre, geführt mit Gleiten und Vibrato): dunkel und gestrichen.",
  stimmen: { dunkel, bogen },
};
