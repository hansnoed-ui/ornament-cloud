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
//   Saal        die ersten Rückwürfe eines Saals, links und rechts verschieden: Tiefe und Breite, bevor der Hall der Mischung kommt
// Stimmen: ensemble (warm, tief, hell, Kammer, Dämpfer, Flautando, am Steg) und tremolo (dicht, am Steg, leise).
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

/** langsamer, glatter Zufall (Werte auf einem Raster von «hz» je Sekunde, weich verbunden): für alles, was eine Hand nicht gleichmässig tut */
function wolke(rnd, sek, hz) {
  const a = new Float32Array(Math.ceil(sek * hz) + 3);
  for (let i = 0; i < a.length; i++) a[i] = rnd() * 2 - 1;
  return (t) => { const x = t * hz, i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return a[i] * (1 - k) + a[i + 1] * k; };
}

/**
 * Ein Pult: «pult» Spielerinnen streichen denselben Ton. o: { frequenz, dauer, staerke, seed }.
 * Gibt [L, R] zurück, auf die Stärke gebracht.
 */
function pult(w, rate, o) {
  const f0 = o.frequenz, dauer = Math.max(0.05, o.dauer ?? 1), st = Math.max(0.05, Math.min(1.1, o.staerke ?? 0.8)), rnd = zufall(o.seed ?? 1);
  const ab = w.ab / 1000, sek = dauer + ab * 1.5 + 0.03, n = Math.ceil(sek * rate), ende = Math.min(n, Math.round(dauer * rate));
  // zwei Wege je Seite: was mit vollem Bogendruck klingt (hell) und was im Ansatz und Ausklang klingt (dunkel); gefiltert wird die Summe
  const HL = new Float32Array(n), HR = new Float32Array(n), DL = new Float32Array(n), DR = new Float32Array(n);
  const zahl = Math.max(1, Math.round(w.pult)), steg = w.steg / 100, trem = (w.tremolo ?? 0) / 100, breite = w.breite / 100;
  // Bogendruck: laut = heller. Am Steg kommen die hohen Teiltöne dazu, am Griffbrett fallen sie weg.
  const hell = (w.hell / 100) * (0.35 + 0.65 * st) * (0.6 + 0.8 * steg);
  const grenze = Math.min(rate * 0.4, Math.max(f0 * 1.5, 420 * 2 ** (hell * 4.6) + f0 * (0.8 + 2.6 * hell)));
  // kurze Töne tragen kaum Vibrato: es braucht Zeit, bis die Hand schwingt
  const vibMenge = Math.min(1, Math.max(0, (dauer - 0.25) / 0.9)), luft = (w.bogen / 100) * (0.5 + 0.9 * (1 - steg)) * 0.22;
  for (let p = 0; p < zahl; p++) {
    const verstimmt = (rnd() * 2 - 1) * w.streuung, vibTempo = 4.7 + 1.6 * rnd(), vibTiefe = w.vibrato * (0.5 + 1 * rnd()) * vibMenge, vibAb = 0.12 + 0.45 * rnd();
    // nichts an einer Hand ist gleichmässig: Tonhöhe, Vibrato-Tempo und -Tiefe und der Bogendruck wandern, je Spielerin anders
    const wTon = wolke(rnd, sek, 1.7), wVib = wolke(rnd, sek, 2.3), wTiefe = wolke(rnd, sek, 1.1), wDruck = wolke(rnd, sek, 3.1);
    const spaet = Math.round(((p ? rnd() : 0) * w.einsatz * rate) / 1000), ansatz = Math.max(0.004, (w.ansatz / 1000) * (0.65 + 0.7 * rnd()) * (1.25 - 0.5 * st));
    const na = Math.max(1, Math.round(ansatz * rate)), rAb = Math.exp(-6.9 / Math.max(1, ab * (0.75 + 0.5 * rnd()) * rate));
    // Sitzordnung: die Spielerinnen sitzen nebeneinander. Wer rechts sitzt, ist rechts lauter und links einen Hauch später (Laufzeit).
    const ort = zahl === 1 ? 0 : Math.max(-1, Math.min(1, ((p / (zahl - 1)) * 2 - 1) * breite * 0.95 + (rnd() - 0.5) * 0.25 * breite));
    const gL = Math.sqrt(0.5 * (1 - 0.85 * ort)), gR = Math.sqrt(0.5 * (1 + 0.85 * ort)), lauf = Math.round(Math.abs(ort) * 0.00065 * rate), dL = ort > 0 ? lauf : 0, dR = ort < 0 ? lauf : 0;
    const pegel = (0.7 + 0.6 * rnd()) / Math.sqrt(zahl);
    // jedes Instrument klingt etwas anders: eigene Helligkeit (ein einfacher Tiefpass), eine eigene Resonanz im Holz
    const eigen = 1 - Math.exp((-TAU * Math.min(rate * 0.4, grenze * (0.9 + 1.6 * rnd()))) / rate), holz = new SVF().setze(240 + 520 * rnd(), 3 + 2 * rnd(), rate), holzA = 0.25 + 0.3 * rnd();
    const tremT = (w.tremoloTempo ?? 12) * (0.86 + 0.28 * rnd());
    let ph = rnd(), amp = 0, tp = rnd(), tw = 1, vph = TAU * rnd(), d = f0 / rate, druck = 1, tief1 = 0;
    for (let i = spaet; i < n; i++) {
      const j = i - spaet;
      if ((j & 31) === 0) {
        // Tonhöhe: feste Verstimmung, Wandern, Vibrato (schwillt nach «vibAb» in 0,4 s an; Tempo und Tiefe schwanken)
        const t = j / rate, vibNun = t > vibAb ? Math.min(1, (t - vibAb) / 0.4) * vibTiefe * (1 + 0.45 * wTiefe(t)) : 0;
        vph += (TAU * vibTempo * (1 + 0.1 * wVib(t)) * 32) / rate;
        d = Math.min(0.45, (f0 * 2 ** ((verstimmt + 0.6 * w.streuung * wTon(t) + vibNun * Math.sin(vph)) / 1200)) / rate);
        druck = 1 + 0.16 * wDruck(t) + 0.05 * (vibNun / (w.vibrato || 1)) * Math.sin(vph + 1);
      }
      // gestrichene Saite: Sägezahn, bandbegrenzt
      let y = 2 * ph - 1;
      if (ph < d) { const x = ph / d; y -= x + x - x * x - 1; } else if (ph > 1 - d) { const x = (ph - 1) / d; y -= x * x + x + x + 1; }
      ph += d; if (ph >= 1) ph -= 1;
      // Hülle: Ansatz, Ausklang nach dem Absetzen
      if (i < ende) amp = j < na ? 0.5 - 0.5 * Math.cos((Math.PI * j) / na) : 1; else amp *= rAb;
      let e = amp * druck;
      if (trem > 0) {
        // Tremolo: kurze Striche hin und her, bei jedem Wechsel bricht der Ton kurz ein; jeder Strich etwas anders stark
        tp += tremT / rate; if (tp >= 1) { tp -= 1; tw = 0.75 + 0.5 * rnd(); }
        e *= 1 - trem + trem * tw * Math.sqrt(Math.sin(Math.PI * tp));
      }
      // Bogenhaare: Rauschen, am stärksten im Ansatz (der Bogen greift), am Griffbrett mehr Luft
      tief1 += eigen * (y + (rnd() * 2 - 1) * luft * (0.45 + 1.1 * (i < ende ? 1 - amp : 0)) - tief1);
      const v = (tief1 + holzA * holz.schritt(tief1).band) * e * pegel, k = Math.min(1, amp * amp * druck), vh = v * k, vd = v - vh;
      if (i + dL < n) { HL[i + dL] += vh * gL; DL[i + dL] += vd * gL; }
      if (i + dR < n) { HR[i + dR] += vh * gR; DR[i + dR] += vd * gR; }
      if (i >= ende && amp < 1e-4) break;
    }
  }
  // Helligkeit folgt dem Druck: der helle Weg bekommt die volle Grenzfrequenz, der dunkle eine tiefe; je 24 dB je Oktave (kein Sägezahn-Surren)
  const fHoch = Math.max(60, f0 * (0.5 + 1.4 * steg * steg));
  for (const [H, D] of [[HL, DL], [HR, DR]]) {
    const hp1 = new SVF().setze(fHoch, 0.7, rate), hp2 = new SVF().setze(fHoch, 0.7, rate);
    const h1 = new SVF().setze(grenze, 0.6, rate), h2 = new SVF().setze(grenze * 1.5, 0.55, rate), glas = new SVF().setze(Math.min(rate * 0.4, 3100), 1.3, rate);
    const d1 = new SVF().setze(Math.max(f0 * 1.1, grenze * 0.38), 0.6, rate), d2 = new SVF().setze(Math.max(f0 * 1.4, grenze * 0.6), 0.55, rate);
    for (let i = 0; i < n; i++) {
      const a = hp1.schritt(H[i]).hoch, b = hp2.schritt(D[i]).hoch;
      H[i] = h2.schritt(h1.schritt(a).tief).tief + steg * 0.5 * glas.schritt(a).band + d2.schritt(d1.schritt(b).tief).tief;
    }
  }
  return fertig(HL, HR, st);
}
/**
 * Korpus und Saal, einmal für die ganze Spur: Luft- und Deckenresonanzen der Instrumente, Steghügel, Glanz als Tiefpass; danach die
 * ersten Rückwürfe eines Saals (links und rechts verschieden, gedämpft, über Kreuz): das rückt die Streicher vom Lautsprecher weg.
 */
