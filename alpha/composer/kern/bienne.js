// ornament.bienne 0.1.0 – Stilprofil (Christians Auftrag vom 10. November 2026, Plan und Urteile in BIENNE.md). Instrumentale Stücke
// aus Harmonik (kern/harmonik.js), Metrum (kern/metrum.js), Verzahnung (kern/verzahnung.js) und den Instrumenten der Phase 3. Alle
// Klänge sind synthetisch. Die Regeln sind ein eigener Entwurf; es wird nichts nachgebaut.
//
// planen() macht aus einem Startwert einen ganzen Track der Ausprägung «Schichtung»: eine Stimme beginnt allein, weitere Stimmen
// greifen nach und nach in sie ein, eine Lichtung nimmt fast alles weg, danach verdichtet es sich bis zum Gipfel und baut wieder ab.
// Das Ergebnis ist ein aufgelöstes Modell (Abschnitte, Klänge, alle Noten jeder Spur in Takten); gerechnet wird es wie jede erzeugte
// Spur mit spurRechnen(). Urteile sind Gewichte, keine Filter: was «gut» war, kommt häufiger, «geht» seltener, Ungehörtes selten,
// «weg» nie von selbst. Die Tabellen unten sind diese Gewichte.

import { zufall, hash } from "../erzeuger/grund.js";
import { stimmeVon } from "../erzeuger/register.js";
import * as H from "./harmonik.js";
import { taktartLesen, schritte, gruppenAnfaenge, taktSek } from "./metrum.js";
import { verteilen, toeneGeben } from "./verzahnung.js";
import { echosPlanen } from "./echos.js";

export const PROFIL = Object.freeze({ id: "ornament.bienne", schema: "0.1.0", name: "ornament.bienne", gruppe: "ornament" });
export const AUSPRAEGUNGEN = Object.freeze({
  schichtung: { name: "Schichtung", fertig: true, hilfe: "eine Stimme beginnt, weitere greifen ein, Lichtung, Verdichtung, Gipfel, Abbau" },
});
/** Makros 0–100 mit ihrer Wirkung */
export const MAKROS = Object.freeze({
  dichte: { name: "Dichte", std: 50, wirkung: "Schläge je Zyklus in den verzahnten Stimmen (Faktor 0,6–1,4)" },
  eigen: { name: "Eigenständigkeit", std: 50, wirkung: "Stimmen behalten ihre Zelle auch bei einem Zusammenfall (Verteiler)" },
  zusammen: { name: "Zusammengehörigkeit", std: 65, wirkung: "Stimmen weichen einander aus, füllen Lücken und betonen gemeinsam (Verteiler)" },
  bruch: { name: "Harmonischer Bruch", std: 30, wirkung: "glatte Stimmführung (0) bis Sprünge, geliehene Klänge und Medianten (100)" },
  wiederkehr: { name: "Wiederkehr", std: 60, wirkung: "Anteil wörtlicher Aussagen der harmonischen Grundidee" },
  raum: { name: "Raum", std: 50, wirkung: "Hallanteil aller Spuren (Faktor 0,5–1,5)" },
  echo: { name: "Echo", std: 45, wirkung: "Anteil des Bandechos auf der Melodie (0–70 %)" },
});

