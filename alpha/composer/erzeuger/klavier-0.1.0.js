// Klavier 0.1.0 (ornament.bienne, Phase 3, Schritt d) – akustisches und präpariertes Klavier aus eigener Synthese, keine Samples, kein
// fremder Code. Jede Note ist ein Chor aus zwei oder drei Saiten, gerechnet als Summe ihrer Teiltöne (modal):
//   Hammer      die Stärke bestimmt die Helligkeit: leise = weicher Filz, wenige Obertöne; laut = harter Kern, hell. Die Anschlagstelle
//               (etwa ein Achtel der Saite) schwächt die Teiltöne um den achten. Ein kurzer, tiefer Tastenstoss gehört dazu.
//   Saiten      zwei (Bass) oder drei Saiten je Ton, um Bruchteile eines Cents verstimmt: der Ton schwebt. Teiltöne liegen wegen der
//               Steifheit der Saite höher als ganzzahlig (f_n = n·f0·√(1 + B·n²)), B wächst nach oben.
//   Abklang     zweistufig: ein Sofortklang (Saiten schwingen gleichphasig, geben schnell an den Steg ab) und ein langer Nachklang
//               (gegenphasig, kaum Abgabe). Hohe Teiltöne klingen schneller ab, tiefe Töne länger.
//   Dämpfer     beim Loslassen fällt der Filz auf die Saite (hohe Teiltöne zuerst); über G6 gibt es keine Dämpfer.
//   Pedal       0–100: der Dämpfer bleibt (teilweise) oben, der Ton klingt aus; die Obertöne regen ungedämpfte Saiten an
//               (Mitschwingen, schwillt langsam an).
//   Resonanzboden  für die ganze Spur gemeinsam (in «nach»): Moden des Bodens und Gehäuses, Grösse verschiebt sie, Glanz begrenzt oben.
// Stimmen: akustisch (Flügel warm, Flügel hell, Pianino mit Filz, Upright) und praepariert (Schraube, Radiergummi, Papier, Münze,
// gemischt). Ein Präparat hängt an der Taste, nicht am Startwert: dieselbe Taste klingt immer gleich präpariert. Kein Rauschen, kein
// Knistern, keine Bitreduktion. Akkorde schlägt das Arrangement an: je Ton eine Note mit kleinem Versatz.
// Nach der Veröffentlichung nicht mehr verändern; neue Klänge in klavier-0.2.0.js.

import { zufall, hash, SVF, moden, spitze } from "./grund.js";

const P = (key, name, gruppe, min, max, std, einheit = "", mehr = {}) => ({ key, name, gruppe, min, max, std, einheit, ...mehr });
const V = (name, beschreibung, werte) => ({ name, beschreibung, werte });
const TAU = 2 * Math.PI;
const abk = (t60, rate) => Math.exp(-6.907755 / Math.max(1e-4, t60 * rate));
/** fester Wert 0–1 je Taste (und Teilton): Präparate hängen an der Taste */
const taste = (...teile) => hash("klavier", ...teile) / 4294967296;

/** hohe Töne sind am Klavier leiser als mittlere (kurze Saite, wenig Masse): bis −4 dB bei c⁗ */
const diskantPegel = (f) => 1 - 0.37 * Math.min(1, Math.max(0, (69 + 12 * Math.log2(f / 440) - 72) / 24));

function fertig(L, R, staerke, aus) {
  const m = spitze(L, R) || 1, g = (0.9 * Math.min(1.2, staerke)) / m, n = L.length;
  aus = Math.min(n, aus);
  for (let i = 0; i < n; i++) { L[i] *= g; R[i] *= g; }
  for (let i = 0; i < aus; i++) { const k = i / aus, e = k * k * (3 - 2 * k); L[n - 1 - i] *= e; R[n - 1 - i] *= e; }
  return [L, R];
}

/**
 * Ein gedämpfter Schwinger als rotierender Zeiger (zwei Multiplikationen je Achse statt Math.sin): Amplitude a, Abklingzeit t60 bis
 * «ende», danach t60ab (Dämpfer). Beginnt bei null (Sinus), bricht ab, sobald er unter «schwelle» (Amplitude) gefallen ist.
 */