function korpus([L, R], rate, w) {
  const g = 1 / w.groesse, mix = w.koerper / 100, sord = (w.daempfer ?? 0) / 100, saal = (w.saal ?? 0) / 100;
  const MODI = [[196, 2.6, 0.6], [278, 3.4, 0.9], [455, 4.2, 1], [560, 3.6, 0.7], [730, 3.2, 0.55], [1120, 2.6, 0.5], [1750, 2.2, 0.35], [2750, 1.5, 0.55 * (1 - 0.9 * sord)], [3600, 1.7, 0.35 * (1 - 0.9 * sord)]];
  for (const [s, v] of [[L, 1], [R, 1.06]]) {
    const modi = MODI.map(([f, q, a]) => [new SVF().setze(f * g * v, q, rate), a / q]);
    const hp = new SVF().setze(40, 0.7, rate), lp = new SVF().setze(w.glanz * (1 - 0.55 * sord), 0.6, rate);
    for (let i = 0; i < s.length; i++) {
      const x = s[i]; let b = 0;
      for (const [m, a] of modi) b += m.schritt(x).band * a;
      s[i] = lp.schritt(hp.schritt(x * (1 - 0.6 * mix) + b * mix * 1.3).hoch).tief;
    }
  }
  if (saal > 0) {
    // Rückwürfe: [ms, Stärke, über Kreuz]; jede Seite hört die andere Bühnenhälfte später und dumpfer
    const WEGE = [[[9.7, 0.42, 0], [16.3, 0.34, 1], [23.9, 0.3, 0], [34.1, 0.24, 1], [47.3, 0.19, 0], [63.7, 0.15, 1], [81.1, 0.11, 0]], [[11.9, 0.42, 0], [18.7, 0.34, 1], [27.1, 0.3, 0], [38.3, 0.24, 1], [52.9, 0.19, 0], [69.1, 0.15, 1], [88.7, 0.11, 0]]];
    const roh = [Float32Array.from(L), Float32Array.from(R)], n = L.length;
    [L, R].forEach((s, c) => {
      const lp = new SVF().setze(3800, 0.6, rate), wege = WEGE[c].map(([ms, a, x]) => [Math.round((ms / 1000) * rate), a, roh[x ? 1 - c : c]]);
      for (let i = 0; i < n; i++) {
        let r = 0;
        for (const [d2, a, q] of wege) if (i >= d2) r += q[i - d2] * a;
        s[i] = s[i] * (1 - 0.25 * saal) + lp.schritt(r).tief * saal * 0.85;
      }
    });
  }
  return [L, R];
}
const STREICHER = (std) => [
  P("pult", "Spielerinnen", "Ensemble", 1, 16, std.pult, "", { schritt: 1, hilfe: "wie viele denselben Ton streichen: 1 = solo, 3 = Kammer, 10 = Orchestergruppe" }),
  P("streuung", "Intonation", "Ensemble", 0, 25, std.streuung ?? 11, "Cent", { schritt: 0.5, hilfe: "wie verschieden die Spielerinnen greifen; daraus entsteht der Ensembleklang" }),
  P("einsatz", "Einsatz gestreut", "Ensemble", 0, 250, std.einsatz ?? 60, "ms", { hilfe: "die Spielerinnen setzen nicht ganz gleichzeitig ein" }),
  P("breite", "Breite", "Ensemble", 0, 100, std.breite ?? 90, "%", { hilfe: "die Spielerinnen sitzen nebeneinander" }),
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
  P("saal", "Saal", "Korpus", 0, 100, std.saal ?? 55, "%", { hilfe: "erste Rückwürfe eines Saals: rückt die Streicher nach hinten und macht sie breit" }),
];