const K = "klavier@0.1.0", G = "gitarre@0.1.0", L = "lead@0.1.0", B = "bass@0.2.0", D = "drums@0.2.0", S = "streicher@0.1.0";
/** Taktarten mit Gewicht (Urteil 11.11.: gut 4/4, 7/8, 12/8, 11/8; geht 5/4, 6/8) und Tempobereich */
export const TAKTARTEN = Object.freeze([
  { t: "4/4", g: 20, bpm: [80, 104] }, { t: "7/8", g: 20, bpm: [100, 124] }, { t: "12/8", g: 20, bpm: [66, 84] }, { t: "11/8", g: 20, bpm: [88, 108] },
  { t: "5/4", g: 8, bpm: [68, 88] }, { t: "6/8", g: 8, bpm: [78, 98] },
]);
/** verzahnte Stimmen, je Klangfarbe eine (Urteil 1.12.: verschiedene Farben statt zweier gleicher Gitarren) */
export const VERZAHNT = Object.freeze({
  tasten: [
    { name: "Flügel warm", e: [K, "akustisch", "Flügel warm"], g: 16, lage: [55, 79], lang: 0.95, hoechstens: 0.7, pegel: -5 },
    { name: "Upright", e: [K, "akustisch", "Upright"], g: 14, lage: [55, 79], lang: 0.9, hoechstens: 0.5, pegel: -5 },
    { name: "Flügel hell", e: [K, "akustisch", "Flügel hell"], g: 10, lage: [55, 77], lang: 0.9, hoechstens: 0.6, pegel: -6 },
    { name: "Pianino Filz", e: [K, "akustisch", "Pianino Filz"], g: 6, lage: [48, 71], lang: 0.9, hoechstens: 0.5, pegel: -4 },   // hohe Lage «synthie fiepsig»
    { name: "präpariert Schraube", e: [K, "praepariert", "Schraube"], g: 3, lage: [48, 72], lang: 0.8, hoechstens: 0.4, pegel: -6 },
  ],
  saite: [
    { name: "Gitarre gedämpft", e: [G, "clean", "gedämpft"], g: 14, lage: [50, 69], lang: 0.7, hoechstens: 0.2, pegel: -4 },
    { name: "Gitarre Hals rund", e: [G, "clean", "Hals rund"], g: 8, lage: [50, 69], lang: 0.9, hoechstens: 0.5, pegel: -6 },
    { name: "Gitarre Stahl", e: [G, "akustisch", "offen"], g: 3, lage: [50, 69], lang: 0.9, hoechstens: 0.5, pegel: -6 },
  ],
  linie: [
    { name: "Lead rau", e: [L, "dunkel", "rau"], g: 14, lage: [43, 60], lang: 0.8, hoechstens: 0.3, pegel: -7 },
    { name: "Lead hohl", e: [L, "dunkel", "hohl"], g: 14, lage: [60, 79], lang: 0.8, hoechstens: 0.3, pegel: -8 },
  ],
});
export const BAESSE = Object.freeze([
  { name: "Muted Schaumstoff", e: [B, "gedaempft", "Schaumstoff"], g: 20 }, { name: "Muted Filz tief", e: [B, "gedaempft", "Filz tief"], g: 20 },
  { name: "Fretless", e: [B, "ebass", "Fretless"], g: 20 }, { name: "verzerrt angeraut", e: [B, "verzerrt", "angeraut"], g: 8 },
  { name: "Muted Handballen", e: [B, "gedaempft", "Handballen"], g: 4 },
]);
export const TROMMELN = Object.freeze([
  { name: "Cross-Stick Holz", e: [D, "kreuz", "Holz"], g: 20, art: "kreuz" }, { name: "Snare hoch mit Ghosts", e: [D, "fell", "hoch"], g: 20, art: "ghost" },
  { name: "Snare trocken", e: [D, "fell", "trocken"], g: 8, art: "ghost" }, { name: "Besen Jazz", e: [D, "besen", "Jazz"], g: 8, art: "ghost" },
  { name: "Besen hell", e: [D, "besen", "hell"], g: 8, art: "ghost" },
]);
/** Drumset (seit Runde 2, Urteil 1.12.: «wieso keine drums, kein zug nach vorn?»): Kick und Becken zur Snare oder zum Cross-Stick */
export const KICKS = Object.freeze([{ name: "Pop", e: [D, "kick", "Pop"], g: 14 }, { name: "Boom Bap", e: [D, "kick", "Boom Bap"], g: 8 }, { name: "Minimal", e: [D, "kick", "Minimal"], g: 6 }]);
export const BECKEN = Object.freeze([{ name: "Hi-Hat fein", e: [D, "hat", "fein"], g: 16 }, { name: "Hi-Hat staubig", e: [D, "hat", "staubig"], g: 6 }, { name: "Ride Jazz", e: [D, "ride", "Jazz"], g: 8 }, { name: "Ride dunkel", e: [D, "ride", "dunkel"], g: 5 }]);
/** Melodiestimmen (Urteil 1.12.: gut hohl, singend, rau, Glas; geht Röhre) mit Spielweise */
export const MELODIEN = Object.freeze([
  { name: "hohl", e: [L, "dunkel", "hohl"], g: 15, lage: [60, 81], dichte: 0.8, sprung: 0.25, gebunden: 0.3, lang: 0.1, antwort: "fern" },
  { name: "singend", e: [L, "bogen", "singend"], g: 18, lage: [62, 84], dichte: 0.4, sprung: 0.35, gebunden: 0.85, lang: 0.55, antwort: "Glas" },
  { name: "rau", e: [L, "dunkel", "rau"], g: 14, lage: [48, 67], dichte: 0.75, sprung: 0.3, gebunden: 0.25, lang: 0.05, riff: true, antwort: "fern" },
  { name: "Glas", e: [L, "bogen", "Glas"], g: 16, lage: [67, 88], dichte: 0.35, sprung: 0.3, gebunden: 0.7, lang: 0.5, antwort: "singend" },
  { name: "Röhre", e: [L, "dunkel", "Röhre"], g: 8, lage: [57, 76], dichte: 0.6, sprung: 0.18, gebunden: 0.6, lang: 0.3, antwort: "fern" },
]);
/** oberste Streicherschicht am Gipfel */
export const OBEN = Object.freeze([{ name: "Tremolo dicht", e: [S, "tremolo", "dicht"], g: 12 }, { name: "Flautando", e: [S, "ensemble", "Flautando"], g: 8 }, { name: "Dämpfer", e: [S, "ensemble", "Dämpfer"], g: 8 }]);