function schwinger(L, R, rate, f, a, t60, t60ab, ende, gL, gR, schwelle, gleit = 0) {
  if (!a || !(f > 0) || f >= rate * 0.45) return;
  // gleit: Tonhöhe zu Beginn um diesen Bruchteil höher (Saitenspannung nach hartem Anschlag), fällt in ~60 ms zurück
  const w = (TAU * f) / rate, r2 = abk(Math.min(t60, t60ab), rate), n = L.length, gk = Math.exp(-64 / (0.06 * rate));
  let c = Math.cos(w * (1 + gleit)), s = Math.sin(w * (1 + gleit)), g = gleit;
  let r = abk(t60, rate), re = a, im = 0;
  const s2 = schwelle * schwelle;
  for (let i = 0; i < n; i++) {
    if (i === ende) r = r2;
    if (g && (i & 63) === 0 && i) { g *= gk; if (Math.abs(g) < 1e-6) g = 0; c = Math.cos(w * (1 + g)); s = Math.sin(w * (1 + g)); }
    const x = (re * c - im * s) * r; im = (re * s + im * c) * r; re = x;
    L[i] += im * gL; R[i] += im * gR;
    if ((i & 511) === 0 && re * re + im * im < s2) break;
  }
}

/**
 * Die Saiten einer Taste. o: { frequenz, dauer, staerke, seed }. prep (präpariert): { hart, teilton(k, t), danach(L, R, rate, info) }.
 * Gibt { L, R } ungeformt (vor «fertig») und «gekappt», wenn der Ausklang vor seinem natürlichen Ende abgeschnitten wurde.
 */