const ensemble = {
  key: "ensemble", name: "Streicherfläche", rolle: "flaeche", pan: 0, pegel: -8,
  parameter: STREICHER({ pult: 10, ansatz: 300, hell: 40 }),
  varianten: [
    V("warm", "zehn Spielerinnen, weicher Ansatz, rund und dunkel", {}),
    V("tief", "Celli und Bässe: gross und dunkel, trägt von unten", { groesse: 2.05, hell: 36, pult: 7, vibrato: 9, ansatz: 380, glanz: 4800, streuung: 8, ab: 450 }),
    V("hell", "fester Bogen, klar und tragend", { hell: 68, steg: 50, ansatz: 140, glanz: 10500, groesse: 1.1, vibrato: 17 }),
    V("Kammer", "drei Spielerinnen, nah, jede einzeln zu hören", { pult: 3, streuung: 6, einsatz: 35, ansatz: 110, hell: 52, bogen: 34, breite: 45, vibrato: 19, koerper: 68, groesse: 1.2 }),
    V("Dämpfer", "con sordino: verhangen, sehr leise gedacht", { daempfer: 85, hell: 34, ansatz: 420, vibrato: 10, bogen: 16, glanz: 6000 }),
    V("Flautando", "am Griffbrett, leichter Bogen: flötig und luftig, fast ohne Vibrato", { steg: 0, hell: 22, bogen: 60, vibrato: 4, ansatz: 480, pult: 8, glanz: 6500, groesse: 1.05 }),
    V("am Steg", "sul ponticello: glasig, obertonreich, wenig Grundton", { steg: 100, hell: 74, bogen: 38, vibrato: 6, ansatz: 180, pult: 8, glanz: 12000, groesse: 1 }),
  ],
  rechne(w, rate, o) { return pult(w, rate, o); },
  nach(k, rate, w) { return korpus(k, rate, w); },
};

const tremolo = {
  key: "tremolo", name: "Streicher Tremolo", rolle: "flaeche", pan: 0, pegel: -9,
  parameter: [
    P("tremolo", "Tremolo", "Tremolo", 0, 100, 80, "%", { hilfe: "wie stark der Ton zwischen den Strichen einbricht" }),
    P("tremoloTempo", "Striche", "Tremolo", 6, 18, 12, "Hz", { schritt: 0.1, hilfe: "je Spielerin etwas anders: die Fläche flirrt, statt zu rattern" }),
    ...STREICHER({ pult: 10, ansatz: 180, hell: 48, vibrato: 3, einsatz: 40, ab: 220, bogen: 30 }),
  ],
  varianten: [
    V("dicht", "zehn Spielerinnen, flirrende Fläche", {}),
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