/** Form «Schichtung»: Anteil an der Länge, Spannungskurve der Harmonik, Lautstärke, wer spielt */
export const SCHICHTUNG = Object.freeze([
  { typ: "keim", name: "Keim", anteil: 1, kurve: "haelt", hoehe: 0.35, laut: 0.8, stimmen: 1 },
  { typ: "zweite", name: "Zweite Schicht", anteil: 1.5, kurve: "steigt", hoehe: 0.45, laut: 0.85, stimmen: 2 },
  { typ: "dritte", name: "Dritte Schicht", anteil: 2, kurve: "steigt", hoehe: 0.6, laut: 0.92, stimmen: 3, bassVerzahnt: true, drums: true, melodie: 0 },
  { typ: "lichtung", name: "Lichtung", anteil: 1, kurve: "offen", hoehe: 0.45, laut: 0.75, stimmen: 0 },
  { typ: "verdichtung", name: "Verdichtung", anteil: 2, kurve: "steigt", hoehe: 0.7, laut: 0.98, stimmen: 3, bassVerzahnt: true, drums: true, melodie: 2, eigen: 15 },
  { typ: "gipfel", name: "Gipfel", anteil: 2, kurve: "plateau", hoehe: 0.8, laut: 1, stimmen: 3, bassVerzahnt: true, drums: true, melodie: 4, hoch: true, eigen: -10, zusammen: 20 },
  { typ: "abbau", name: "Abbau", anteil: 1.5, kurve: "faellt", hoehe: 0.4, laut: 0.8, stimmen: 2 },
]);
export const AUSKLANG = 2;   // Takte nach dem Ende für ausklingende Räume

const waehle = (rnd, liste) => { const s = liste.reduce((a, x) => a + x.g, 0); let r = rnd() * s; for (const x of liste) { r -= x.g; if (r < 0) return x; } return liste.at(-1); };
const werteVon = (e) => { const st = stimmeVon(e[0], e[1]), v = st.varianten.find((x) => x.name === e[2]) ?? st.varianten[0]; return { ...v.werte }; };
const klemme = (x, a, b) => Math.max(a, Math.min(b, x));

/** Abschnitte der Schichtung für eine Zahl von Takten (Längen in Vielfachen von vier, bei kurzen Tracks von zwei) */
export function abschnitteFuer(takte) {
  const u = takte >= 40 ? 4 : 2, summe = SCHICHTUNG.reduce((a, s) => a + s.anteil, 0), lang = SCHICHTUNG.map((s) => Math.max(u, Math.round(((s.anteil / summe) * takte) / u) * u));
  const gross = [5, 4, 2, 6, 1];   // Unterschied zum Ziel zuerst am Gipfel, dann Verdichtung, Dritte Schicht …
  for (let k = 0, d = takte - lang.reduce((a, x) => a + x, 0); d !== 0 && k < 40; k++) { const i = gross[k % gross.length], s = Math.sign(d) * u; if (lang[i] + s >= u) { lang[i] += s; d -= s; } }
  let von = 0;
  return SCHICHTUNG.map((s, i) => { const a = { ...s, von, bis: von + lang[i] }; von += lang[i]; return a; });
}

/**
 * eingabe: { seed, auspraegung, makros, dauer (s, Standard 150), taktart?, bpm?, modus?, zentrum?, kammerton? } – was fehlt, wählt der
 * Startwert nach den Gewichten.
 * Gibt den Plan: { profil, schema, auspraegung, seed, makros, taktart, bpm, modus, zentrum, kammerton, takte, anzahl (mit Ausklang),
 *   abschnitte, harmonie, wahl, masse, spuren: [{ key, name, typ, pegel, pan, raum, echo2, quelle }], marker, hinweise }
 */