function saiten(w, rate, o, prep = null) {
  const f0 = o.frequenz, dauer = Math.max(0.02, o.dauer ?? 1), st = Math.max(0.05, Math.min(1.1, o.staerke ?? 0.8)), rnd = zufall(o.seed ?? 1);
  const midi = 69 + 12 * Math.log2(f0 / 440);
  // Hammer: Filzhärte, Moderator (Filzstreifen davor), Stärke → Grenzfrequenz der Anregung und Kontaktdauer
  const hart = (w.haerte / 100) * (1 - 0.8 * (w.moderator / 100)) * (prep?.hart ?? 1);
  const hell = hart * (0.25 + 0.75 * st ** 1.3);
  const fc = 300 * 2 ** (hell * 5) + f0 * (1 + 5 * hell), kontakt = 0.0007 + 0.0032 * (1 - hell) + 0.002 * (w.moderator / 100);
  // Steifheit, Abklang, Dämpfer
  // im Diskant sind die Saiten kurz und steif: dort wächst B schneller (bei c⁗ etwa 0,007)
  const B = (w.steif / 100) * 0.00032 * 2 ** ((midi - 48) / 13 + Math.max(0, midi - 72) / 24);
  const lage = Math.min(2.2, Math.max(0.09, 2 ** (-(midi - 60) / 16)));
  const t60lang = Math.min(24, w.nachklang * lage), anteilSofort = w.zweistufig / 100, pedal = w.pedal / 100;
  const ohneDaempfer = midi >= 91, tDaempfer = w.daempfer / 1000;
  const nachEnde = ohneDaempfer ? t60lang : tDaempfer * (1 - pedal) + t60lang * pedal;
  const laenge = Math.min(dauer + 1.25 * nachEnde + 0.04, 1.3 * t60lang + 0.05, prep?.maxLaenge ?? 16, dauer + 10);
  const n = Math.max(Math.round(0.05 * rate), Math.ceil(laenge * rate)), ende = Math.min(n, Math.round(dauer * rate));
  const L = new Float32Array(n), R = new Float32Array(n);
  // Stereo: tiefe Saiten etwas links, hohe rechts (aus Sicht der Spielerin); die Saiten eines Chors liegen nebeneinander
  const breite = w.breite / 100, pan = Math.max(-1, Math.min(1, (midi - 64) / 36)) * 0.4 * breite;
  const chor = midi < 38 ? 2 : 3, sch = w.schweben;
  const verstimmt = chor === 2 ? [0, sch * (0.55 + 0.3 * rnd())] : [0, -sch * (0.45 + 0.25 * rnd()), sch * (0.4 + 0.3 * rnd())];
  const lage3 = chor === 2 ? [0, 0.5] : [0, -0.6, 0.6];
  const fmax = Math.min(rate * 0.45, 15500), N = Math.min(52, Math.floor(fmax / f0)), stelle = 0.117 + 0.012 * taste(Math.round(midi), "stelle");
  const info = { f0, midi, st, dauer, ende, n, rate, B, t60lang, pedal };
  let summeA = 0;
  // harter Anschlag dehnt die Saite: der Ton beginnt bis ~3 Cent zu hoch (tiefe Saiten mehr)
  const gleit = 0.0018 * st ** 2 * hart * Math.min(1.5, lage);
  // unhörbar: 80 dB unter dem stärksten Teilton (der Ausklang endet dort, wo man ihn nicht mehr hört)
  const schwelle = 1e-4 / (1 + (f0 / fc) ** 2);
  for (let k = 1; k <= N; k++) {
    let t = { f: k * f0 * Math.sqrt(1 + B * k * k), a: 0, tl: 0, tk: 0, verstimmt: 1 };
    if (t.f > fmax) break;
    // Hammer: Anschlagstelle (Kamm, nie ganz null: der Hammer ist breit), Neigung 1/n, weicher Tiefpass aus der Härte
    t.a = ((0.22 + 0.78 * Math.abs(Math.sin(Math.PI * k * stelle))) / k ** 0.7) / (1 + (t.f / fc) ** 2);
    // Verluste in Saite und Luft wachsen mit f²: hohe Teiltöne sind nach Sekundenbruchteilen weg (sonst klingt es nach Orgel)
    t.tl = 1 / (1 / t60lang + (t.f / 3000) ** 2);
    t.tk = Math.max(0.03, t.tl * (0.12 + 0.3 * Math.min(1, Math.max(0, (midi - 72) / 24))));
    if (prep?.teilton) { t = prep.teilton(k, t, info); if (!t) continue; }
    if (t.a < 1e-5 || t.f > fmax) continue;
    summeA += t.a;
    const trel = ohneDaempfer ? t.tl : (tDaempfer / (1 + t.f / 2600)) * (1 - pedal) + t.tl * pedal;
    // der Nachklang trägt fast nur die tiefen Teiltöne; der Rest gehört dem Sofortklang
    const nachA = (t.a * (1 - anteilSofort) * 0.7) / (1 + 0.4 * (k - 1));
    for (let j = 0; j < chor; j++) {
      // j = 0: der Sofortklang (alle Saiten gleichphasig), j ≥ 1: der lange Nachklang der verstimmten Saiten. Jede Saite schwebt je
      // Teilton etwas anders (sonst wirkt das Schweben wie ein Chorus-Effekt) und klingt etwas anders lang.
      const a = j === 0 ? t.a - nachA : (nachA / (chor - 1)) * (0.8 + 0.4 * taste(Math.round(midi), "sa", j, k));
      const cent = j === 0 ? 0 : verstimmt[j] * (0.6 + 0.8 * taste(Math.round(midi), "v", j, k)) + (taste(Math.round(midi), "w", j, k) - 0.5) * 0.3 * sch;
      const f = t.f * 2 ** ((cent * t.verstimmt) / 1200), x = lage3[j] * breite * 0.45, tl = t.tl * (0.85 + 0.3 * taste(Math.round(midi), "tl", j, k));
      schwinger(L, R, rate, f, a, j === 0 ? t.tk : tl, j === 0 ? Math.min(t.tk, trel) : Math.min(tl, trel), ende, (1 - pan) * (1 + x), (1 + pan) * (1 - x), schwelle, gleit);
    }
    // Mitschwingen: mit Pedal regen die tiefen Teiltöne ungedämpfte Saiten an (Zeiger +A lang, −A kurz: schwillt in ~50 ms an)
    if (pedal > 0 && k <= 4) {
      const fs = t.f * (1 + (taste(Math.round(midi), "mit", k) - 0.5) * 0.0011), A = t.a * 0.06 * pedal;
      schwinger(L, R, rate, fs, A, t.tl * 1.4, t.tl * 1.4, n, 1 - 0.5 * breite * 0.3, 1 + 0.5 * breite * 0.3, schwelle);
      schwinger(L, R, rate, fs, -A, 0.11, 0.11, n, 1 - 0.5 * breite * 0.3, 1 + 0.5 * breite * 0.3, schwelle);
    }
  }
  // Anschlag: Tastenstoss, Hammerkopf und der Schlag in Steg und Boden, als dichte Folge kurzer Moden (kein Rauschen). Oben im
  // Diskant ist dieser Schlag ein grosser Teil des Tons: ohne ihn klingen hohe Töne wie Flöte oder Orgel.
  const stoss = new Float32Array(Math.min(n, Math.round(0.12 * rate))), km = Math.round(midi);
  const schlag = summeA * st ** 1.5 * (0.5 + 0.8 * hell) * (1 + Math.max(0, (midi - 60) / 20)) * (1 - 0.5 * (w.moderator / 100));
  const KNOCK = [[72, 0.9, 0.05], [118, 0.6, 0.045], [176, 0.55, 0.04], [262, 0.5, 0.034], [395, 0.42, 0.028], [590, 0.34, 0.022], [880, 0.26, 0.018], [1310, 0.2, 0.014], [1960, 0.14, 0.011], [2900, 0.09, 0.009]];
  moden(stoss, rate, KNOCK.map(([f, a, t60], j) => ({ f: f * (0.92 + 0.16 * taste(km, "knock", j)), a: a * 0.045 * schlag * (j > 4 ? 0.4 + hell : 1), t60, phase: TAU * taste(km, "kp", j) })), { anschlag: 0.0008 + 0.0015 * (1 - hell) });
  // Diskant: der Hammer trifft eine kurze, harte Saite; ein heller, sehr kurzer Tick (Holz und Filzkern) gehört zum Ton
  const disk = Math.min(1, Math.max(0, (midi - 70) / 20));
  if (disk > 0) moden(stoss, rate, [[3900, 0.5, 0.007], [5300, 0.38, 0.006], [7100, 0.25, 0.005], [2600, 0.45, 0.01]].map(([f, a, t60], j) => ({ f: f * (0.94 + 0.12 * taste(km, "tick", j)), a: a * 0.05 * schlag * disk * (0.5 + hell), t60, phase: TAU * taste(km, "tp", j) })), { anschlag: 0.00025 });
  for (let i = 0; i < stoss.length; i++) { L[i] += stoss[i]; R[i] += stoss[i]; }
  // Dämpfer fällt: ein leiser, tiefer Filzton
  if (!ohneDaempfer && pedal < 0.6 && ende < n - Math.round(0.08 * rate)) {
    const d = new Float32Array(Math.round(0.08 * rate));
    moden(d, rate, [{ f: 95, a: 0.008 * summeA * (1 - pedal), t60: 0.04 }], { anschlag: 0.004 });
    for (let i = 0; i < d.length; i++) { L[ende + i] += d[i]; R[ende + i] += d[i]; }
  }
  // Anschlag rund: der Hammer liegt «kontakt» Sekunden an der Saite
  const auf = Math.max(1, Math.round(kontakt * rate));
  for (let i = 0; i < auf && i < n; i++) { const e = 0.5 - 0.5 * Math.cos((Math.PI * i) / auf); L[i] *= e; R[i] *= e; }
  if (prep?.danach) prep.danach(L, R, rate, info, rnd);
  return { L, R, gekappt: laenge < dauer + 1.25 * nachEnde };
}

