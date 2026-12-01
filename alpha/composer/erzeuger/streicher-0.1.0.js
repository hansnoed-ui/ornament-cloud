// Streicher 0.1.0 (ornament.bienne, Phase 3, Schritt e) – eine Streicherfläche aus eigener Synthese, keine Samples, kein fremder Code.
// Jede Note ist ein Pult aus mehreren Spielerinnen. Jede hat ihre eigene Saite:
//   Saite       die gestrichene Saite schwingt als Sägezahn (Helmholtz-Bewegung), bandbegrenzt gerechnet (PolyBLEP)
//   Intonation  jede Spielerin greift um ein paar Cent anders und wandert langsam; daraus entsteht das Ensemble, kein Chorus-Effekt
//   Vibrato     setzt nach einem Moment ein, je Spielerin eigenes Tempo und eigene Tiefe; in kurzen Tönen fast keines
//   Bogen       der Ton setzt weich ein (Ansatz), die Spielerinnen nicht ganz gleichzeitig; der Druck bestimmt die Helligkeit.
//               Dazu das Rauschen der Bogenhaare, leise und nur solange gestrichen wird.
//   Strichstelle am Griffbrett (flautando: weich, flötig, luftig) bis am Steg (sul ponticello: glasig, obertonreich, wenig Grundton)
//   Tremolo     schnelle kurze Striche, je Spielerin in eigenem Tempo: die Fläche flirrt
//   Korpus      für die ganze Spur gemeinsam (in «nach»): Luft- und Deckenresonanzen und der Steghügel um 2,5–3,5 kHz; «Grösse»
//               verschiebt sie von Geige (klein) zu Cello (gross). Mit Dämpfer (con sordino) fällt der Steghügel weg.
// Stimmen: ensemble (warm, hell, Kammer, Dämpfer, Flautando, am Steg) und tremolo (dicht, am Steg, leise).
// Akkorde setzt das Arrangement: je Ton eine Note. Nach der Veröffentlichung nicht mehr verändern; neue Klänge in streicher-0.2.0.js.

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

/**
 * Ein Pult: «pult» Spielerinnen streichen denselben Ton. o: { frequenz, dauer, staerke, seed }.
 * Gibt [L, R] zurück, auf die Stärke gebracht.
 */
