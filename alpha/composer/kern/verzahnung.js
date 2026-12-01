// Verzahnung 0.1.0 (ornament.bienne, Phase 4): Interlocking. Ein Verteiler gibt die Pulse eines Takts an mehrere Stimmen, so dass sie
// ineinandergreifen statt aufeinanderliegen. Zwei Regler ziehen gegeneinander:
//   Eigenständigkeit – jede Stimme hat eine eigene Zelle mit eigener Zykluslänge und behält sie, auch wenn sie mit einer anderen
//     zusammenfällt; für sich allein gehört, bleibt sie eine erkennbare Figur.
//   Zusammengehörigkeit – die Stimmen ergänzen sich: fallen zwei auf denselben Puls, spielt nur eine; bleibt ein Puls leer, füllt ihn
//     die Stimme, die am längsten gewartet hat; auf der Takteins und an den geplanten Treffpunkten spielen alle gemeinsam.
// Die Töne kommen aus einer gemeinsamen Figur, die über alle Stimmen läuft (jede spielt sie in ihrer Lage): zusammen ergeben die Stimmen
// eine Linie, die keine allein spielt. Alles fest durch den Startwert. Kein Klang, nur Ereignisse (Zeit in Takten).

import { schritte, gruppenAnfaenge, betonungen, taktartLesen } from "./metrum.js";
import { zufall, hash } from "../erzeuger/grund.js";

export const VERZAHNUNG_VERSION = "0.1.0";

/** k Schläge möglichst gleichmässig auf n Pulse (Euklid), um «dreh» gedreht */
export function euklid(k, n, dreh = 0) {
  k = Math.max(0, Math.min(n, Math.round(k)));
  return Array.from({ length: n }, (_, i) => { const j = (((i - dreh) % n) + n) % n; return Math.floor(((j + 1) * k) / n) !== Math.floor((j * k) / n); });
}

/**
 * Pulse an Stimmen verteilen.
 * o: { taktart, takte, einheit (Rasterschritte je Puls: 2 = Achtel, 1 = Sechzehntel), seed, eigen (0–100), zusammen (0–100),
 *      neustart (Takte: geplanter Treffpunkt, alle Zyklen beginnen dort neu; Standard 4),
 *      stimmen: [{ key, laenge (Pulse je Zyklus), schlaege (je Zyklus), dreh? }] }
 * Gibt { stimmen: { key: [{ t, takt, puls, schritt, betonung, treff, gefuellt }] }, pulse, masse } zurück.
 */
export function verteilen(o) {
  const a = taktartLesen(o.taktart), n = schritte(a), einheit = o.einheit ?? 2, P = n / einheit, takte = o.takte ?? 8;
  if (!Number.isInteger(P)) throw new Error(`${a.name} geht in Pulsen von ${einheit} Schritten nicht auf`);
  const eigen = (o.eigen ?? 50) / 100, zusammen = (o.zusammen ?? 50) / 100, neustart = o.neustart ?? 4, rnd = zufall(hash(o.seed ?? 1, "verteiler"));
  const anf = new Set(gruppenAnfaenge(a)), bet = betonungen(a);
  const st = o.stimmen.map((s, i) => ({ ...s, zelle: euklid(s.schlaege, s.laenge, s.dreh ?? Math.floor(zufall(hash(o.seed ?? 1, s.key, i))() * s.laenge)), wartet: i, out: [] }));
  for (let b = 0; b < takte; b++) for (let p = 0; p < P; p++) {
    const g = (b % neustart) * P + p, schritt = p * einheit, eins = p === 0, treffpunkt = eins && b % neustart === 0;
    const will = st.filter((s) => s.zelle[g % s.laenge]);
    let spielt, gefuellt = false, treff = false;
    if (treffpunkt && zusammen >= 0.3) { spielt = st; treff = true; }                                   // geplanter Treffpunkt: alle
    else if (will.length > 1 && (eins || anf.has(schritt)) && rnd() < zusammen * 0.5) { spielt = will; treff = true; }   // gemeinsamer Akzent
    else if (will.length > 1 && rnd() >= eigen) spielt = [will.reduce((x, y) => (y.wartet > x.wartet ? y : x))];   // ausweichen: eine spielt
    else if (!will.length && rnd() < zusammen * 0.8) { spielt = [st.reduce((x, y) => (y.wartet > x.wartet ? y : x))]; gefuellt = true; }   // Lücke füllen
    else spielt = will;
    for (const s of st) s.wartet += 1 / Math.max(0.05, s.schlaege / s.laenge);   // dichte Stimmen werden schneller wieder ungeduldig
    for (const s of spielt) { s.out.push({ t: b + schritt / n, takt: b, puls: p, schritt, betonung: bet[schritt], treff: treff && spielt.length > 1, gefuellt }); s.wartet = 0; }
  }
  const stimmen = Object.fromEntries(st.map((s) => [s.key, s.out]));
  return { stimmen, pulse: P, masse: masse(stimmen, P, takte) };
}