/** Resonanzboden und Gehäuse, einmal für die ganze Spur: Moden (Grösse verschiebt sie), Hochpass, Glanz als Tiefpass */
function resonanzboden([L, R], rate, w) {
  const g = 1 / w.groesse, mix = w.koerper / 100;
  const MODI = [[88, 2.2, 0.9], [163, 2.8, 1], [281, 3, 0.85], [452, 2.8, 0.7], [747, 2.4, 0.55], [1290, 2, 0.4], [2300, 1.6, 0.25]];
  for (const [s, v] of [[L, 1], [R, 1.045]]) {
    const modi = MODI.map(([f, q, a]) => [new SVF().setze(f * g * v, q, rate), a / q]);
    const hp = new SVF().setze(30, 0.7, rate), lp = new SVF().setze(w.glanz, 0.6, rate);
    for (let i = 0; i < s.length; i++) {
      const x = s[i]; let b = 0;
      for (const [m, a] of modi) b += m.schritt(x).band * a;
      s[i] = lp.schritt(hp.schritt(x * (1 - 0.3 * mix) + b * mix * 1.1).hoch).tief;
    }
  }
  return [L, R];
}

const KLAVIER = (std) => [
  P("haerte", "Hammer", "Anschlag", 0, 100, std.haerte, "%", { hilfe: "Filz weich (dunkel) bis hart (hell); leise Töne sind immer weicher" }),
  P("moderator", "Moderator", "Anschlag", 0, 100, std.moderator ?? 0, "%", { hilfe: "Filzstreifen zwischen Hammer und Saite (Pianino): gedämpft, intim" }),
  P("steif", "Saitensteifheit", "Saiten", 0, 300, std.steif ?? 100, "%", { hilfe: "Teiltöne höher als ganzzahlig; kurze Saiten (Upright) sind steifer" }),
  P("schweben", "Schweben", "Saiten", 0, 5, std.schweben ?? 1.1, "Cent", { schritt: 0.1, hilfe: "Verstimmung der zwei oder drei Saiten eines Tons" }),
  P("nachklang", "Nachklang", "Abklang", 1.5, 30, std.nachklang, "s", { skala: "log", hilfe: "langer Nachklang beim c′ (tiefer länger, höher kürzer)" }),
  P("zweistufig", "Sofortklang", "Abklang", 20, 92, std.zweistufig ?? 70, "%", { hilfe: "Anteil des schnell abklingenden ersten Teils; der Rest klingt lange nach" }),
  P("pedal", "Pedal", "Abklang", 0, 100, std.pedal ?? 0, "%", { hilfe: "Dämpfer oben: längeres Ausklingen, andere Saiten schwingen mit" }),
  P("daempfer", "Dämpfer", "Abklang", 40, 1000, std.daempfer ?? 180, "ms", { skala: "log", hilfe: "wie schnell der Filz die Saite nach dem Loslassen stoppt" }),
  P("breite", "Breite", "Raum", 0, 100, std.breite ?? 60, "%", { hilfe: "tiefe Saiten links, hohe rechts; die Saiten eines Tons nebeneinander" }),
  P("koerper", "Resonanzboden", "Raum", 0, 100, std.koerper ?? 50, "%"),
  P("groesse", "Grösse", "Raum", 0.6, 1.4, std.groesse ?? 1, "", { schritt: 0.01, hilfe: "klein (Pianino) bis gross (Konzertflügel): verschiebt die Moden des Bodens" }),
  P("glanz", "Glanz", "Raum", 3000, 16000, std.glanz ?? 11000, "Hz", { skala: "log" }),
];