function pult(w, rate, o) {
  const f0 = o.frequenz, dauer = Math.max(0.05, o.dauer ?? 1), st = Math.max(0.05, Math.min(1.1, o.staerke ?? 0.8)), rnd = zufall(o.seed ?? 1);
  const ab = w.ab / 1000, n = Math.ceil((dauer + ab * 1.5 + 0.03) * rate), ende = Math.min(n, Math.round(dauer * rate));
  const L = new Float32Array(n), R = new Float32Array(n);
  const zahl = Math.max(1, Math.round(w.pult)), steg = w.steg / 100, trem = (w.tremolo ?? 0) / 100, breite = w.breite / 100;
  // Bogendruck: laut = heller. Am Steg kommen die hohen Teiltöne dazu, am Griffbrett fallen sie weg.
  const hell = (w.hell / 100) * (0.55 + 0.45 * st) * (0.6 + 0.8 * steg);
  const grenze = Math.min(rate * 0.42, Math.max(f0 * 1.6, 500 * 2 ** (hell * 4.6) + f0 * (1 + 3 * hell)));
  // kurze Töne tragen kaum Vibrato: es braucht Zeit, bis die Hand schwingt
  const vibMenge = Math.min(1, Math.max(0, (dauer - 0.25) / 0.9));
  for (let p = 0; p < zahl; p++) {
    const verstimmt = (rnd() * 2 - 1) * w.streuung, vibTempo = 4.8 + 1.5 * rnd(), vibTiefe = w.vibrato * (0.55 + 0.9 * rnd()) * vibMenge;
    const vibAb = 0.12 + 0.4 * rnd(), vibPh = TAU * rnd(), wanderT1 = 0.11 + 0.3 * rnd(), wanderT2 = 0.37 + 0.5 * rnd(), wPh1 = TAU * rnd(), wPh2 = TAU * rnd();
    const spaet = Math.round(((p ? rnd() : 0) * w.einsatz * rate) / 1000), ansatz = Math.max(0.004, (w.ansatz / 1000) * (0.7 + 0.6 * rnd()) * (1.25 - 0.5 * st));
    const na = Math.max(1, Math.round(ansatz * rate)), rAb = Math.exp(-6.9 / Math.max(1, ab * (0.8 + 0.4 * rnd()) * rate));
    // Sitzordnung: die Spielerinnen sitzen nebeneinander
    const ort = zahl === 1 ? 0 : ((p / (zahl - 1)) * 2 - 1) * breite * 0.75 + (rnd() - 0.5) * 0.15 * breite, gL = Math.sqrt(0.5 * (1 - ort)), gR = Math.sqrt(0.5 * (1 + ort));
    const pegel = (0.8 + 0.4 * rnd()) / Math.sqrt(zahl);
    const lp = new SVF().setze(grenze * (0.85 + 0.3 * rnd()), 0.62, rate), hp = new SVF().setze(Math.max(60, f0 * (0.5 + 1.4 * steg * steg)), 0.7, rate);
    const glas = new SVF().setze(Math.min(rate * 0.4, 2400 + 1800 * rnd()), 1.4, rate), haar = new SVF().setze(Math.min(rate * 0.4, 1800 + 2600 * rnd()), 0.9, rate);
    const atemT = 0.2 + 0.5 * rnd(), atemPh = TAU * rnd(), tremT = (w.tremoloTempo ?? 12) * (0.88 + 0.24 * rnd()), tremPh = rnd();
    let ph = rnd(), amp = 0, tp = tremPh, tw = 1;
    for (let i = spaet; i < n; i++) {
      const j = i - spaet, t = j / rate;
      // Tonhöhe: feste Verstimmung, langsames Wandern, Vibrato (schwillt nach «vibAb» in 0,35 s an)
      const vib = t > vibAb ? Math.min(1, (t - vibAb) / 0.35) * vibTiefe * Math.sin(TAU * vibTempo * t + vibPh) : 0;
      const cent = verstimmt + 0.45 * w.streuung * (Math.sin(TAU * wanderT1 * t + wPh1) + 0.6 * Math.sin(TAU * wanderT2 * t + wPh2)) + vib;
      const d = Math.min(0.45, (f0 * 2 ** (cent / 1200)) / rate);
      // Sägezahn, bandbegrenzt
      let y = 2 * ph - 1;
      if (ph < d) { const x = ph / d; y -= x + x - x * x - 1; } else if (ph > 1 - d) { const x = (ph - 1) / d; y -= x * x + x + x + 1; }
      ph += d; if (ph >= 1) ph -= 1;
      // Hülle: Ansatz, leichtes Atmen des Bogens, Ausklang nach dem Absetzen
      if (i < ende) amp = j < na ? 0.5 - 0.5 * Math.cos((Math.PI * j) / na) : 1; else amp *= rAb;
      let e = amp * (1 + 0.07 * Math.sin(TAU * atemT * t + atemPh));
      if (trem > 0) {
        // Tremolo: kurze Striche hin und her, bei jedem Wechsel bricht der Ton kurz ein; jeder Strich etwas anders stark
        tp += tremT / rate; if (tp >= 1) { tp -= 1; tw = 0.75 + 0.5 * rnd(); }
        const s = Math.sin(Math.PI * tp); e *= 1 - trem + trem * tw * Math.sqrt(s);
      }
      const rausch = haar.schritt(rnd() * 2 - 1).band * (w.bogen / 100) * (0.5 + 0.9 * (1 - steg)) * 0.5;
      const roh = hp.schritt(y + rausch).hoch, ton = lp.schritt(roh).tief + steg * 0.55 * glas.schritt(roh).band;
      const v = ton * e * pegel;
      L[i] += v * gL; R[i] += v * gR;
      if (i >= ende && amp < 1e-4) break;
    }
  }
  return fertig(L, R, st);
}