export function planen(eingabe = {}) {
  const seed = eingabe.seed ?? 1, rnd = zufall(hash(seed, "bienne")), hinweise = [];
  const makros = { ...Object.fromEntries(Object.entries(MAKROS).map(([k, m]) => [k, m.std])), ...(eingabe.makros ?? {}) };
  const ta = eingabe.taktart ? TAKTARTEN.find((x) => x.t === eingabe.taktart) ?? { t: eingabe.taktart, bpm: [72, 96] } : waehle(rnd, TAKTARTEN);
  const a = taktartLesen(ta.t), n = schritte(a), anf = gruppenAnfaenge(a), pulse = n / 2;
  const bpmWahl = Math.round(ta.bpm[0] + rnd() * (ta.bpm[1] - ta.bpm[0])), modusWahl = H.modusWaehlen(rnd), zentrumWahl = Math.floor(rnd() * 12);
  const bpm = eingabe.bpm ?? bpmWahl, modus = eingabe.modus ?? modusWahl, zentrum = eingabe.zentrum ?? zentrumWahl, kammerton = eingabe.kammerton ?? 432;
  const takt = taktSek(bpm, a), roh = (eingabe.dauer ?? 150) / takt, u = roh >= 40 ? 4 : 2, takte = Math.max(14, Math.round(roh / u) * u);
  const abschnitte = abschnitteFuer(takte), anzahl = takte + AUSKLANG, sd = (k) => (hash(seed, k) % 99991) + 1;

  // ---------- Harmonie ----------
  const v = H.verlaufErzeugen({ zentrum, modus, seed: sd("harmonie"), abschnitte: abschnitte.map((s) => ({ takte: s.bis - s.von, kurve: s.kurve, hoehe: s.hoehe })), bruch: makros.bruch, wandel: 40, wiederkehr: makros.wiederkehr, statementTakte: 4 });
  const vo = { bruch: makros.bruch, seed: sd("lagen"), zentrum, modus };
  const lagen = H.voicingsFuer(v.ereignisse, "flaeche", { ...vo, stimmen: 4 }).filter((g) => g.midi.length).map((g) => ({ ...g, midi: [...g.midi].sort((x, y) => x - y) }));
  const bassV = H.voicingsFuer(v.ereignisse, "bass", vo);
  const lageBei = (t) => lagen.find((g) => t >= g.t - 1e-6 && t < g.t + g.d - 1e-6) ?? lagen.at(-1);
  const bassBei = (t) => Math.min(...(bassV.find((x) => t >= x.t - 1e-6 && t < x.t + x.d - 1e-6)?.midi ?? [lageBei(t).midi[0] - 24]));

  // ---------- Besetzung ----------
  const farben = ["tasten", "saite", "linie"].map((f) => [f, rnd()]).sort((x, y) => x[1] - y[1]).map((x) => x[0]);
  const stimmen = farben.map((f) => ({ farbe: f, ...waehle(rnd, VERZAHNT[f]) }));
  const bass = waehle(rnd, BAESSE), trommel = waehle(rnd, TROMMELN);
  const melodie = waehle(rnd, MELODIEN.filter((m) => !stimmen.some((s) => s.e[1] === m.e[1] && s.e[2] === m.e[2])));
  const oben = rnd() < 0.55 ? waehle(rnd, OBEN) : null, echoGeplant = rnd() < 0.25, kick = waehle(rnd, KICKS), becken = waehle(rnd, BECKEN);
  // Zellen: die erste Stimme im Takt, die anderen mit eigener Zykluslänge (läuft gegen den Takt, Treffpunkt alle vier Takte)
  const df = 0.6 + 0.8 * (makros.dichte / 100), andere = [3, 4, 5, 6, 7, 9, 10].filter((x) => x !== pulse && x !== pulse / 2);
  const l2 = andere[Math.floor(rnd() * andere.length)], l3 = andere.filter((x) => x !== l2)[Math.floor(rnd() * (andere.length - 1))];
  const zellen = [
    { laenge: pulse, schlaege: klemme(Math.round(pulse * 0.5 * df), 2, pulse - 1) },
    { laenge: l2, schlaege: klemme(Math.round(l2 * 0.42 * df), 1, l2 - 1) },
    { laenge: l3, schlaege: klemme(Math.round(l3 * 0.45 * df), 1, l3 - 1) },
  ];
  stimmen.forEach((s, i) => Object.assign(s, { key: `stimme${i + 1}`, zelle: zellen[i], pan: [0, -0.35, 0.35][i] }));
  const bassZelle = { laenge: pulse, schlaege: klemme(Math.round(pulse * 0.36 * df), 2, pulse - 2) };
  const figur = Array.from({ length: 5 + Math.floor(rnd() * 4) }, () => Math.floor(rnd() * 5));

  // ---------- verzahnte Stimmen und Bass ----------
  const noten = Object.fromEntries([...stimmen.map((s) => s.key), "bass", "melodie", "antwort", "flaeche", "tief", "oben"].map((k) => [k, []])), masse = [];
  const ende = takte + 1.5, lege = (k, no, von, laut) => { for (const x of no) noten[k].push({ t: x.t + von, d: Math.min(x.d, ende - x.t - von), midi: x.midi, staerke: Math.min(1, x.staerke * laut) }); };
  const verzahne = (ab, von, bis, wer, mitBass) => {
    const st = wer.map((s) => ({ key: s.key, ...s.zelle })); if (mitBass) st.push({ key: "bass", ...(ab.typ === "dritte" ? bassZelle : { laenge: pulse, schlaege: klemme(Math.round(pulse * 0.5 * df), 2, pulse - 1) }) });
    if (!st.length) return;
    const vt = verteilen({ taktart: a, takte: bis - von, einheit: 2, seed: sd("verteiler"), eigen: klemme(makros.eigen + (ab.eigen ?? 0), 0, 100), zusammen: klemme(makros.zusammen + (ab.zusammen ?? 0), 0, 100), stimmen: st });
    const lg = Object.fromEntries(wer.map((s) => [s.key, s.lage])), la = Object.fromEntries(wer.map((s) => [s.key, s.lang])), ho = Object.fromEntries(wer.map((s) => [s.key, s.hoechstens]));
    if (mitBass) { lg.bass = [31, 47]; la.bass = 0.85; ho.bass = 0.4; }
    const tn = toeneGeben(vt, { klangBei: (t) => lageBei(t + von).midi, figur, lagen: lg, laengen: la, hoechstens: ho, ende: bis - von });
    for (const k of Object.keys(tn)) lege(k, tn[k], von, ab.laut);
    masse.push({ abschnitt: ab.name, von: von + 1, stimmen: st.map((x) => x.key), ...vt.masse });
  };
  const bassLang = (von, bis, laut, mitte) => { for (let b = von; b < bis; b++) { noten.bass.push({ t: b, d: mitte ? 0.45 : 0.9, midi: bassBei(b), staerke: 0.8 * laut }); if (mitte && anf.length > 1) { const s = anf[Math.floor(anf.length / 2)] / n; noten.bass.push({ t: b + s, d: (1 - s) * 0.85, midi: bassBei(b + s), staerke: 0.66 * laut }); } } };
  for (const ab of abschnitte) {
    if (ab.typ === "abbau") { const m = ab.von + Math.ceil((ab.bis - ab.von) / 2); verzahne(ab, ab.von, m, stimmen.slice(0, 2), false); verzahne({ ...ab, laut: ab.laut * 0.85 }, m, ab.bis, stimmen.slice(0, 1), false); bassLang(ab.von, m, ab.laut, false); continue; }
    verzahne(ab, ab.von, ab.bis, stimmen.slice(0, ab.stimmen), !!ab.bassVerzahnt);
    if (ab.typ === "zweite") bassLang(ab.von, ab.bis, ab.laut, true);
    if (ab.typ === "lichtung") bassLang(ab.von, ab.bis, ab.laut, false);
  }
  // Schlusston: die erste Stimme und der Bass auf dem letzten Klang
  noten.stimme1.push({ t: takte, d: 1.2, midi: klemme(lageBei(takte - 0.01).midi[1], stimmen[0].lage[0], stimmen[0].lage[1]), staerke: 0.6 });
  noten.bass.push({ t: takte, d: 1.2, midi: bassBei(takte - 0.01), staerke: 0.7 });

  // ---------- Melodie: ein Motiv, das wiederkehrt und sich wandelt (Vorlage: Hörproben Lead, Urteil «kommt gut») ----------
  const M = melodie, stufen = H.MODI[modus].stufen, leiter = []; for (let m = M.lage[0]; m <= M.lage[1]; m++) if (stufen.includes((((m - zentrum) % 12) + 12) % 12)) leiter.push(m);
  const zuKlang = (i, t) => { const pk = new Set(lageBei(t).midi.map((m) => m % 12)); for (let d = 0; d < leiter.length; d++) for (const j of [i + d, i - d]) if (leiter[j] != null && pk.has(leiter[j] % 12)) return j; return i; };
  const zelle = (l) => { const r = rnd(); if (rnd() > M.dichte + 0.25) return [-l]; if (rnd() < M.lang) return [l]; if (l === 2) return r < 0.5 ? [2] : [1, 1]; if (l === 3) return r < 0.3 ? [3] : r < 0.6 ? [2, 1] : r < 0.8 ? [1, 2] : [1, 1, 1]; if (l === 4) return r < 0.25 ? [3, 1] : r < 0.5 ? [2, 2] : r < 0.7 ? [-1, 1, 2] : r < 0.85 ? [2, 1, 1] : [1, 1, 2]; return r < 0.5 ? [4, l - 4] : [3, l - 3]; };
  const motiv = () => { const m = []; let letzter = 0; anf.forEach((s, j) => { const l = (anf[j + 1] ?? n) - s; let pos = s; for (const d of zelle(l)) { if (d > 0) { const sp = rnd() < M.sprung ? (rnd() < 0.5 ? -1 : 1) * (2 + Math.floor(rnd() * 3)) : letzter > 1 ? -1 : letzter < -1 ? 1 : rnd() < 0.5 ? -1 : 1; m.push({ pos, len: d, delta: sp, anfang: pos === s }); letzter = sp; } pos += Math.abs(d); } }); if (!m.length) m.push({ pos: 0, len: Math.min(n, 4), delta: 0, anfang: true }); return m; };
  const wandel = (m) => m.map((x, i) => (i === m.length - 1 || rnd() < 0.25 ? { ...x, delta: x.delta + (rnd() < 0.5 ? 1 : -1) } : { ...x }));
  const A = motiv(), Bm = motiv(), form = [A, wandel(A), Bm, wandel(A), A, A, wandel(Bm), wandel(A)];
  const schluss = [{ pos: 0, len: Math.min(n, M.lang > 0.4 ? n : anf[1] ?? 4), delta: 0, anfang: true, schluss: true }], mitte = Math.floor(leiter.length / 2);
  let idx = zuKlang(mitte, 0);
  const linie = (zielKey, von, bis, { start = 0, laut = 1, okt = 0, hoch = false, jeder = 1 } = {}) => {
    let vorher = null;
    for (let b = von; b < bis; b++) {
      const k = (b - von + start) % 8, m = b === bis - 1 ? schluss : form[k];
      if ((b - von) % jeder && b !== bis - 1) continue;
      if (k === 5) idx = Math.min(leiter.length - 1, idx + 2);
      if (k === 2 || k === 6 || hoch) idx = Math.min(leiter.length - 2, Math.max(idx, mitte + 1));
      if (M.riff && m !== schluss) idx = zuKlang(klemme(idx, 0, 3), b);
      m.forEach((x, i) => {
        const t = b + x.pos / n;
        idx += idx + x.delta < 0 || idx + x.delta > leiter.length - 1 ? -x.delta : x.delta; idx = klemme(idx, 0, leiter.length - 1);
        if ((x.anfang && rnd() < 0.7) || x.schluss) idx = zuKlang(idx, t);
        const nae = m[i + 1], bind = nae && nae.pos - x.pos - x.len === 0 && rnd() < M.gebunden, midi = leiter[idx] + okt;
        noten[zielKey].push({ t, d: (x.len / n) * (x.schluss ? 1 : bind ? 1.02 : x.len >= 3 ? 0.88 : 0.72), midi, staerke: Math.min(1, ((x.anfang ? 0.82 : 0.66) + (x.pos === 0 ? 0.08 : 0) + rnd() * 0.08 - (x.schluss ? 0.1 : 0)) * laut), ...(vorher?.bind ? { von: vorher.midi } : {}) });
        vorher = { midi, bind };
      });
      vorher = null;
    }
  };
  for (const ab of abschnitte) {
    if (ab.melodie != null) linie("melodie", ab.von, ab.bis, { start: ab.melodie, laut: ab.laut, hoch: !!ab.hoch });
    if (ab.typ === "lichtung") linie("antwort", ab.von, ab.bis, { start: 0, laut: 0.85, okt: M.antwort === "fern" ? -12 : 0, jeder: 2 });
    if (ab.typ === "abbau") linie("melodie", ab.von, ab.von + Math.ceil((ab.bis - ab.von) / 2), { start: 4, laut: 0.8, jeder: 2 });
  }
  const echoAbstand = 3 / n;   // punktierte Achtel
  if (echoGeplant) {
    const li = abschnitte.find((x) => x.typ === "lichtung"), quelle = noten.antwort.slice();
    noten.antwort.push(...echosPlanen(quelle, { abstand: echoAbstand, anzahl: 3, abfall: 0.6, kuerzen: 0.9, klangBei: (t) => lageBei(t).midi, belegt: quelle.map((x) => x.t), ende: li.bis }).map((x) => ({ t: x.t, d: x.d, midi: x.midi, staerke: x.staerke })));
    noten.antwort.sort((x, y) => x.t - y.t);
  }

  // ---------- Streicher: Fläche, tiefe Lage, oberste Schicht am Gipfel ----------
  const lautBei = (t) => abschnitte.find((s) => t >= s.von && t < s.bis)?.laut ?? 0.8, typBei = (t) => abschnitte.find((s) => t >= s.von && t < s.bis)?.typ;
  for (const g of lagen) {
    if (g.t >= takte) continue;
    const d = Math.min(g.d + 0.1, ende - g.t), l = lautBei(g.t), licht = typBei(g.t) === "lichtung";
    g.midi.slice(0, licht ? 4 : 3).forEach((m, j) => noten.flaeche.push({ t: g.t + j * 0.05, d, midi: m, staerke: (licht ? 0.62 : 0.5) * l }));
    if (typBei(g.t) !== "keim") noten.tief.push({ t: g.t, d: Math.min(g.d + 0.12, ende - g.t), midi: g.midi[0] - 12, staerke: 0.55 * l, versatz: 30 });
    if (oben && typBei(g.t) === "gipfel") g.midi.slice(2).forEach((m, j) => noten.oben.push({ t: g.t + j * 0.04, d: Math.min(g.d + 0.06, ende - g.t), midi: m + 12, staerke: 0.6 }));
  }

  // ---------- Drums: Musterzeilen je Abschnitt, am Ende ein kleiner Wirbel ----------
  const zeile = (f) => Array.from({ length: n }, (_, i) => f(i) ?? ".").join(" "), still = zeile(() => null);
  const kreuz = (v2) => zeile((i) => { const g = anf.indexOf(i); return g === anf.length - 1 || (g === 1 && anf.length > 2) ? (v2 && g === 1 ? "x_" : "x") : null; });
  const ghost = (v2, voll) => zeile((i) => { const g = anf.indexOf(i); if (g === 1 || (g === 3 && anf.length > 3)) return "x"; if (g === 0) return null; return i % 2 === 1 ? ((i * 7 + v2 * 3) % 5 === 0 ? "g2" : (i * 3 + v2) % 4 === 0 || voll ? "g1" : null) : (i * 5 + v2) % 7 === 0 ? "g3" : null; });
  const wirbel = zeile((i) => (i >= n - 4 ? ["g1", "g2", "g3", "x"][i - (n - 4)] : anf.indexOf(i) === 1 ? "x" : null));
  // Kick auf den geraden Gruppenanfängen, ab der Verdichtung mit einem Auftakt vor der letzten Gruppe; Becken in Achteln mit Betonung
  // aus der Gliederung, am Gipfel mit Sechzehnteln dazwischen
  const auftakt = anf.at(-1) - 2, kickZ = (stufe, v2) => zeile((i) => { const g = anf.indexOf(i); if (g >= 0 && g % 2 === 0) return g ? "x" : "x!"; return stufe > 1 && v2 && i === auftakt && !anf.includes(i) ? "x_" : null; });
  const beckenZ = (stufe, v2) => zeile((i) => (i % 2 === 0 ? (anf.includes(i) ? "x" : "x_") : stufe > 1 && (i * 5 + v2 * 3) % 7 === 0 ? "x_" : null));
  const stufeVon = (s) => (s.typ === "verdichtung" || s.typ === "gipfel" ? 2 : 1), teile = (liste) => liste.filter((x) => x.bis > x.von);
  const halb = (s) => s.von + Math.ceil((s.bis - s.von) / 2), AB = Object.fromEntries(abschnitte.map((s) => [s.typ, s]));
  const drumTeile = abschnitte.filter((s) => s.drums).map((s) => ({ von: s.von, bis: s.bis, takte: trommel.art === "kreuz" ? [kreuz(0), kreuz(1)] : [ghost(0, s.typ === "gipfel"), ghost(1, s.typ === "gipfel")], fill: s.typ === "gipfel" ? null : wirbel }));
  const kickTeile = teile([...abschnitte.filter((s) => s.drums).map((s) => ({ von: s.von, bis: s.bis, takte: [kickZ(stufeVon(s), 0), kickZ(stufeVon(s), 1)] })), { von: AB.abbau.von, bis: halb(AB.abbau), takte: [kickZ(1, 0)] }]);
  const beckenTeile = teile([{ von: halb(AB.zweite), bis: AB.zweite.bis, takte: [beckenZ(1, 0)] }, ...abschnitte.filter((s) => s.drums).map((s) => ({ von: s.von, bis: s.bis, takte: [beckenZ(s.typ === "gipfel" ? 2 : 1, 0), beckenZ(s.typ === "gipfel" ? 2 : 1, 1)] })), { von: AB.abbau.von, bis: halb(AB.abbau), takte: [beckenZ(1, 0)] }]);
  // ---------- Spuren ----------
  const rf = 0.5 + makros.raum / 100, hall = (anteil, nachhall) => ({ anteil: Math.round(anteil * rf), nachhall });
  const q = (e, rolle, k, mehr) => ({ art: "erzeugt", erzeuger: e[0], stimme: e[1], variante: e[2], werte: werteVon(e), anzahl, bpm, taktart: a.name + ":" + a.gruppen.join("+"), kammerton, seed: sd(k), mensch: { rolle, seed: sd(k + "-mensch"), gemeinsamSeed: seed }, ...mehr });
  const spuren = [];
  for (const s of stimmen) spuren.push({ key: s.key, name: s.name, typ: "synth", pegel: s.pegel, pan: s.pan, raum: hall(s.farbe === "saite" ? 16 : 24, s.farbe === "saite" ? 1.4 : 2.4), quelle: q(s.e, s.farbe === "linie" ? "melodie" : "tasten", s.key, { noten: noten[s.key] }) });
  spuren.push({ key: "bass", name: `Bass · ${bass.name}`, typ: "bass", pegel: -7, pan: 0, raum: null, quelle: q(bass.e, "bass", "bass", { noten: noten.bass.sort((x, y) => x.t - y.t) }) });
  const echo2 = { anteil: Math.round(0.7 * makros.echo + 10), zeit: Math.round(echoAbstand * takt * 1000), rueck: 52, rechts: 133, ducken: 70, leiern: 35, verwischen: 35, dunkel: 2600, duenn: 220 };
  spuren.push({ key: "melodie", name: `Melodie · ${M.name}`, typ: "synth", pegel: -4, pan: 0.05, raum: hall(28, 2.8), echo2: makros.echo > 0 ? echo2 : null, quelle: q(M.e, "melodie", "melodie", { noten: noten.melodie }) });
  const antwortE = M.antwort === "fern" ? [L, "dunkel", "fern"] : [L, "bogen", M.antwort];
  spuren.push({ key: "antwort", name: `Lichtung · ${M.antwort}`, typ: "synth", pegel: -5, pan: 0.2, raum: hall(44, 3.8), echo2: echoGeplant || makros.echo <= 0 ? null : { ...echo2, anteil: Math.min(80, echo2.anteil + 12) }, quelle: q(antwortE, "melodie", "antwort", { noten: noten.antwort }) });
  spuren.push({ key: "flaeche", name: "Streicher · warm", typ: "flaeche", pegel: -11, pan: 0, raum: hall(36, 3.4), quelle: q([S, "ensemble", "warm"], "flaeche", "flaeche", { noten: noten.flaeche }) });
  spuren.push({ key: "tief", name: "Celli und Bässe · tief", typ: "flaeche", pegel: -12, pan: 0, raum: hall(34, 3.4), quelle: q([S, "ensemble", "tief"], "flaeche", "tief", { noten: noten.tief }) });
  if (oben) spuren.push({ key: "oben", name: `Streicher · ${oben.name}`, typ: "flaeche", pegel: -10, pan: 0.1, raum: hall(40, 3.6), quelle: q(oben.e, "flaeche", "oben", { noten: noten.oben }) });
  spuren.push({ key: "drums", name: trommel.name, typ: "drums", pegel: trommel.art === "kreuz" ? -10 : -8, pan: -0.1, raum: hall(18, 1.5), quelle: q(trommel.e, "snare", "drums", { takte: [still], teile: drumTeile, fill: null, swing: 0, versatz: 0 }) });
  spuren.push({ key: "kick", name: `Kick · ${kick.name}`, typ: "drums", pegel: -6, pan: 0, raum: null, quelle: q(kick.e, "kick", "kick", { takte: [still], teile: kickTeile, fill: null, swing: 0, versatz: 0 }) });
  spuren.push({ key: "becken", name: becken.name, typ: "drums", pegel: becken.e[1] === "ride" ? -15 : -16, pan: 0.18, raum: hall(10, 1.2), quelle: q(becken.e, "hat", "becken", { takte: [still], teile: beckenTeile, fill: null, swing: 0, versatz: 0 }) });
  for (const k of Object.keys(noten)) if (!noten[k].length && !["oben"].includes(k)) hinweise.push(`Spur «${k}» ohne Töne`);

  const wahl = { taktart: `${a.name} (${a.gruppen.join("+")})`, bpm, modus, zentrum: H.tonName(zentrum), stimmen: stimmen.map((s) => `${s.name}: ${s.zelle.schlaege} auf ${s.zelle.laenge}`), bass: bass.name, drums: `${trommel.name}, Kick ${kick.name}, ${becken.name}`, melodie: M.name, antwort: M.antwort, oben: oben?.name ?? null, echo: echoGeplant ? "geplant (Lichtung) und Band" : "Band 0.2.0" };
  return { profil: PROFIL.id, schema: PROFIL.schema, auspraegung: "schichtung", seed, makros, taktart: a.name, gruppen: a.gruppen, bpm, modus, zentrum, kammerton, takte, anzahl, sekunden: Math.round(takte * takt * 10) / 10,
    abschnitte: abschnitte.map((s) => ({ typ: s.typ, name: s.name, von: s.von, bis: s.bis })), harmonie: v.ereignisse.map((e) => ({ t: e.t, d: e.d, name: e.name })), wahl, masse, spuren,
    marker: abschnitte.map((s) => ({ name: s.name, takt: s.von + 1, zeit: Math.round(s.von * takt * 100) / 100 })), hinweise };
}