const akustisch = {
  key: "akustisch", name: "Klavier akustisch", rolle: "tasten", pan: 0, pegel: -4,
  parameter: KLAVIER({ haerte: 40, nachklang: 12, groesse: 1.15, glanz: 9500, koerper: 55 }),
  varianten: [
    V("Flügel warm", "weicher Hammer, langer Nachklang, grosser Boden", {}),
    V("Flügel hell", "harter Hammer, klar und brillant", { haerte: 78, steif: 80, schweben: 0.8, nachklang: 11, zweistufig: 76, glanz: 14500, koerper: 45 }),
    V("Pianino Filz", "Moderator: Filz vor den Hämmern, gedämpft und nah", { moderator: 80, haerte: 42, steif: 140, schweben: 1.6, nachklang: 6, groesse: 0.72, glanz: 5600, koerper: 62, daempfer: 140 }),
    V("Upright", "kurze, steife Saiten, enger Kasten, mehr Schweben", { haerte: 55, steif: 175, schweben: 2, nachklang: 7, zweistufig: 74, groesse: 0.68, koerper: 66, glanz: 10000 }),
  ],
  rechne(w, rate, o) { const s = saiten(w, rate, o); return fertig(s.L, s.R, (o.staerke ?? 0.8) * diskantPegel(o.frequenz), s.gekappt ? Math.round(0.25 * rate) : 192); },
  nach(k, rate, w) { return resonanzboden(k, rate, w); },
};