/** Korpus der Instrumente, einmal für die ganze Spur: Luft- und Deckenresonanzen, Steghügel, Glanz als Tiefpass */
function korpus([L, R], rate, w) {
  const g = 1 / w.groesse, mix = w.koerper / 100, sord = (w.daempfer ?? 0) / 100;
  const MODI = [[278, 3.2, 0.85], [455, 4, 1], [560, 3.4, 0.7], [730, 3, 0.55], [1120, 2.4, 0.5], [1750, 2, 0.35], [2750, 1.5, 0.6 * (1 - 0.9 * sord)], [3600, 1.7, 0.4 * (1 - 0.9 * sord)]];
  for (const [s, v] of [[L, 1], [R, 1.06]]) {
    const modi = MODI.map(([f, q, a]) => [new SVF().setze(f * g * v, q, rate), a / q]);
    const hp = new SVF().setze(45, 0.7, rate), lp = new SVF().setze(w.glanz * (1 - 0.55 * sord), 0.6, rate);
    for (let i = 0; i < s.length; i++) {
      const x = s[i]; let b = 0;
      for (const [m, a] of modi) b += m.schritt(x).band * a;
      s[i] = lp.schritt(hp.schritt(x * (1 - 0.55 * mix) + b * mix * 1.25).hoch).tief;
    }
  }
  return [L, R];
}

const STREICHER = (std) => [
  P("pult", "Spielerinnen", "Ensemble", 1, 10, std.pult, "", { schritt: 1, hilfe: "wie viele denselben Ton streichen: 1 = solo, 3 = Kammer, 7 = Orchesterpult" }),
  P("streuung", "Intonation", "Ensemble", 0, 25, std.streuung ?? 9, "Cent", { schritt: 0.5, hilfe: "wie verschieden die Spielerinnen greifen; daraus entsteht der Ensembleklang" }),
  P("einsatz", "Einsatz gestreut", "Ensemble", 0, 250, std.einsatz ?? 60, "ms", { hilfe: "die Spielerinnen setzen nicht ganz gleichzeitig ein" }),
  P("breite", "Breite", "Ensemble", 0, 100, std.breite ?? 70, "%", { hilfe: "die Spielerinnen sitzen nebeneinander" }),
  P("ansatz", "Ansatz", "Bogen", 15, 3000, std.ansatz, "ms", { skala: "log", hilfe: "wie weich der Ton einsetzt; lang = der Ton schwillt an" }),
  P("ab", "Absetzen", "Bogen", 40, 2500, std.ab ?? 320, "ms", { skala: "log", hilfe: "wie lange der Ton nach dem Strich ausklingt" }),
  P("hell", "Bogendruck", "Bogen", 0, 100, std.hell, "%", { hilfe: "leicht (dunkel, weich) bis fest (hell, kernig); laute Töne sind immer heller" }),
  P("steg", "Strichstelle", "Bogen", 0, 100, std.steg ?? 35, "%", { hilfe: "0 = am Griffbrett (flautando, flötig), 100 = am Steg (glasig, obertonreich)" }),
  P("bogen", "Bogenrauschen", "Bogen", 0, 100, std.bogen ?? 22, "%", { hilfe: "das Rauschen der Bogenhaare" }),
  P("vibrato", "Vibrato", "Hand", 0, 40, std.vibrato ?? 14, "Cent", { hilfe: "setzt nach einem Moment ein, je Spielerin anders; kurze Töne bleiben fast gerade" }),
  P("daempfer", "Dämpfer", "Korpus", 0, 100, std.daempfer ?? 0, "%", { hilfe: "con sordino: der Steg wird beschwert, der Klang wird verhangen und nah" }),
  P("koerper", "Korpus", "Korpus", 0, 100, std.koerper ?? 60, "%"),
  P("groesse", "Grösse", "Korpus", 0.5, 2.2, std.groesse ?? 1.3, "", { schritt: 0.01, hilfe: "klein (Geige) bis gross (Cello): verschiebt die Resonanzen des Holzes" }),
  P("glanz", "Glanz", "Korpus", 2000, 14000, std.glanz ?? 7500, "Hz", { skala: "log" }),
];