/**
 * Was der Verteiler erreicht hat: deckung (Anteil der Pulse, auf denen jemand spielt), ueberlappung (mittlerer gemeinsamer Anteil je
 * Stimmenpaar), eigenstaendigkeit (1 − Überlappung), treffpunkte (Anteil der Takteinsen mit mindestens zwei Stimmen),
 * zusammengehoerigkeit (Deckung 60 %, Treffpunkte 40 %).
 */
export function masse(stimmen, P, takte) {
  const mengen = Object.values(stimmen).map((e) => new Set(e.map((x) => x.takt * P + x.puls))), alle = new Set(mengen.flatMap((m) => [...m]));
  let paare = 0, summe = 0;
  for (let i = 0; i < mengen.length; i++) for (let j = i + 1; j < mengen.length; j++) {
    const beide = [...mengen[i]].filter((x) => mengen[j].has(x)).length, eine = new Set([...mengen[i], ...mengen[j]]).size;
    summe += eine ? beide / eine : 0; paare++;
  }
  let eins = 0; for (let b = 0; b < takte; b++) if (mengen.filter((m) => m.has(b * P)).length >= 2) eins++;
  const r = (x) => Math.round(x * 1000) / 1000, deckung = alle.size / (P * takte), ueberlappung = paare ? summe / paare : 0, treffpunkte = eins / takte;
  return { deckung: r(deckung), ueberlappung: r(ueberlappung), eigenstaendigkeit: r(1 - ueberlappung), treffpunkte: r(treffpunkte), zusammengehoerigkeit: r(0.6 * deckung + 0.4 * treffpunkte) };
}

/**
 * Töne geben: eine gemeinsame Figur (Stufen im Klang) läuft über alle Ereignisse in der Reihenfolge der Zeit. Jede Stimme spielt ihren
 * Ton in der eigenen Lage, möglichst nah am vorigen. Auf Treffpunkten nimmt jede Stimme einen anderen Ton des Klangs (Akkord).
 * o: { klangBei(t) → MIDI-Töne des Klangs, lagen: { key: [tief, hoch] }, figur: [Stufen], laengen: { key: Faktor der Lücke bis zum
 *      nächsten eigenen Ton }, hoechstens: { key: Takte }, ende (Takte) }
 * Gibt { key: [{ t, d, midi, staerke, treff }] } zurück.
 */
export function toeneGeben(verteilung, o) {
  const keys = Object.keys(verteilung.stimmen), figur = o.figur ?? [0, 2, 1, 3, 2, 4], out = Object.fromEntries(keys.map((k) => [k, []])), vorher = {};
  const alle = keys.flatMap((k, i) => verteilung.stimmen[k].map((e, j) => ({ ...e, key: k, stimme: i, naechste: verteilung.stimmen[k][j + 1]?.t }))).sort((x, y) => x.t - y.t || x.stimme - y.stimme);
  let z = 0, zeit = -1;
  for (const e of alle) {
    if (e.t > zeit + 1e-9) { z++; zeit = e.t; }
    const pk = [...new Set(o.klangBei(e.t).map((m) => ((m % 12) + 12) % 12))], [tief, hoch] = o.lagen[e.key];
    const klasse = pk[(figur[z % figur.length] + (e.treff ? e.stimme : 0)) % pk.length], kand = [];
    for (let m = tief; m <= hoch; m++) if (m % 12 === klasse) kand.push(m);
    if (!kand.length) continue;
    const bezug = vorher[e.key] ?? (tief + hoch) / 2, midi = kand.reduce((x, y) => (Math.abs(y - bezug) < Math.abs(x - bezug) ? y : x));
    const luecke = (e.naechste ?? o.ende ?? e.t + 0.25) - e.t, d = Math.max(0.02, Math.min(luecke * (o.laengen?.[e.key] ?? 0.8), o.hoechstens?.[e.key] ?? 1));
    out[e.key].push({ t: e.t, d, midi, staerke: Math.min(1, 0.5 + 0.34 * e.betonung + (e.treff ? 0.08 : 0) - (e.gefuellt ? 0.1 : 0)), treff: e.treff });
    vorher[e.key] = midi;
  }
  return out;
}

/** Ereignisse einer Stimme als Musterzeilen für die Drums (je Takt eine Zeile): Treffpunkte «x», sonst nach Betonung Ghost-Stufen */
export function alsMuster(ereignisse, taktart, takte, { voll = "x", stufen = ["g1", "g2", "g3"] } = {}) {
  const n = schritte(taktart);
  return Array.from({ length: takte }, (_, b) => {
    const z = Array(n).fill(".");
    for (const e of ereignisse) if (e.takt === b) z[e.schritt] = e.treff || e.betonung >= 0.75 ? voll : stufen[e.betonung >= 0.5 ? 2 : e.betonung >= 0.3 ? 1 : 0];
    return z.join(" ");
  });
}