// ---------- präpariertes Klavier ----------
// Je Präparat eine Änderung der Teiltöne (teilton) und ein eigener Klang danach (danach). menge: wie stark das Präparat wirkt.
const PRAEPARATE = {
  // Schraube oder Bolzen zwischen den Saiten: die Masse verschiebt die Teiltöne unregelmässig (inharmonisch, gongartig), der Grundton
  // wird schwächer, die Schraube klingt selbst mit (hohe, lange Metallmoden)
  schraube: (m) => ({
    teilton(k, t, i) {
      const e = (taste(Math.round(i.midi), "schraube", k) - 0.5) * 2 * 0.06 * m;
      return { ...t, f: t.f * (1 + e * Math.min(1, k / 2)), a: t.a * (k === 1 ? 1 - 0.65 * m : 1 + 0.4 * m * taste(Math.round(i.midi), "sa", k)), tl: t.tl * (0.75 + 0.35 * taste(Math.round(i.midi), "st", k)), verstimmt: 1 + 5 * m };
    },
    danach(L, R, rate, i) {
      // Metall der Schraube: kurz und leise, sonst klingt es nach Synthie-Glocke
      const fb = 1500 + 2300 * taste(Math.round(i.midi), "bolzen"), s = new Float32Array(Math.min(L.length, Math.round(0.8 * rate))), a = 0.13 * m;
      moden(s, rate, [{ f: fb * 0.47, a: a * 0.7, t60: 0.5 }, { f: fb, a, t60: 0.4 }, { f: fb * 2.43, a: a * 0.45, t60: 0.25 }, { f: fb * 3.91, a: a * 0.25, t60: 0.15 }], { anschlag: 0.0004 });
      const pk = spitze(L) || 1;
      for (let j = 0; j < s.length; j++) { L[j] += s[j] * pk * 0.9; R[j] += s[j] * pk * 1.05; }
    },
  }),
  // Radiergummi oder Filz zwischen den Saiten: kurzer, dumpfer Schlag, aber mit Tonhöhe; Teiltöne an der Klemmstelle fallen weg
  radier: (m) => ({
    hart: 1 - 0.4 * m, maxLaenge: 2.5,
    teilton(k, t) {
      const tl = Math.min(t.tl, 0.2 + 0.7 * (1 - m)) / (1 + 0.45 * k * m);
      return { ...t, f: t.f * (1 - 0.004 * m), a: t.a * (1 - m + m * (0.15 + 0.85 * Math.abs(Math.sin(Math.PI * k * 0.27)))) / (1 + 0.25 * m * (k - 1)), tl, tk: Math.max(0.02, tl * 0.35) };
    },
    danach(L, R, rate, i) {
      const s = new Float32Array(Math.min(L.length, Math.round(0.4 * rate))), pk = spitze(L) || 1;
      moden(s, rate, [{ f: i.f0, a: 0.5 * m, t60: 0.16 }, { f: i.f0 * 2.01, a: 0.15 * m, t60: 0.09 }, { f: 130, a: 0.25 * m, t60: 0.06 }], { anschlag: 0.003 });
      for (let j = 0; j < s.length; j++) { L[j] += s[j] * pk; R[j] += s[j] * pk; }
    },
  }),
  // Papier zwischen den Saiten: solange die Saite weit genug schwingt, schlägt sie ans Papier – ein Schnarren, das mit dem Ton leiser wird
  papier: (m) => ({
    teilton(k, t) { return { ...t, tl: t.tl * 0.5, tk: t.tk * 0.7 }; },
    danach(L, R, rate) {
      const n = L.length, pk = spitze(L) || 1, th = pk * (0.42 - 0.3 * m);
      const hp = new SVF().setze(900, 0.7, rate), modi = [[1350, 2.5], [2900, 3], [4700, 2.5]].map(([f, q]) => [new SVF().setze(f, q, rate), 1 / q]);
      let d = 0;
      for (let i = 0; i < n; i++) {
        const x = L[i], b = x > th ? x - th : x < -th ? x + th : 0, h = hp.schritt(b).hoch;
        let y = 0; for (const [f, a] of modi) y += f.schritt(h).band * a;
        const z = (h * 0.6 + y * 1.6) * 2.2 * m;
        L[i] += z; R[i] += d; d = z;   // rechts um einen Abtastwert versetzt: etwas breiter
      }
    },
  }),
  // Münze auf den Saiten: sie springt, erst in weiten, dann in immer kürzeren Abständen, und klirrt jedes Mal (hohe Moden einer Scheibe)
  muenze: (m) => ({
    teilton(k, t) { return { ...t, tl: t.tl * 0.8 }; },
    danach(L, R, rate, i, rnd) {
      const fm = 4300 + 2600 * taste(Math.round(i.midi), "muenze"), pk = spitze(L) || 1, s = new Float32Array(L.length);
      let t = 0.006, abstand = 0.028 + 0.05 * i.st, a = 0.5 * m * (0.5 + 0.5 * i.st);
      for (let k = 0; k < 32 && abstand > 0.003 && t < s.length / rate - 0.3; k++) {
        moden(s, rate, [{ f: fm, a, t60: 0.32 }, { f: fm * 1.59, a: a * 0.6, t60: 0.24 }, { f: fm * 2.14, a: a * 0.4, t60: 0.2 }, { f: fm * 0.61, a: a * 0.35, t60: 0.28 }], { anschlag: 0.00012, start: Math.round(t * rate) });
        t += abstand; abstand *= 0.8 + 0.06 * rnd(); a *= 0.8;
      }
      for (let j = 0; j < s.length; j++) { L[j] += s[j] * pk * 1.08; R[j] += s[j] * pk * 0.92; }
    },
  }),
};
const ARTEN = ["schraube", "radier", "papier", "muenze"];