const ensemble = {
  key: "ensemble", name: "Streicherfläche", rolle: "flaeche", pan: 0, pegel: -8,
  parameter: STREICHER({ pult: 6, ansatz: 260, hell: 42 }),
  varianten: [
    V("warm", "sechs Spielerinnen, weicher Ansatz, rund und dunkel", {}),
    V("hell", "fester Bogen, klar und tragend", { hell: 68, steg: 50, ansatz: 140, glanz: 10500, groesse: 1.1, vibrato: 17 }),
    V("Kammer", "drei Spielerinnen, nah, jede einzeln zu hören", { pult: 3, streuung: 6, einsatz: 35, ansatz: 110, hell: 52, bogen: 34, breite: 45, vibrato: 19, koerper: 68, groesse: 1.2 }),
    V("Dämpfer", "con sordino: verhangen, sehr leise gedacht", { daempfer: 85, hell: 34, ansatz: 420, vibrato: 10, bogen: 16, glanz: 6000 }),
    V("Flautando", "am Griffbrett, leichter Bogen: flötig und luftig, fast ohne Vibrato", { steg: 0, hell: 22, bogen: 60, vibrato: 4, ansatz: 480, pult: 5, glanz: 6500, groesse: 1.05 }),
    V("am Steg", "sul ponticello: glasig, obertonreich, wenig Grundton", { steg: 100, hell: 74, bogen: 38, vibrato: 6, ansatz: 180, pult: 5, glanz: 12000, groesse: 1 }),
  ],
  rechne(w, rate, o) { return pult(w, rate, o); },
  nach(k, rate, w) { return korpus(k, rate, w); },
};

const tremolo = {
  key: "tremolo", name: "Streicher Tremolo", rolle: "flaeche", pan: 0, pegel: -9,
  parameter: [
    P("tremolo", "Tremolo", "Tremolo", 0, 100, 80, "%", { hilfe: "wie stark der Ton zwischen den Strichen einbricht" }),
    P("tremoloTempo", "Striche", "Tremolo", 6, 18, 12, "Hz", { schritt: 0.1, hilfe: "je Spielerin etwas anders: die Fläche flirrt, statt zu rattern" }),
    ...STREICHER({ pult: 7, ansatz: 180, hell: 50, vibrato: 3, einsatz: 40, ab: 220, bogen: 30 }),
  ],
  varianten: [
    V("dicht", "sieben Spielerinnen, flirrende Fläche", {}),
    V("am Steg", "Tremolo sul ponticello: kalt und nervös", { steg: 100, hell: 70, glanz: 12000, groesse: 1, bogen: 42 }),
    V("leise", "mit Dämpfer am Griffbrett: ein Zittern im Hintergrund", { daempfer: 70, steg: 10, hell: 28, tremolo: 62, tremoloTempo: 10, ansatz: 500, glanz: 6000 }),
  ],
  rechne(w, rate, o) { return pult(w, rate, o); },
  nach(k, rate, w) { return korpus(k, rate, w); },
};

export default {
  id: "streicher", version: "0.1.0", name: "Streicher", melodisch: true,
  beschreibung: "Streicherfläche aus eigener Synthese (gestrichene Saiten als Pult mehrerer Spielerinnen, Bogen, Vibrato, Korpus): Ensemble und Tremolo.",
  stimmen: { ensemble, tremolo },
};