const praepariert = {
  key: "praepariert", name: "Klavier präpariert", rolle: "tasten", pan: 0, pegel: -4,
  parameter: [
    { key: "praeparat", name: "Präparat", gruppe: "Präparat", std: "schraube",
      wahl: [{ wert: "schraube", name: "Schraube/Bolzen (metallisch)" }, { wert: "radier", name: "Radiergummi/Filz (dumpf)" }, { wert: "papier", name: "Papier (Schnarren)" }, { wert: "muenze", name: "Münze (Klirren)" }, { wert: "gemischt", name: "gemischt (je Taste eines)" }] },
    P("menge", "Stärke des Präparats", "Präparat", 0, 100, 75, "%"),
    P("anteil", "präparierte Tasten", "Präparat", 0, 100, 100, "%", { hilfe: "die übrigen Tasten klingen normal; welche, hängt an der Taste" }),
    ...KLAVIER({ haerte: 55, nachklang: 9, schweben: 1.6, koerper: 50, glanz: 12000 }),
  ],
  varianten: [
    V("Schraube", "Bolzen zwischen den Saiten: metallisch, gongartig, inharmonisch", {}),
    V("Radiergummi", "Gummi und Filz: kurzer, dumpfer Schlag mit Tonhöhe", { praeparat: "radier", menge: 80 }),
    V("Papier", "Papier zwischen den Saiten: schnarrt, solange die Saite laut schwingt", { praeparat: "papier", menge: 70 }),
    V("Münze", "Münze auf den Saiten: springt und klirrt", { praeparat: "muenze", menge: 70 }),
    V("gemischt", "je Taste ein anderes Präparat, ein Teil der Tasten frei", { praeparat: "gemischt", anteil: 75 }),
  ],
  rechne(w, rate, o) {
    const midi = Math.round(69 + 12 * Math.log2(o.frequenz / 440)), m = w.menge / 100;
    const frei = taste(midi, "anteil") * 100 >= w.anteil || m <= 0;
    const art = w.praeparat === "gemischt" ? ARTEN[Math.floor(taste(midi, "art") * 4) % 4] : w.praeparat;
    const s = saiten(w, rate, o, frei ? null : (PRAEPARATE[art] ?? PRAEPARATE.schraube)(m));
    return fertig(s.L, s.R, (o.staerke ?? 0.8) * diskantPegel(o.frequenz), s.gekappt ? Math.round(0.2 * rate) : 192);
  },
  nach(k, rate, w) { return resonanzboden(k, rate, w); },
};

export default {
  id: "klavier", version: "0.1.0", name: "Klavier", melodisch: true,
  beschreibung: "Klavier aus eigener Synthese (Saiten als Teiltöne, Hammer, Dämpfer, Pedal, Resonanzboden): akustisch und präpariert.",
  stimmen: { akustisch, praepariert },
};
