// Hörproben für ornament.bienne, Phase 1 (Harmonik 0.1.0) und Phase 2 (Metrum, Taktarten): je Modus ein harmonischer Verlauf, gespielt von vorhandenen Klängen
// (Velvet Rhodes Haze als Klavier-Voicings, Shadow Chord als Fläche, Bass «Rund»), Stimmführung glatt (0) und gebrochen (100).
//   node tools/bienne-hoerproben.mjs harmonik|metrum <ziel-ordner> [seed]
// Alles synthetisch. Je Probe 12 Takte bei 90 BPM (32 s), −16 LUFS, dazu eine Textdatei mit Klängen und Voicings.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const root = new URL("../alpha/", import.meta.url);
const imp = (p) => import(new URL(p, root).href);
const H = await imp("composer/kern/harmonik.js");
const { stimmeVon } = await imp("composer/erzeuger/register.js");
const { spurRechnen } = await imp("composer/kern/erzeugen.js");
const { rendern } = await imp("composer/kern/rendern.js");
const { PLUGINS } = await imp("composer/plugins/register.js");
const { messen } = await imp("composer/kern/messen.js");
const PR = await imp("composer/kern/projekt.js");
const { wavSchreiben } = await imp("lab/kern/klangwerk.js");
const RATE = 48000, BPM = 90, TAKTE = 12;

async function mischen(p, spuren, ziel = -16) {
  let r = await rendern({ rate: RATE, plugins: PLUGINS, spuren, zustand: PR.motorZustand(p), stems: false });
  for (let k = 0; k < 3; k++) { const d = ziel - messen(r.summe, RATE).lufs; if (Math.abs(d) < 0.2) break; p.master.pegel = Math.max(-24, Math.min(18, p.master.pegel + d)); r = await rendern({ rate: RATE, plugins: PLUGINS, spuren, zustand: PR.motorZustand(p), stems: false }); }
  return r.summe;
}
function speichern(datei, k) {
  writeFileSync(datei, wavSchreiben(k, RATE, { bits: "24" }));
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", datei, "-c:a", "libmp3lame", "-b:a", "224k", datei.replace(/\.wav$/, ".mp3")]);
  const m = messen(k, RATE); console.log(`  → ${datei.split(/[\\/]/).pop()}: ${m.dauer} s, ${m.lufs} LUFS, ${m.tp} dBTP`);
}
const werteVon = (erz, stimme, variante) => { const st = stimmeVon(erz, stimme), v = st.varianten.find((x) => x.name === variante) ?? st.varianten[0]; return { ...v.werte }; };

/** Voicings → Noten: lange Klänge werden je Takt neu angeschlagen (Rhodes) oder gehalten (Fläche, Bass mit Wiederanschlag je Takt) */
function noten(voicings, { neuJeTakt = false, staerke = 0.75, auftakt = false } = {}) {
  const out = [];
  for (const v of voicings) {
    if (!v.midi.length) continue;
    const stuecke = [];
    if (neuJeTakt) { let t = v.t; while (t < v.t + v.d - 1e-6) { const ende = Math.min(v.t + v.d, Math.floor(t + 1 + 1e-6)); stuecke.push([t, ende - t]); t = ende; } }
    else stuecke.push([v.t, v.d]);
    stuecke.forEach(([t, d], j) => v.midi.forEach((m, i) => out.push({ t: t + (auftakt ? i * 0.012 : 0), d: Math.max(0.1, d - 0.02), midi: m, staerke: staerke * (j ? 0.8 : 1) * (1 - i * 0.04) })));
  }
  return out;
}

const [modus, ziel, seedArg] = process.argv.slice(2);
const seed = Number(seedArg ?? 1);
if (modus === "harmonik") {
  mkdirSync(ziel, { recursive: true });
  const liste = [];
  for (const [k, m] of Object.entries(H.MODI)) for (const bruch of [0, 100]) {
    const zentrum = 2, abschnitte = [{ takte: 6, kurve: "steigt", hoehe: 0.55 }, { takte: 6, kurve: "plateau", hoehe: 0.6 }];
    const sm = seed * 10 + Object.keys(H.MODI).indexOf(k);   // je Modus ein eigener Startwert: verschiedene Grundideen
    const v = H.verlaufErzeugen({ zentrum, modus: k, seed: sm, abschnitte, bruch, wandel: 45, wiederkehr: 55, statementTakte: 6 });
    const rhodes = H.voicingsFuer(v.ereignisse, "klavier", { bruch, seed: sm, zentrum, modus: k });
    const flaeche = H.voicingsFuer(v.ereignisse, "flaeche", { bruch, seed: sm + 1, zentrum, modus: k, stimmen: 4 });
    const bass = H.voicingsFuer(v.ereignisse, "bass", { bruch, seed, zentrum, modus: k });
    const p = PR.neuesProjekt({ rate: RATE }); p.kammerton = 440;
    const spur = (erzeuger, stimme, werte, nn, opt) => { const q = { erzeuger, stimme, werte, noten: nn, anzahl: TAKTE + 1, bpm: BPM, kammerton: 440, seed }; const sp = PR.erzeugteSpurDazu(p, q, opt); return { id: sp.id, kanaele: spurRechnen(q, RATE).kanaele }; };
    const spuren = [
      spur("synth@0.2.0", "velvet", { patch: "velvetRhodes" }, noten(rhodes, { neuJeTakt: true, staerke: 0.7, auftakt: true }), { name: "Rhodes", typ: "synth", pegel: -4, raum: { anteil: 22, nachhall: 2.2 } }),
      spur("synth@0.2.0", "shadow", { patch: "shadowChord" }, noten(flaeche, { staerke: 0.55 }), { name: "Fläche", typ: "synth", pegel: -13, raum: { anteil: 30, nachhall: 3 } }),
      spur("bass@0.1.0", "rund", werteVon("bass@0.1.0", "rund", "weich"), noten(bass, { neuJeTakt: true, staerke: 0.8 }), { name: "Bass", typ: "bass", pegel: -6 }),
    ];
    const name = `harmonik-${k}-stimmfuehrung-${bruch}`;
    console.log(`${m.name} auf D, Regler ${bruch}: «${v.zelle.art}» · ${v.ereignisse.map((e) => e.name).join(" · ")}`);
    speichern(join(ziel, `${name}.wav`), await mischen(p, spuren));
    liste.push({ datei: `${name}.mp3`, modus: m.name, bruch, zelle: `${v.zelle.art}: ${v.zelle.eigenschaft}`, mittlereBewegung: Math.round(H.mittlereBewegung(flaeche) * 100) / 100,
      klaenge: v.ereignisse.map((e, i) => `T${(Math.floor(e.t) + 1)}${e.t % 1 ? `+${Math.round((e.t % 1) * 8)}/8` : ""} ${e.name}${e.art !== "akkord" ? ` (${e.art === "oberstimme" ? "Oberstimme" : "Bass"} ändert sich)` : ""} · Rhodes ${rhodes[i].midi.map(H.midiName).join(" ")}`),
      aussagen: v.aussagen.map((a) => `T${a.t + 1}: ${a.ops.join(", ")} (erkennbar ${a.erkennbar})`) });
  }
  writeFileSync(join(ziel, "harmonik.json"), JSON.stringify(liste, null, 1));
} else if (modus === "metrum") {
  // Phase 2, Schritt a: dieselbe Musik (D dorisch, gleicher Startwert) in verschiedenen Taktarten. Kick auf geraden, Snare auf ungeraden
  // Gruppenanfängen, Hi-Hat in Achteln mit Betonung aus der Gliederung, Bass auf jedem Gruppenanfang, Rhodes je Takt. 8 Takte bei 90 BPM.
  const ME = await imp("composer/kern/metrum.js");
  mkdirSync(ziel, { recursive: true });
  const T8 = 8, liste = [];
  for (const taktart of ["4/4", "5/4", "7/8", "6/8", "12/8", "11/8"]) {
    const a = ME.taktartLesen(taktart), n = ME.schritte(a), anf = ME.gruppenAnfaenge(a), bet = ME.betonungen(a), achtel = 2;
    const zeile = (f) => Array.from({ length: n }, (_, i) => f(i) ?? ".").join(" ");
    const kick = zeile((i) => { const k = anf.indexOf(i); return k >= 0 && k % 2 === 0 ? (k ? "x" : "x!") : null; });
    const snare = zeile((i) => { const k = anf.indexOf(i); return k >= 0 && k % 2 === 1 ? "x!" : null; });
    const hat = zeile((i) => (i % achtel ? null : bet[i] >= 0.75 ? "x" : "x_"));
    const zentrum = 2, sm = seed * 10 + 3;
    const v = H.verlaufErzeugen({ zentrum, modus: "dorisch", seed: sm, abschnitte: [{ takte: 4, kurve: "steigt", hoehe: 0.5 }, { takte: 4, kurve: "plateau", hoehe: 0.55 }], bruch: 30, wandel: 40, wiederkehr: 60, statementTakte: 4 });
    const rhodes = H.voicingsFuer(v.ereignisse, "klavier", { bruch: 30, seed: sm, zentrum, modus: "dorisch" });
    const bassV = H.voicingsFuer(v.ereignisse, "bass", { bruch: 30, seed, zentrum, modus: "dorisch" });
    const bassNoten = [];
    for (let b = 0; b < T8; b++) anf.forEach((s, k) => {
      const t = b + s / n, ende = b + (anf[k + 1] ?? n) / n, vo = bassV.find((x) => t >= x.t - 1e-6 && t < x.t + x.d - 1e-6);
      if (vo?.midi.length) bassNoten.push({ t, d: Math.max(0.05, ende - t - 0.02), midi: Math.min(...vo.midi), staerke: k ? 0.7 : 0.85 });
    });
    const p = PR.neuesProjekt({ rate: RATE }); p.kammerton = 440;
    const spur = (q, opt) => { q = { anzahl: T8 + 1, bpm: BPM, taktart, kammerton: 440, seed, ...q }; const sp = PR.erzeugteSpurDazu(p, q, opt); return { id: sp.id, kanaele: spurRechnen(q, RATE).kanaele }; };
    const drum = (stimme, takt, opt) => spur({ erzeuger: "drums@0.1.0", stimme, werte: werteVon("drums@0.1.0", stimme), takte: [takt], anzahl: T8, swing: 0, menschlich: 3, versatz: 0 }, opt);
    const spuren = [
      drum("kick", kick, { name: "Kick", typ: "drums", pegel: -3 }),
      drum("snare", snare, { name: "Snare", typ: "drums", pegel: -6, raum: { anteil: 14, nachhall: 1.2 } }),
      drum("hat", hat, { name: "Hi-Hat", typ: "drums", pegel: -14, pan: 0.15 }),
      spur({ erzeuger: "bass@0.1.0", stimme: "rund", werte: werteVon("bass@0.1.0", "rund", "weich"), noten: bassNoten }, { name: "Bass", typ: "bass", pegel: -6 }),
      spur({ erzeuger: "synth@0.2.0", stimme: "velvet", werte: { patch: "velvetRhodes" }, noten: noten(rhodes, { neuJeTakt: true, staerke: 0.6, auftakt: true }) }, { name: "Rhodes", typ: "synth", pegel: -9, raum: { anteil: 22, nachhall: 2.2 } }),
    ];
    const name = `metrum-${a.zaehler}-${a.nenner}`, sek = Math.round(T8 * ME.taktSek(BPM, a) * 10) / 10;
    console.log(`${taktart} (${a.gruppen.join("+")}), ${n} Sechzehntel je Takt, ${sek} s\n  Kick  ${kick}\n  Snare ${snare}\n  Hat   ${hat}`);
    speichern(join(ziel, `${name}.wav`), await mischen(p, spuren));
    liste.push({ datei: `${name}.mp3`, taktart, gliederung: a.gruppen.join("+"), sechzehntel: n, sekunden: sek, kick, snare, hat, klaenge: v.ereignisse.map((e) => `T${Math.floor(e.t) + 1} ${e.name}`) });
  }
  writeFileSync(join(ziel, "metrum.json"), JSON.stringify(liste, null, 1));
} else if (modus === "tuplets") {
  // Phase 2, Schritt b: Tuplets in den vier Taktarten, die Christian gut fand (4/4, 7/8, 12/8, 11/8). Takte 1–4 ohne, Takte 5–8 mit
  // Tuplet, damit der Unterschied in einer Probe zu hören ist. Gleiche Musik wie bei «metrum» (D dorisch, gleicher Startwert).
  const ME = await imp("composer/kern/metrum.js");
  mkdirSync(ziel, { recursive: true });
  const T8 = 8, liste = [];
  const IDEEN = {
    "4/4": { text: "Hi-Hat in Achteltriolen auf Zählzeit 3 und 4, Bass in Halbe-Triolen über der zweiten Takthälfte", hat: (z) => z.slice(0, 8).concat(["[x x_ x_]:4", "[x x_ x_]:4"]), bass: [0.5, 3] },
    "7/8": { text: "vier gleichmässige Hi-Hat-Schläge über der letzten Dreiergruppe (4 gegen 3)", hat: (z) => z.slice(0, 8).concat(["[x x_ x_ x_]:6"]) },
    "12/8": { text: "Hi-Hat in Duolen über jeder Dreiergruppe (2 gegen 3), der Bass bleibt im Dreier", hat: () => ["[x x_]:6", "[x x_]:6", "[x x_]:6", "[x x_]:6"] },
    "11/8": { text: "Quintole auf der letzten, kurzen Zweiergruppe, wie ein kleiner Wirbel in den nächsten Takt", hat: (z) => z.slice(0, 18).concat(["[x_ x_ x_ x x!]:4"]) },
  };
  for (const [taktart, idee] of Object.entries(IDEEN)) {
    const a = ME.taktartLesen(taktart), n = ME.schritte(a), anf = ME.gruppenAnfaenge(a), bet = ME.betonungen(a);
    const reihe = (f) => Array.from({ length: n }, (_, i) => f(i) ?? ".");
    const kick = reihe((i) => { const k = anf.indexOf(i); return k >= 0 && k % 2 === 0 ? (k ? "x" : "x!") : null; }).join(" ");
    const snare = reihe((i) => { const k = anf.indexOf(i); return k >= 0 && k % 2 === 1 ? "x!" : null; }).join(" ");
    const hatGerade = reihe((i) => (i % 2 ? null : bet[i] >= 0.75 ? "x" : "x_"));
    const hatTuplet = idee.hat(hatGerade).join(" "), hatZeilen = [0, 1, 2, 3].map(() => hatGerade.join(" ")).concat([0, 1, 2, 3].map(() => hatTuplet));
    const zentrum = 2, sm = seed * 10 + 3;
    const v = H.verlaufErzeugen({ zentrum, modus: "dorisch", seed: sm, abschnitte: [{ takte: 4, kurve: "steigt", hoehe: 0.5 }, { takte: 4, kurve: "plateau", hoehe: 0.55 }], bruch: 30, wandel: 40, wiederkehr: 60, statementTakte: 4 });
    const rhodes = H.voicingsFuer(v.ereignisse, "klavier", { bruch: 30, seed: sm, zentrum, modus: "dorisch" });
    const bassV = H.voicingsFuer(v.ereignisse, "bass", { bruch: 30, seed, zentrum, modus: "dorisch" });
    const tonBei = (t) => { const vo = bassV.find((x) => t >= x.t - 1e-6 && t < x.t + x.d - 1e-6); return vo?.midi.length ? Math.min(...vo.midi) : null; };
    const bassNoten = [];
    for (let b = 0; b < T8; b++) {
      const mitTuplet = b >= 4 && idee.bass, [von, k] = idee.bass ?? [1, 0];
      anf.forEach((s, j) => {
        const t = b + s / n, ende = b + (anf[j + 1] ?? n) / n;
        if (mitTuplet && t >= b + von - 1e-9) return;
        const m = tonBei(t); if (m != null) bassNoten.push({ t, d: Math.max(0.05, Math.min(ende, mitTuplet ? b + von : ende) - t - 0.02), midi: m, staerke: j ? 0.7 : 0.85 });
      });
      if (mitTuplet) for (let i = 0; i < k; i++) { const t = b + von + (i * (1 - von)) / k, m = tonBei(t); if (m != null) bassNoten.push({ t, d: (1 - von) / k - 0.02, midi: m + (i === 1 ? 7 : 0), staerke: 0.75 }); }
    }
    const p = PR.neuesProjekt({ rate: RATE }); p.kammerton = 440;
    const spur = (q, opt) => { q = { anzahl: T8 + 1, bpm: BPM, taktart, kammerton: 440, seed, ...q }; const sp = PR.erzeugteSpurDazu(p, q, opt); return { id: sp.id, kanaele: spurRechnen(q, RATE).kanaele }; };
    const drum = (stimme, takte, opt) => spur({ erzeuger: "drums@0.1.0", stimme, werte: werteVon("drums@0.1.0", stimme), takte, anzahl: T8, swing: 0, menschlich: 3, versatz: 0 }, opt);
    const spuren = [
      drum("kick", [kick], { name: "Kick", typ: "drums", pegel: -3 }),
      drum("snare", [snare], { name: "Snare", typ: "drums", pegel: -6, raum: { anteil: 14, nachhall: 1.2 } }),
      drum("hat", hatZeilen, { name: "Hi-Hat", typ: "drums", pegel: -13, pan: 0.15 }),
      spur({ erzeuger: "bass@0.1.0", stimme: "rund", werte: werteVon("bass@0.1.0", "rund", "weich"), noten: bassNoten }, { name: "Bass", typ: "bass", pegel: -6 }),
      spur({ erzeuger: "synth@0.2.0", stimme: "velvet", werte: { patch: "velvetRhodes" }, noten: noten(rhodes, { neuJeTakt: true, staerke: 0.6, auftakt: true }) }, { name: "Rhodes", typ: "synth", pegel: -9, raum: { anteil: 22, nachhall: 2.2 } }),
    ];
    const name = `tuplets-${a.zaehler}-${a.nenner}`, sek = Math.round(T8 * ME.taktSek(BPM, a) * 10) / 10;
    console.log(`${taktart}: ${idee.text}\n  Hat ab Takt 5: ${hatTuplet}`);
    speichern(join(ziel, `${name}.wav`), await mischen(p, spuren));
    liste.push({ datei: `${name}.mp3`, taktart, gliederung: a.gruppen.join("+"), sekunden: sek, idee: idee.text, hatOhne: hatGerade.join(" "), hatMit: hatTuplet });
  }
  writeFileSync(join(ziel, "tuplets.json"), JSON.stringify(liste, null, 1));
} else if (modus === "poly") {
  // Phase 2, Schritt c: Polymetrik. Eine Schicht läuft in eigenem Zyklus über die Takte und trifft die Takteins an geplanten Stellen.
  const ME = await imp("composer/kern/metrum.js");
  mkdirSync(ziel, { recursive: true });
  const liste = [];
  const IDEEN = [
    { taktart: "4/4", takte: 12, schicht: "rhodes", muster: "a . . . b . . . c . . .", text: "Rhodes-Motiv aus drei Vierteln gegen den 4/4-Groove (3 gegen 4); trifft die Eins alle 3 Takte (T4, T7, T10)" },
    { taktart: "7/8", takte: 8, schicht: "rim", muster: "x! . x_ . x_ . x . x_ .", neustart: 4, text: "Rimshot in Fünfachteln gegen 7/8 (2+2+3); frei liefe er 5 Takte, hier geplant nach 4 Takten wieder auf die Eins (T5)" },
    { taktart: "11/8", takte: 9, schicht: "bass", muster: "a . . . . . b . . . c . a . . .", text: "Bass-Riff in 4/4 (16 Sechzehntel) gegen 11/8 (22); beide treffen sich nach 8 Takten wieder (T9)" },
  ];
  for (const id of IDEEN) {
    const { taktart, takte: TK } = id, a = ME.taktartLesen(taktart), n = ME.schritte(a), anf = ME.gruppenAnfaenge(a), bet = ME.betonungen(a);
    const reihe = (f) => Array.from({ length: n }, (_, i) => f(i) ?? ".").join(" ");
    const kick = reihe((i) => { const k = anf.indexOf(i); return k >= 0 && k % 2 === 0 ? (k ? "x" : "x!") : null; });
    const snare = reihe((i) => { const k = anf.indexOf(i); return k >= 0 && k % 2 === 1 ? "x!" : null; });
    const hat = reihe((i) => (i % 2 ? null : bet[i] >= 0.75 ? "x" : "x_"));
    const z = ME.zyklus(id.muster, a, TK, { neustart: id.neustart });
    const zentrum = 2, sm = seed * 10 + 3, h = TK / 2;
    const v = H.verlaufErzeugen({ zentrum, modus: "dorisch", seed: sm, abschnitte: [{ takte: Math.floor(h), kurve: "steigt", hoehe: 0.5 }, { takte: TK - Math.floor(h), kurve: "plateau", hoehe: 0.55 }], bruch: 30, wandel: 40, wiederkehr: 60, statementTakte: 4 });
    const rhodes = H.voicingsFuer(v.ereignisse, "klavier", { bruch: 30, seed: sm, zentrum, modus: "dorisch" });
    const bassV = H.voicingsFuer(v.ereignisse, "bass", { bruch: 30, seed, zentrum, modus: "dorisch" });
    const bei = (vs, t) => vs.find((x) => t >= x.t - 1e-6 && t < x.t + x.d - 1e-6)?.midi ?? [];
    const p = PR.neuesProjekt({ rate: RATE }); p.kammerton = 440;
    const spur = (q, opt) => { q = { anzahl: TK + 1, bpm: BPM, taktart, kammerton: 440, seed, ...q }; const sp = PR.erzeugteSpurDazu(p, q, opt); return { id: sp.id, kanaele: spurRechnen(q, RATE).kanaele }; };
    const drum = (stimme, takte, opt) => spur({ erzeuger: "drums@0.1.0", stimme, werte: werteVon("drums@0.1.0", stimme), takte, anzahl: TK, swing: 0, menschlich: 3, versatz: 0 }, opt);
    // Bass: im Riff-Beispiel die Schicht selbst, sonst auf jedem Gruppenanfang
    let bassNoten = [];
    if (id.schicht === "bass") {
      const schritt = 1 / n, ton = { a: 0, b: 7, c: 10 };
      z.ereignisse.forEach((e, k) => { const m = Math.min(...bei(bassV, e.t)); const naechste = z.ereignisse[k + 1]?.t ?? TK; if (Number.isFinite(m)) bassNoten.push({ t: e.t, d: Math.max(0.03, Math.min(naechste - e.t, 4 * schritt) - 0.01), midi: m + ton[e.token], staerke: e.index === 0 ? 0.9 : 0.72 }); });
    } else for (let b = 0; b < TK; b++) anf.forEach((s, j) => { const t = b + s / n, ende = b + (anf[j + 1] ?? n) / n, m = Math.min(...bei(bassV, t)); if (Number.isFinite(m)) bassNoten.push({ t, d: Math.max(0.05, ende - t - 0.02), midi: m, staerke: j ? 0.7 : 0.85 }); });
    const spuren = [
      drum("kick", [kick], { name: "Kick", typ: "drums", pegel: -3 }),
      drum("snare", [snare], { name: "Snare", typ: "drums", pegel: -6, raum: { anteil: 14, nachhall: 1.2 } }),
      drum("hat", [hat], { name: "Hi-Hat", typ: "drums", pegel: -15, pan: 0.15 }),
      spur({ erzeuger: "bass@0.1.0", stimme: "rund", werte: werteVon("bass@0.1.0", "rund", "weich"), noten: bassNoten }, { name: "Bass", typ: "bass", pegel: -6 }),
      spur({ erzeuger: "synth@0.2.0", stimme: "velvet", werte: { patch: "velvetRhodes" }, noten: noten(rhodes, { neuJeTakt: true, staerke: 0.5, auftakt: true }) }, { name: "Rhodes", typ: "synth", pegel: id.schicht === "rhodes" ? -15 : -9, raum: { anteil: 22, nachhall: 2.2 } }),
    ];
    if (id.schicht === "rim") spuren.push(drum("rim", z.zeilen, { name: "Rim (5/8)", typ: "drums", pegel: -9, pan: -0.25, raum: { anteil: 18, nachhall: 1.4 } }));
    if (id.schicht === "rhodes") {
      const motiv = z.ereignisse.map((e) => { const vo = [...bei(rhodes, e.t)].sort((x, y) => y - x); const m = vo[{ a: 0, b: 1, c: 2 }[e.token]] ?? vo[0]; return m ? { t: e.t, d: 0.22, midi: m + 12, staerke: e.index === 0 ? 0.85 : 0.65 } : null; }).filter(Boolean);
      spuren.push(spur({ erzeuger: "synth@0.2.0", stimme: "velvet", werte: { patch: "velvetRhodes" }, noten: motiv }, { name: "Motiv (3/4)", typ: "synth", pegel: -7, pan: 0.2, raum: { anteil: 28, nachhall: 2.6 } }));
    }
    const name = `poly-${a.zaehler}-${a.nenner}-${id.schicht}`, sek = Math.round(TK * ME.taktSek(BPM, a) * 10) / 10;
    const treffen = z.ereignisse.filter((e) => e.index === 0 && e.schritt === 0).map((e) => e.takt + 1);
    console.log(`${taktart}: ${id.text}\n  Schicht-Zyklus ${z.laenge} Schritte, Takt ${n}; Zyklusbeginn auf der Eins in Takt ${treffen.join(", ")}`);
    speichern(join(ziel, `${name}.wav`), await mischen(p, spuren));
    liste.push({ datei: `${name}.mp3`, taktart, takte: TK, sekunden: sek, idee: id.text, zyklus: z.laenge, treffenAufEins: treffen, zeilen: z.zeilen });
  }
  writeFileSync(join(ziel, "poly.json"), JSON.stringify(liste, null, 1));
} else if (modus === "mensch") {
  // Phase 2, Schritt d: Humanisierung je Rolle. Das Bass-Riff aus «poly» (11/8, Christian: «sehr cooles Bassriff») dreimal: starr,
  // mit dem alten Zufall (jeder Schlag ±8 ms gewürfelt) und mit den Profilen (Bass hinter dem Schlag, Hi-Hat davor, Ensemble atmet).
  const ME = await imp("composer/kern/metrum.js");
  mkdirSync(ziel, { recursive: true });
  const liste = [], taktart = "11/8", TK = 9, a = ME.taktartLesen(taktart), n = ME.schritte(a), anf = ME.gruppenAnfaenge(a), bet = ME.betonungen(a);
  const reihe = (f) => Array.from({ length: n }, (_, i) => f(i) ?? ".").join(" ");
  const kick = reihe((i) => { const k = anf.indexOf(i); return k >= 0 && k % 2 === 0 ? (k ? "x" : "x!") : null; });
  const snare = reihe((i) => { const k = anf.indexOf(i); return k >= 0 && k % 2 === 1 ? "x!" : null; });
  const ghost = reihe((i) => (i % 2 === 1 && i > 2 && !anf.includes(i + 1) && i % 4 === 3 ? "g" : null));
  const hat = reihe((i) => (i % 2 ? null : bet[i] >= 0.75 ? "x" : "x_"));
  const z = ME.zyklus("a . . . . . b . . . c . a . . .", a, TK);
  const zentrum = 2, sm = seed * 10 + 3;
  const v = H.verlaufErzeugen({ zentrum, modus: "dorisch", seed: sm, abschnitte: [{ takte: 4, kurve: "steigt", hoehe: 0.5 }, { takte: TK - 4, kurve: "plateau", hoehe: 0.55 }], bruch: 30, wandel: 40, wiederkehr: 60, statementTakte: 4 });
  const rhodes = H.voicingsFuer(v.ereignisse, "klavier", { bruch: 30, seed: sm, zentrum, modus: "dorisch" });
  const bassV = H.voicingsFuer(v.ereignisse, "bass", { bruch: 30, seed, zentrum, modus: "dorisch" });
  const bei = (vs, t) => vs.find((x) => t >= x.t - 1e-6 && t < x.t + x.d - 1e-6)?.midi ?? [];
  const ton = { a: 0, b: 7, c: 10 }, bassNoten = [];
  z.ereignisse.forEach((e, k) => { const m = Math.min(...bei(bassV, e.t)), naechste = z.ereignisse[k + 1]?.t ?? TK; if (Number.isFinite(m)) bassNoten.push({ t: e.t, d: Math.max(0.03, Math.min(naechste - e.t, 4 / n) - 0.01), midi: m + ton[e.token], staerke: e.index === 0 ? 0.9 : 0.72 }); });
  const FASSUNGEN = [
    ["starr", "starr: jeder Schlag genau auf dem Raster", () => ({ menschlich: 0 })],
    ["zufall", "alter Zufall: jeder Schlag einzeln ±8 ms gewürfelt", () => ({ menschlich: 8 })],
    ["profil", "Profile je Rolle: Bass 11 ms hinter dem Schlag, Snare 7 ms, Hi-Hat 4 ms davor; die Abweichungen verlaufen langsam und das Ensemble atmet zusammen", (rolle, k) => ({ menschlich: 0, mensch: { rolle, seed: seed * 100 + k, gemeinsamSeed: seed, menge: 100 } })],
  ];
  for (const [key, text, art] of FASSUNGEN) {
    const p = PR.neuesProjekt({ rate: RATE }); p.kammerton = 440;
    const spur = (q, opt) => { q = { anzahl: TK + 1, bpm: BPM, taktart, kammerton: 440, seed, ...q }; const sp = PR.erzeugteSpurDazu(p, q, opt); return { id: sp.id, kanaele: spurRechnen(q, RATE).kanaele }; };
    const drum = (stimme, zeile, rolle, k, opt) => spur({ erzeuger: "drums@0.1.0", stimme, werte: werteVon("drums@0.1.0", stimme), takte: [zeile], anzahl: TK, swing: 0, versatz: 0, ...art(rolle, k) }, opt);
    const ohneMenschlich = (o) => { const { menschlich, ...r } = o; return r; };
    const spuren = [
      drum("kick", kick, "kick", 1, { name: "Kick", typ: "drums", pegel: -3 }),
      drum("snare", snare, "snare", 2, { name: "Snare", typ: "drums", pegel: -6, raum: { anteil: 14, nachhall: 1.2 } }),
      drum("snare", ghost, "ghost", 3, { name: "Ghost", typ: "drums", pegel: -16 }),
      drum("hat", hat, "hat", 4, { name: "Hi-Hat", typ: "drums", pegel: -14, pan: 0.15 }),
      spur({ erzeuger: "bass@0.1.0", stimme: "rund", werte: werteVon("bass@0.1.0", "rund", "weich"), noten: key === "zufall" ? bassNoten.map((x, i) => ({ ...x, versatz: ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 8 })) : bassNoten, ...ohneMenschlich(art("bass", 5)) }, { name: "Bass", typ: "bass", pegel: -6 }),
      spur({ erzeuger: "synth@0.2.0", stimme: "velvet", werte: { patch: "velvetRhodes" }, noten: noten(rhodes, { neuJeTakt: true, staerke: 0.5, auftakt: true }), ...ohneMenschlich(art("tasten", 6)) }, { name: "Rhodes", typ: "synth", pegel: -10, raum: { anteil: 22, nachhall: 2.2 } }),
    ];
    const name = `mensch-11-8-${key}`;
    console.log(`${key}: ${text}`);
    speichern(join(ziel, `${name}.wav`), await mischen(p, spuren));
    liste.push({ datei: `${name}.mp3`, taktart, takte: TK, fassung: key, text });
  }
  writeFileSync(join(ziel, "mensch.json"), JSON.stringify({ profile: ME.MENSCH_PROFILE, fassungen: liste }, null, 1));
} else if (modus === "gitarre") {
  // Phase 3, Schritt a: Gitarre 0.1.0. Sechs Proben, je eine Stimme mit eigener Spielweise, Taktart, Modus und eigenem Startwert
  // (Grundsatz Vielfalt). Begleitung nur Bass und leise Kick/Hi-Hat, damit die Gitarre zu beurteilen ist. Griffe aus harmonik.js.
  const ME = await imp("composer/kern/metrum.js");
  mkdirSync(ziel, { recursive: true });
  const liste = [];
  const PROBEN = [
    { key: "clean-arpeggio", stimme: "clean", variante: "Hals rund", taktart: "12/8", modus: "dorisch", zentrum: 2, bpm: 72, spiel: "arpeggio", text: "E-Gitarre clean, Halstonabnehmer: Arpeggio in Achteln, die Saiten klingen über den Akkord hinweg (12/8, D dorisch)" },
    { key: "clean-glasig", stimme: "clean", variante: "Steg glasig", taktart: "7/8", modus: "aeolisch", zentrum: 9, bpm: 96, spiel: "zerlegt", text: "E-Gitarre, Stegtonabnehmer glasig: zerlegte Akkorde (7/8, A äolisch)" },
    { key: "schwelle", stimme: "schwelle", variante: "weit", taktart: "4/4", modus: "lydisch", zentrum: 7, bpm: 70, spiel: "schwelle", text: "E-Gitarre mit Schwellen: Akkorde ohne Anschlag, steigen langsam an (4/4, G lydisch)" },
    { key: "akustisch-schlag", stimme: "akustisch", variante: "offen", taktart: "4/4", modus: "mixolydisch", zentrum: 4, bpm: 100, spiel: "schlag", text: "Stahlsaiten mit Plektrum: Akkorde geschlagen, ab und auf in Achteln (4/4, E mixolydisch)" },
    { key: "nylon-finger", stimme: "nylon", variante: "warm", taktart: "6/8", modus: "phrygisch", zentrum: 4, bpm: 80, spiel: "finger", text: "Nylonsaiten mit den Fingern: Daumen auf dem Bass, Finger oben (6/8, E phrygisch)" },
    { key: "clean-gedaempft", stimme: "clean", variante: "gedämpft", taktart: "11/8", modus: "dorisch", zentrum: 0, bpm: 92, spiel: "gedaempft", text: "E-Gitarre gedämpft (Handballen): Sechzehntel auf den tiefen Saiten, betont auf den Gruppen (11/8, C dorisch)" },
  ];
  for (const [k, pr] of PROBEN.entries()) {
    const TK = 8, a = ME.taktartLesen(pr.taktart), n = ME.schritte(a), anf = ME.gruppenAnfaenge(a), sd = seed * 100 + k * 7 + 1, s16 = 1 / n;
    const v = H.verlaufErzeugen({ zentrum: pr.zentrum, modus: pr.modus, seed: sd, abschnitte: [{ takte: 4, kurve: "steigt", hoehe: 0.5 }, { takte: 4, kurve: "plateau", hoehe: 0.6 }], bruch: 35, wandel: 45, wiederkehr: 55, statementTakte: 4 });
    const griffe = H.voicingsFuer(v.ereignisse, "gitarre", { bruch: 35, seed: sd, zentrum: pr.zentrum, modus: pr.modus }).filter((g) => g.midi.length);
    const bassV = H.voicingsFuer(v.ereignisse, "bass", { bruch: 35, seed: sd, zentrum: pr.zentrum, modus: pr.modus });
    let x0 = sd; const rnd = () => ((x0 = (Math.imul(x0, 1664525) + 1013904223) >>> 0) / 4294967296);
    const gt = [];
    for (const g of griffe) {
      const m = [...g.midi].sort((x, y) => x - y), ende = g.t + g.d;
      if (pr.spiel === "arpeggio" || pr.spiel === "zerlegt") {
        const folge = pr.spiel === "arpeggio" ? [0, 2, 1, 3, 2, 4, 3, 5, 4, 2, 3, 1] : [0, 3, 2, 4, 1, 3, 5];
        for (let i = 0, t = g.t; t < ende - 1e-6; i++, t += 2 * s16) gt.push({ t, d: ende - t + 0.15, midi: m[folge[i % folge.length] % m.length], staerke: (i === 0 ? 0.9 : 0.62) + rnd() * 0.12 });
      } else if (pr.spiel === "schwelle") {
        m.forEach((mi, i) => gt.push({ t: g.t, d: g.d * 0.98, midi: mi, staerke: 0.8 - i * 0.05, versatz: i * 25 }));
      } else if (pr.spiel === "schlag") {
        const muster = ["v", ".", "v", "^", ".", "^", "v", "^"];
        for (let i = 0, t = g.t; t < ende - 1e-6; i++, t += 2 * s16) {
          const x = muster[i % muster.length]; if (x === ".") continue;
          const runter = x === "v", saiten = runter ? m : m.slice(-4).reverse(), st = (runter ? 0.85 : 0.6) * (i % 4 === 0 ? 1 : 0.85);
          saiten.forEach((mi, j) => gt.push({ t, d: Math.min(4 * s16, ende - t) + 0.02, midi: mi, staerke: st * (1 - j * 0.04), versatz: j * (runter ? 9 : 7) }));
        }
      } else if (pr.spiel === "finger") {
        for (let i = 0, t = g.t; t < ende - 1e-6; i++, t += 2 * s16) {
          const daumen = i % 3 === 0;
          gt.push({ t, d: ende - t + 0.1, midi: daumen ? m[0] : m[[2, 3, 4, 3][i % 4] % m.length], staerke: daumen ? 0.85 : 0.6 + rnd() * 0.1 });
        }
      } else if (pr.spiel === "gedaempft") {
        for (let st = 0; st < Math.round(g.d * n); st++) {
          const t = g.t + st * s16, imAnf = anf.includes(st % n);
          if (!imAnf && rnd() < 0.3) continue;
          gt.push({ t, d: s16 * 0.9, midi: m[0] + (imAnf && rnd() < 0.3 ? 12 : 0), staerke: imAnf ? 0.95 : 0.55 });
          if (imAnf) gt.push({ t, d: s16 * 0.9, midi: m[1] ?? m[0] + 7, staerke: 0.7 });
        }
      }
    }
    const bassNoten = [];
    for (let b = 0; b < TK; b++) anf.forEach((s, j) => { if (j % 2) return; const t = b + s / n, mm = bassV.find((x) => t >= x.t - 1e-6 && t < x.t + x.d - 1e-6)?.midi ?? []; if (mm.length) bassNoten.push({ t, d: Math.min(((anf[j + 2] ?? n) - s) / n, 1) - 0.03, midi: Math.min(...mm), staerke: 0.7 }); });
    const p = PR.neuesProjekt({ rate: RATE }); p.kammerton = 440;
    const spur = (q, opt) => { q = { anzahl: TK + 1, bpm: pr.bpm, taktart: pr.taktart, kammerton: 440, seed: sd, ...q }; const sp = PR.erzeugteSpurDazu(p, q, opt); return { id: sp.id, kanaele: spurRechnen(q, RATE).kanaele }; };
    const kick = Array.from({ length: n }, (_, i) => (i === 0 ? "x" : anf.indexOf(i) === 2 ? "x_" : ".")).join(" ");
    const hat = Array.from({ length: n }, (_, i) => (anf.includes(i) ? "x_" : ".")).join(" ");
    const hall = pr.stimme === "schwelle" ? { anteil: 38, nachhall: 3.4 } : { anteil: 22, nachhall: 1.9 };
    const spuren = [
      spur({ erzeuger: "gitarre@0.1.0", stimme: pr.stimme, werte: werteVon("gitarre@0.1.0", pr.stimme, pr.variante), noten: gt, mensch: { rolle: "tasten", seed: sd, gemeinsamSeed: sd } }, { name: `Gitarre · ${pr.variante}`, typ: "synth", pegel: -3, raum: hall }),
      spur({ erzeuger: "bass@0.1.0", stimme: "rund", werte: werteVon("bass@0.1.0", "rund", "weich"), noten: bassNoten, mensch: { rolle: "bass", seed: sd + 1, gemeinsamSeed: sd } }, { name: "Bass", typ: "bass", pegel: -11 }),
      spur({ erzeuger: "drums@0.1.0", stimme: "kick", werte: werteVon("drums@0.1.0", "kick"), takte: [kick], anzahl: TK, swing: 0, versatz: 0, mensch: { rolle: "kick", seed: sd + 2, gemeinsamSeed: sd } }, { name: "Kick", typ: "drums", pegel: -14 }),
      spur({ erzeuger: "drums@0.1.0", stimme: "hat", werte: werteVon("drums@0.1.0", "hat"), takte: [hat], anzahl: TK, swing: 0, versatz: 0, mensch: { rolle: "hat", seed: sd + 3, gemeinsamSeed: sd } }, { name: "Hi-Hat", typ: "drums", pegel: -22, pan: 0.2 }),
    ];
    const name = `gitarre-${pr.key}`;
    console.log(`${pr.text}: ${gt.length} Saitentöne`);
    speichern(join(ziel, `${name}.wav`), await mischen(p, spuren));
    liste.push({ datei: `${name}.mp3`, ...pr, sekunden: Math.round(TK * ME.taktSek(pr.bpm, a)), griffe: griffe.map((g) => `T${Math.floor(g.t) + 1} ${g.art}: ${g.midi.map(H.midiName).join(" ")}`) });
  }
  writeFileSync(join(ziel, "gitarre.json"), JSON.stringify(liste, null, 1));
} else if (modus === "bass") {
  // Phase 3, Schritt b: Bass 0.2.0. Sechs Proben – die zwei neuen Stimmen (Muted, verzerrt) in je zwei Varianten und zwei E-Bass-Farben
  // aus 0.1.0, jede mit eigener Linie, Taktart, Modus und Startwert. Dazu Drums und leise die Schwellen-Gitarre (Urteil «gut»).
  const ME = await imp("composer/kern/metrum.js");
  mkdirSync(ziel, { recursive: true });
  const liste = [];
  const PROBEN = [
    { key: "muted-schaumstoff", stimme: "gedaempft", variante: "Schaumstoff", taktart: "4/4", modus: "aeolisch", zentrum: 9, bpm: 92, linie: "achtel", text: "Muted Bass, Schaumstoff: Achtel mit Durchgangstönen, kurz und rund (4/4, A äolisch)" },
    { key: "muted-filz", stimme: "gedaempft", variante: "Filz tief", taktart: "7/8", modus: "dorisch", zentrum: 2, bpm: 104, linie: "riff", text: "Muted Bass, Filz tief: Riff auf den Gruppen 2+2+3 mit Auftakt, fast nur Anschlag (7/8, D dorisch)" },
    { key: "verzerrt-postrock", stimme: "verzerrt", variante: "Post-Rock", taktart: "4/4", modus: "lydisch", zentrum: 5, bpm: 68, linie: "puls", text: "verzerrter Bass, Post-Rock: Achtelpuls auf dem Grundton, Fundament sauber, oben knurrend (4/4, F lydisch)" },
    { key: "verzerrt-angeraut", stimme: "verzerrt", variante: "angeraut", taktart: "11/8", modus: "mixolydisch", zentrum: 0, bpm: 88, linie: "riff", text: "verzerrter Bass, angeraut: Riff auf den Gruppen 3+3+3+2 (11/8, C mixolydisch)" },
    { key: "ebass-fretless", stimme: "ebass", variante: "Fretless", taktart: "5/4", modus: "phrygisch", zentrum: 4, bpm: 76, linie: "melodie", text: "E-Bass Fretless (aus 0.1.0): singende Linie in langen Tönen (5/4, E phrygisch)" },
    { key: "ebass-plektrum", stimme: "ebass", variante: "Plektrum", taktart: "6/8", modus: "dorisch", zentrum: 7, bpm: 120, linie: "achtel", text: "E-Bass mit Plektrum (aus 0.1.0): treibende Achtel (6/8, G dorisch)" },
  ];
  for (const [k, pr] of PROBEN.entries()) {
    const TK = 8, a = ME.taktartLesen(pr.taktart), n = ME.schritte(a), anf = ME.gruppenAnfaenge(a), sd = seed * 1000 + k * 11 + 5, s16 = 1 / n;
    let x0 = sd; const rnd = () => ((x0 = (Math.imul(x0, 1664525) + 1013904223) >>> 0) / 4294967296);
    const v = H.verlaufErzeugen({ zentrum: pr.zentrum, modus: pr.modus, seed: sd, abschnitte: [{ takte: 4, kurve: "steigt", hoehe: 0.5 }, { takte: 4, kurve: "plateau", hoehe: 0.6 }], bruch: 35, wandel: 45, wiederkehr: 55, statementTakte: 4 });
    const bassV = H.voicingsFuer(v.ereignisse, "bass", { bruch: 35, seed: sd, zentrum: pr.zentrum, modus: pr.modus });
    const flaeche = H.voicingsFuer(v.ereignisse, "gitarre", { bruch: 35, seed: sd, zentrum: pr.zentrum, modus: pr.modus }).filter((g) => g.midi.length);
    const stufen = H.MODI[pr.modus].stufen, inLeiter = (m) => stufen.includes((((m - pr.zentrum) % 12) + 12) % 12);
    const wurzel = (t) => { const mm = bassV.find((x) => t >= x.t - 1e-6 && t < x.t + x.d - 1e-6)?.midi ?? []; return mm.length ? Math.min(...mm) : null; };
    const schrittZu = (von, nach) => { const r = nach > von ? 1 : -1; let m = von + r; while (!inLeiter(m) && Math.abs(m - von) < 3) m += r; return m; };
    const bn = [];
    for (let b = 0; b < TK; b++) {
      const r = wurzel(b), rn = wurzel(b + 1) ?? r; if (r == null) continue;
      if (pr.linie === "achtel") for (let s = 0; s < n; s += 2) {
        const t = b + s / n, letzte = s >= n - 2, gr = anf.includes(s);
        const m = gr ? r : letzte ? schrittZu(r, rn + (rn < r ? 12 : 0)) : [r, r + 12, r + 7, r][(s / 2) % 4];
        bn.push({ t, d: 2 * s16 * 0.85, midi: m, staerke: gr ? 0.9 : 0.65 + rnd() * 0.1 });
      } else if (pr.linie === "riff") {
        anf.forEach((s, j) => {
          const t = b + s / n, l = ((anf[j + 1] ?? n) - s);
          bn.push({ t, d: Math.min(l, 3) * s16 * 0.9, midi: j === 2 ? r + 7 : j === 3 ? r + 10 - (inLeiter(r + 10) ? 0 : 1) : r, staerke: j ? 0.75 : 0.95 });
          if (l >= 3 && rnd() < 0.7) bn.push({ t: t + (l - 1) * s16, d: s16 * 0.8, midi: r + 12, staerke: 0.55 });
        });
        bn.push({ t: b + (n - 1) * s16, d: s16 * 0.8, midi: schrittZu(rn + 12, rn) - 12 + 12, staerke: 0.6 });
      } else if (pr.linie === "puls") for (let s = 0; s < n; s += 2) bn.push({ t: b + s / n, d: 2 * s16 * 0.95, midi: r, staerke: s === 0 ? 0.95 : s % 8 === 0 ? 0.85 : 0.7 });
      else if (pr.linie === "melodie") {
        const ziel = [r, r + 7, r + 3 + (inLeiter(r + 3) ? 0 : 1), r + 12][b % 4];
        bn.push({ t: b, d: 0.45, midi: r, staerke: 0.85 });
        bn.push({ t: b + 0.5, d: 0.28, midi: ziel, staerke: 0.7 });
        bn.push({ t: b + 0.8, d: 0.18, midi: schrittZu(ziel, rn + 12) , staerke: 0.6 });
      }
    }
    const kickZ = Array.from({ length: n }, (_, i) => (i === 0 ? "x!" : anf.indexOf(i) === 2 ? "x" : ".")).join(" ");
    const snZ = Array.from({ length: n }, (_, i) => (anf.indexOf(i) % 2 === 1 ? "x!" : ".")).join(" ");
    const ghZ = Array.from({ length: n }, (_, i) => (i % 2 === 1 && rnd() < 0.25 ? "g" : ".")).join(" ");
    const hatZ = Array.from({ length: n }, (_, i) => (i % 2 ? "." : anf.includes(i) ? "x" : "x_")).join(" ");
    const gt = flaeche.flatMap((g) => g.midi.map((mi, i) => ({ t: g.t, d: g.d * 0.98, midi: mi, staerke: 0.7 - i * 0.05, versatz: i * 25 })));
    const p = PR.neuesProjekt({ rate: RATE }); p.kammerton = 440;
    const spur = (q, opt) => { q = { anzahl: TK + 1, bpm: pr.bpm, taktart: pr.taktart, kammerton: 440, seed: sd, ...q }; const sp = PR.erzeugteSpurDazu(p, q, opt); return { id: sp.id, kanaele: spurRechnen(q, RATE).kanaele }; };
    const drum = (stimme, z, rolle, j, opt) => spur({ erzeuger: "drums@0.1.0", stimme, werte: werteVon("drums@0.1.0", stimme), takte: [z], anzahl: TK, swing: 0, versatz: 0, mensch: { rolle, seed: sd + j, gemeinsamSeed: sd } }, opt);
    const spuren = [
      spur({ erzeuger: "bass@0.2.0", stimme: pr.stimme, werte: werteVon("bass@0.2.0", pr.stimme, pr.variante), noten: bn, mensch: { rolle: "bass", seed: sd, gemeinsamSeed: sd } }, { name: `Bass · ${pr.variante}`, typ: "bass", pegel: -3 }),
      drum("kick", kickZ, "kick", 1, { name: "Kick", typ: "drums", pegel: -6 }),
      drum("snare", snZ, "snare", 2, { name: "Snare", typ: "drums", pegel: -9, raum: { anteil: 14, nachhall: 1.2 } }),
      drum("snare", ghZ, "ghost", 3, { name: "Ghost", typ: "drums", pegel: -20 }),
      drum("hat", hatZ, "hat", 4, { name: "Hi-Hat", typ: "drums", pegel: -18, pan: 0.15 }),
      spur({ erzeuger: "gitarre@0.1.0", stimme: "schwelle", werte: werteVon("gitarre@0.1.0", "schwelle", "weit"), noten: gt }, { name: "Gitarre Schwelle", typ: "synth", pegel: -17, raum: { anteil: 40, nachhall: 3.4 } }),
    ];
    const name = `bass-${pr.key}`;
    console.log(`${pr.text}: ${bn.length} Töne`);
    speichern(join(ziel, `${name}.wav`), await mischen(p, spuren));
    liste.push({ datei: `${name}.mp3`, ...pr, sekunden: Math.round(TK * ME.taktSek(pr.bpm, a)) });
  }
  writeFileSync(join(ziel, "bass.json"), JSON.stringify(liste, null, 1));
} else if (modus === "drums") {
  // Phase 3, Schritt c: Drums 0.2.0. Sechs Grooves mit den neuen Stimmen (akustische Snare mit Ghost-Stufen, Cross-Stick, Besen), jede
  // Probe mit eigener Taktart, eigenem Tempo, Modus und Startwert. Dazu je ein Bass, den Christian gut fand, und leise Rhodes-Akkorde.
  const ME = await imp("composer/kern/metrum.js");
  mkdirSync(ziel, { recursive: true });
  const liste = [];
  // Zeilen: «.» Pause; x/x!/x_ Schlag; g1 g2 g3 Ghost-Stufen; «rand» Rimshot; «wisch» Wischer (Besen)
  const PROBEN = [
    { key: "besen-jazz", taktart: "4/4", bpm: 132, swing: 0.28, modus: "dorisch", zentrum: 5, bass: ["ebass", "Fretless"], text: "Besen «Jazz» mit Swing: Wischer auf 1 und 3, Schläge auf 2 und 4, Ride darüber (4/4, F dorisch)",
      spuren: [["besen", "Jazz", ["wisch . . . x . . . wisch . . . x! . . g", "wisch . . . x . . g wisch . . . x! . . ."], -4], ["ride", null, ["x . . x_ x . . x_ x . . x_ x . . x_"], -16], ["kick", null, ["g . . . . . . . g . . . . . . ."], -12]] },
    { key: "fell-ghost", taktart: "7/8", bpm: 100, swing: 0, modus: "aeolisch", zentrum: 11, bass: ["gedaempft", "Filz tief"], text: "akustische Snare «hoch» mit Ghost-Stufen g1 g2 g3 zwischen den Backbeats (7/8, H äolisch)",
      spuren: [["fell", "hoch", [". g1 . g2 x! . g1 g3 . g1 . . g2 g1", ". g1 g2 . x! . g1 . g3 g1 . g2 x_ g1"], -3], ["kick", null, ["x! . . . . . . . x . . . . ."], -6], ["hat", null, ["x . x_ . x . x_ . x . x_ . x_ ."], -16]] },
    { key: "kreuz-ballade", taktart: "5/4", bpm: 72, swing: 0, modus: "lydisch", zentrum: 2, bass: ["ebass", "Fretless"], text: "Cross-Stick «Holz» als ruhige Ballade, Shaker in Achteln (5/4, D lydisch)",
      spuren: [["kreuz", "Holz", [". . . . . . x . . . . . . . . . x . . ."], -5], ["kick", null, ["x . . . . . . . . . . . x_ . . . . . . ."], -8], ["shaker", null, ["x_ . x . x_ . x . x_ . x . x_ . x . x_ . x ."], -18]] },
    { key: "fell-trocken", taktart: "12/8", bpm: 66, swing: 0, modus: "phrygisch", zentrum: 9, bass: ["gedaempft", "Schaumstoff"], text: "akustische Snare «trocken» (abgeklebt): schwerer 12/8 mit Rimshot auf der Vier und Ghosts davor (12/8, A phrygisch)",
      spuren: [["fell", "trocken", [". . . . . . x! . . . . g2 . . . . g1 . rand . . . g3 .", ". . . . . . x! . . g1 . g2 . . . . g1 . rand . g2 . g3 g1"], -3], ["kick", null, ["x! . . . . . . . . . . . x . . . x_ . . . . . . ."], -6], ["ride", null, ["x . . . x_ . x . . . x_ . x . . . x_ . x . . . x_ ."], -18]] },
    { key: "besen-hell", taktart: "6/8", bpm: 84, swing: 0, modus: "mixolydisch", zentrum: 7, bass: ["gedaempft", "Schaumstoff"], text: "Besen «hell»: lange Wischer über jede Dreiergruppe, leichte Schläge auf der Zwei (6/8, G mixolydisch)",
      spuren: [["besen", "hell", ["wisch . . . . . wisch . . . . .", "wisch . . . . . wisch . . . x_ ."], -5], ["besen", "dunkel", [". . . . . . x . . . . .", ". . . . . . x! . . . . g"], -8], ["kick", null, ["x_ . . . . . . . . . . ."], -12]] },
    { key: "fell-kreuz-11", taktart: "11/8", bpm: 96, swing: 0, modus: "dorisch", zentrum: 4, bass: ["gedaempft", "Filz tief"], text: "akustische Snare «tief offen» und Cross-Stick im Wechsel: Takt 1–4 Cross-Stick, 5–8 Snare mit Ghosts (11/8, E dorisch)",
      spuren: [["kreuz", "tief", [". . . . . . x . . . . . . . . . . . x . . .", ". . . . . . x . . . . . . . . . . . x . . .", ". . . . . . x . . . . . . . . . . . x . . .", ". . . . . . x . . . . . . . . . . . x . x_ .", ". . . . . . . . . . . . . . . . . . . . . .", ". . . . . . . . . . . . . . . . . . . . . .", ". . . . . . . . . . . . . . . . . . . . . .", ". . . . . . . . . . . . . . . . . . . . . ."], -5],
        ["fell", "tief offen", [". . . . . . . . . . . . . . . . . . . . . .", ". . . . . . . . . . . . . . . . . . . . . .", ". . . . . . . . . . . . . . . . . . . . . .", ". . . . . . . . . . . . . . . . . . . . . .", ". g1 . . g2 . x! . g1 . g2 . . g1 . g3 . . x! . g2 g1", ". g1 . g2 . . x! . . g1 g2 . . g1 g2 . . . x! g1 g3 .", ". g1 . . g2 . x! . g1 . g2 . . g1 . g3 . . x! . g2 g1", ". g2 . g1 . g3 x! . g1 g2 . g1 g3 . g2 g1 x_ g2 x! g3 x x!"], -3],
        ["kick", null, ["x! . . . . . . . . . . . x . . . . . . . . ."], -6], ["hat", null, ["x . x_ . x_ . x . x_ . x_ . x . x_ . x_ . x . x_ ."], -17]] },
  ];
  for (const [k, pr] of PROBEN.entries()) {
    const TK = 8, a = ME.taktartLesen(pr.taktart), n = ME.schritte(a), anf = ME.gruppenAnfaenge(a), sd = seed * 2000 + k * 13 + 3;
    for (const [, , zeilen] of pr.spuren) for (const z of zeilen) if (z.trim().split(/\s+/).length !== n) throw new Error(`${pr.key}: Zeile mit ${z.trim().split(/\s+/).length} statt ${n} Schritten`);
    const v = H.verlaufErzeugen({ zentrum: pr.zentrum, modus: pr.modus, seed: sd, abschnitte: [{ takte: 4, kurve: "steigt", hoehe: 0.5 }, { takte: 4, kurve: "plateau", hoehe: 0.6 }], bruch: 35, wandel: 45, wiederkehr: 55, statementTakte: 4 });
    const rhodes = H.voicingsFuer(v.ereignisse, "klavier", { bruch: 35, seed: sd, zentrum: pr.zentrum, modus: pr.modus });
    const bassV = H.voicingsFuer(v.ereignisse, "bass", { bruch: 35, seed: sd, zentrum: pr.zentrum, modus: pr.modus });
    const bn = [];
    for (let b = 0; b < TK; b++) anf.forEach((s, j) => { const t = b + s / n, mm = bassV.find((x) => t >= x.t - 1e-6 && t < x.t + x.d - 1e-6)?.midi ?? []; if (mm.length) bn.push({ t, d: ((anf[j + 1] ?? n) - s) / n * 0.85, midi: Math.min(...mm) + (j === 2 ? 7 : 0), staerke: j ? 0.7 : 0.9 }); });
    const p = PR.neuesProjekt({ rate: RATE }); p.kammerton = 440;
    const spur = (q, opt) => { q = { anzahl: TK + 1, bpm: pr.bpm, taktart: pr.taktart, kammerton: 440, seed: sd, ...q }; const sp = PR.erzeugteSpurDazu(p, q, opt); return { id: sp.id, kanaele: spurRechnen(q, RATE).kanaele }; };
    const rolle = (st) => (st === "kick" ? "kick" : st === "hat" || st === "ride" ? "hat" : st === "shaker" ? "perkussion" : "snare");
    const spuren = pr.spuren.map(([st, variante, takte, pegel], j) => spur({ erzeuger: "drums@0.2.0", stimme: st, werte: werteVon("drums@0.2.0", st, variante ?? undefined), takte, anzahl: TK, swing: pr.swing, versatz: 0, mensch: { rolle: rolle(st), seed: sd + j, gemeinsamSeed: sd } },
      { name: `${st}${variante ? ` · ${variante}` : ""}`, typ: "drums", pegel, pan: st === "ride" ? 0.25 : st === "shaker" ? -0.3 : st === "kreuz" ? -0.08 : 0, raum: st === "kick" ? null : { anteil: 18, nachhall: 1.5 } }));
    spuren.push(spur({ erzeuger: "bass@0.2.0", stimme: pr.bass[0], werte: werteVon("bass@0.2.0", pr.bass[0], pr.bass[1]), noten: bn, mensch: { rolle: "bass", seed: sd + 20, gemeinsamSeed: sd } }, { name: `Bass · ${pr.bass[1]}`, typ: "bass", pegel: -7 }));
    spuren.push(spur({ erzeuger: "synth@0.2.0", stimme: "velvet", werte: { patch: "velvetRhodes" }, noten: noten(rhodes, { neuJeTakt: true, staerke: 0.5, auftakt: true }), mensch: { rolle: "tasten", seed: sd + 21, gemeinsamSeed: sd } }, { name: "Rhodes", typ: "synth", pegel: -15, raum: { anteil: 24, nachhall: 2.2 } }));
    const name = `drums-${pr.key}`;
    console.log(pr.text);
    speichern(join(ziel, `${name}.wav`), await mischen(p, spuren));
    liste.push({ datei: `${name}.mp3`, key: pr.key, taktart: pr.taktart, bpm: pr.bpm, modus: pr.modus, text: pr.text, sekunden: Math.round(TK * ME.taktSek(pr.bpm, a)), spuren: pr.spuren.map(([st, va, z]) => ({ stimme: st, variante: va, zeilen: z })) });
  }
  writeFileSync(join(ziel, "drums.json"), JSON.stringify(liste, null, 1));
} else if (modus === "klavier") {
  // Phase 3, Schritt d: Klavier 0.1.0. Sechs Proben, jede mit eigener Spielweise, Taktart, Tempo, Modus, Variante und Startwert. Griffe
  // aus harmonik.js (links Grundton/Quinte/Oktave, rechts eng), Timing mit dem Profil «tasten». Leise Begleitung aus Klängen mit Urteil
  // «gut», gestreut: Bass Muted «Schaumstoff», Muted «Filz tief» oder E-Bass «Fretless»; Drums Snare «hoch» mit Ghost-Stufen oder Cross-Stick.
  const ME = await imp("composer/kern/metrum.js");
  mkdirSync(ziel, { recursive: true });
  const liste = [];
  const PROBEN = [
    { key: "akkorde-pedal", stimme: "akustisch", variante: "Flügel warm", werte: { pedal: 35 }, taktart: "4/4", modus: "lydisch", zentrum: 5, bpm: 66, spiel: "akkorde", bass: ["ebass", "Fretless"], drums: "kreuz",
      text: "Flügel warm: Akkorde mit Pedal, leicht gebrochen angeschlagen, rechte Hand auf «zwei und» leise wiederholt; Pedalwechsel mit jedem Klang (4/4, F lydisch, 66 BPM)" },
    { key: "arpeggien", stimme: "akustisch", variante: "Flügel hell", werte: { pedal: 35 }, taktart: "12/8", modus: "dorisch", zentrum: 2, bpm: 72, spiel: "arpeggien", bass: ["gedaempft", "Schaumstoff"], drums: "fell",
      text: "Flügel hell: Arpeggien in Achteln über zwei Oktaven auf und ab, links der Bass je Takt, Pedal je Takt (12/8, D dorisch, 72 BPM)" },
    { key: "ostinato", stimme: "akustisch", variante: "Pianino Filz", werte: {}, taktart: "7/8", modus: "aeolisch", zentrum: 9, bpm: 112, spiel: "ostinato", bass: ["gedaempft", "Filz tief"], drums: "kreuz",
      text: "Pianino mit Filz (Moderator): Minimal-Ostinato, eine Figur aus fünf Tönen läuft in Achteln gegen den Siebener, links auf den Gruppen 2+2+3, ohne Pedal (7/8, A äolisch, 112 BPM)" },
    { key: "einzeltoene", stimme: "akustisch", variante: "Upright", werte: { pedal: 30 }, taktart: "5/4", modus: "phrygisch", zentrum: 4, bpm: 60, spiel: "einzeltoene", bass: ["ebass", "Fretless"], drums: "fell",
      text: "Upright: sparsame Einzeltöne mit viel Raum, ab und zu ein Zweiklang, links ein tiefer Ton bei jedem Klangwechsel (5/4, E phrygisch, 60 BPM)" },
    { key: "praepariert-perkussiv", stimme: "praepariert", variante: "gemischt", werte: {}, taktart: "11/8", modus: "dorisch", zentrum: 7, bpm: 96, spiel: "perkussiv", bass: ["gedaempft", "Filz tief"], drums: "fell",
      text: "präpariertes Klavier, gemischt (Schraube, Radiergummi, Papier, Münze je Taste, ein Viertel der Tasten frei): perkussives Muster auf den Gruppen 3+3+3+2 mit Antworten oben (11/8, G dorisch, 96 BPM)" },
    { key: "wechsel", stimme: "akustisch", variante: "Flügel warm", werte: { pedal: 40 }, taktart: "6/8", modus: "mixolydisch", zentrum: 2, bpm: 84, spiel: "wechsel", bass: ["gedaempft", "Schaumstoff"], drums: "kreuz", praep: "Schraube",
      text: "akustisch und präpariert im Wechsel: ungerade Takte Flügel warm (Klang und Achtel), gerade Takte antwortet das präparierte Klavier «Schraube» eine Oktave höher (6/8, D mixolydisch, 84 BPM)" },
  ];
  for (const [k, pr] of PROBEN.entries()) {
    const TK = 8, a = ME.taktartLesen(pr.taktart), n = ME.schritte(a), anf = ME.gruppenAnfaenge(a), sd = seed * 3000 + k * 17 + 9, s16 = 1 / n, a8 = 2 * s16;
    let x0 = sd; const rnd = () => ((x0 = (Math.imul(x0, 1664525) + 1013904223) >>> 0) / 4294967296);
    const v = H.verlaufErzeugen({ zentrum: pr.zentrum, modus: pr.modus, seed: sd, abschnitte: [{ takte: 4, kurve: "steigt", hoehe: 0.5 }, { takte: 4, kurve: "plateau", hoehe: 0.6 }], bruch: 35, wandel: 45, wiederkehr: 55, statementTakte: 4 });
    const griffe = H.voicingsFuer(v.ereignisse, "klavier", { bruch: 35, seed: sd, zentrum: pr.zentrum, modus: pr.modus }).filter((g) => g.midi.length);
    const bassV = H.voicingsFuer(v.ereignisse, "bass", { bruch: 35, seed: sd, zentrum: pr.zentrum, modus: pr.modus });
    const griffBei = (t) => griffe.find((g) => t >= g.t - 1e-6 && t < g.t + g.d - 1e-6) ?? griffe.at(-1);
    const haende = (g) => { const nl = Number(/links (\d)/.exec(g.art)?.[1] ?? 1), m = [...g.midi]; return { links: m.slice(0, nl), rechts: m.slice(nl).sort((x, y) => x - y) }; };
    const kl = [], pp = [];   // Noten akustisch, präpariert
    const ton = (ziel, t, d, midi, staerke, versatz = 0) => ziel.push({ t, d: Math.max(0.02, d), midi, staerke: Math.min(1, staerke), versatz });
    if (pr.spiel === "akkorde") {
      for (const g of griffe) {
        const { links, rechts } = haende(g), ende = g.t + g.d;   // Pedal hält bis zum nächsten Klang
        links.forEach((m, j) => ton(kl, g.t, ende - g.t + 0.04, m, 0.72 - j * 0.08, j * 6));
        rechts.forEach((m, j) => ton(kl, g.t, ende - g.t + 0.04, m, 0.6 + (j === rechts.length - 1 ? 0.08 : 0), 14 + j * 11 + rnd() * 4));
        for (let b = Math.ceil(g.t + 1e-6); b < ende - 0.3; b++) rechts.forEach((m, j) => ton(kl, b + 0.375, ende - b - 0.375 + 0.04, m, 0.36 + (j === rechts.length - 1 ? 0.06 : 0), j * 9));
        if (g.d >= 1) for (let b = Math.floor(g.t); b < ende - 1e-6; b++) if (b > g.t + 1e-6) ton(kl, b, ende - b + 0.04, links[0], 0.5);
      }
    } else if (pr.spiel === "arpeggien") {
      for (let b = 0; b < TK; b++) {
        const g = griffBei(b), { links, rechts } = haende(g), reihe = [...rechts, ...rechts.map((m) => m + 12)].filter((m) => m <= 91).sort((x, y) => x - y);
        const hin = [...reihe, ...reihe.slice(1, -1).reverse()];
        ton(kl, b, 1.04, links[0], 0.74); if (links[1]) ton(kl, b + 0.5, 0.54, links[1], 0.5);
        for (let i = 0; i < 12; i++) { const t = b + i * a8; ton(kl, t, b + 1 - t + 0.04, hin[(i + (b % 2) * 3) % hin.length], (i % 3 === 0 ? 0.62 : 0.44) + rnd() * 0.08); }
      }
    } else if (pr.spiel === "ostinato") {
      const figur = [0, 2, 1, 3, 2];   // fünf Töne gegen sieben Achtel: die Figur verschiebt sich jeden Takt
      let z = 0;
      for (let b = 0; b < TK; b++) {
        for (let i = 0; i < 7; i++, z++) {
          const t = b + i * a8, g = griffBei(t), { rechts } = haende(g), m = rechts[figur[z % 5] % rechts.length];
          ton(kl, t, a8 * 0.8, m, (anf.includes(i * 2) ? 0.66 : 0.48) + rnd() * 0.06);
        }
        anf.forEach((s, j) => { const t = b + s / n, { links } = haende(griffBei(t)), l = ((anf[j + 1] ?? n) - s) / n; ton(kl, t, l * 0.92, j === 2 ? links.at(-1) : links[0], j ? 0.55 : 0.7); });
      }
    } else if (pr.spiel === "einzeltoene") {
      let vorher = null;
      for (const g of griffe) { const { links } = haende(g); ton(kl, g.t, g.d + 0.05, links[0], 0.62); }
      for (let b = 0; b < TK; b++) {
        const zahl = 1 + Math.floor(rnd() * 3);
        for (let i = 0; i < zahl; i++) {
          const t = b + Math.floor(rnd() * 10) * a8, g = griffBei(t), { rechts } = haende(g);
          const kand = [...rechts, ...rechts.map((m) => m + 12)].filter((m) => m <= 88), m = vorher != null && rnd() < 0.6 ? kand.reduce((x, y) => (Math.abs(y - vorher) < Math.abs(x - vorher) && y !== vorher ? y : x)) : kand[Math.floor(rnd() * kand.length)];
          ton(kl, t, 0.25 + rnd() * 0.5, m, 0.42 + rnd() * 0.2); vorher = m;
          if (rnd() < 0.2) ton(kl, t, 0.4, kand[Math.max(0, kand.indexOf(m) - 2)] ?? m - 5, 0.34, 18);
        }
      }
    } else if (pr.spiel === "perkussiv") {
      const muster = "x . . x . . x . x . . x . . x . . x . x . .".split(" "), oben = ". . . . . x . . . . . . . . . . x . . . . x".split(" ");
      for (let b = 0; b < TK; b++) for (let s = 0; s < n; s++) {
        const t = b + s / n, g = griffBei(t), { links, rechts } = haende(g), gr = anf.indexOf(s);
        if (muster[s] === "x") { const m = gr >= 0 ? links[0] + [0, 7, 12, 5][gr] : rechts[s % rechts.length] - 12; ton(pp, t, 3 * s16, m, gr === 0 ? 0.9 : gr > 0 ? 0.72 : 0.5 + rnd() * 0.1); }
        if (oben[s] === "x" || (b % 2 && s === 13)) ton(pp, t, 2 * s16, rechts.at(-1) + 12 - (b % 4 === 3 ? 2 : 0), 0.55 + rnd() * 0.1);
      }
    } else if (pr.spiel === "wechsel") {
      for (let b = 0; b < TK; b++) {
        const g = griffBei(b), { links, rechts } = haende(g);
        if (b % 2 === 0) {
          links.forEach((m, j) => ton(kl, b, 1.04, m, 0.68, j * 6));
          rechts.forEach((m, j) => ton(kl, b, 1.04, m, 0.56, 12 + j * 10));
          [3, 4, 5].forEach((i, j) => ton(kl, b + i * a8, 1 - i * a8 + 0.04, rechts[(j + 1) % rechts.length], 0.46 + rnd() * 0.06));
        } else {
          const motiv = [rechts.at(-1), rechts[1] ?? rechts[0], rechts.at(-1), rechts[0], rechts[1] ?? rechts[0], rechts.at(-2) ?? rechts[0]];
          motiv.forEach((m, i) => { if (i === 2 && b % 4 === 1) return; ton(pp, b + i * a8, a8 * 1.6, m, (i % 3 === 0 ? 0.74 : 0.55) + rnd() * 0.06); });
          ton(kl, b, 1.04, links[0], 0.45);
        }
      }
    }
    // leise Begleitung: Bass auf den Gruppen, Drums je nach Probe
    const bn = [];
    for (let b = 0; b < TK; b++) anf.forEach((s, j) => {
      if (pr.spiel === "einzeltoene" && j) return;
      const t = b + s / n, mm = bassV.find((x) => t >= x.t - 1e-6 && t < x.t + x.d - 1e-6)?.midi ?? [];
      if (mm.length) bn.push({ t, d: (((anf[j + 1] ?? n) - s) / n) * 0.85, midi: Math.min(...mm) + (j === 2 && pr.bass[0] === "gedaempft" ? 7 : 0), staerke: j ? 0.66 : 0.85 });
    });
    const zeile = (f) => Array.from({ length: n }, (_, i) => f(i) ?? ".").join(" ");
    const drumZeilen = pr.drums === "kreuz"
      ? [0, 1].map((v2) => zeile((i) => { const g = anf.indexOf(i); return g === anf.length - 1 || (g === 1 && anf.length > 2) ? (v2 && g === 1 ? "x_" : "x") : null; }))
      : [0, 1].map((v2) => zeile((i) => { const g = anf.indexOf(i); if (g === 1 || (g === 3 && anf.length > 3)) return "x"; if (g === 0) return null; return i % 2 === 1 ? ((i * 7 + v2 * 3) % 5 === 0 ? "g2" : (i * 3 + v2) % 4 === 0 ? "g1" : null) : (i * 5 + v2) % 7 === 0 ? "g3" : null; }));
    const p = PR.neuesProjekt({ rate: RATE }); p.kammerton = 440;
    const spur = (q, opt) => { q = { anzahl: TK + 1, bpm: pr.bpm, taktart: pr.taktart, kammerton: 440, seed: sd, ...q }; const sp = PR.erzeugteSpurDazu(p, q, opt); return { id: sp.id, kanaele: spurRechnen(q, RATE).kanaele }; };
    const hall = { anteil: 24, nachhall: 2.4 };
    const spuren = [];
    if (kl.length) spuren.push(spur({ erzeuger: "klavier@0.1.0", stimme: pr.stimme, werte: { ...werteVon("klavier@0.1.0", pr.stimme, pr.variante), ...pr.werte }, noten: kl, mensch: { rolle: "tasten", seed: sd, gemeinsamSeed: sd } }, { name: `Klavier · ${pr.variante}`, typ: "synth", pegel: -3, raum: hall }));
    if (pp.length) spuren.push(spur({ erzeuger: "klavier@0.1.0", stimme: "praepariert", werte: werteVon("klavier@0.1.0", "praepariert", pr.praep ?? pr.variante), noten: pp, mensch: { rolle: "tasten", seed: sd + 5, gemeinsamSeed: sd } }, { name: `präpariert · ${pr.praep ?? pr.variante}`, typ: "synth", pegel: pr.stimme === "praepariert" ? -3 : -5, pan: pr.stimme === "praepariert" ? 0 : 0.12, raum: hall }));
    spuren.push(spur({ erzeuger: "bass@0.2.0", stimme: pr.bass[0], werte: werteVon("bass@0.2.0", pr.bass[0], pr.bass[1]), noten: bn, mensch: { rolle: "bass", seed: sd + 1, gemeinsamSeed: sd } }, { name: `Bass · ${pr.bass[1]}`, typ: "bass", pegel: -15 }));
    const dv = pr.drums === "kreuz" ? "Holz" : "hoch";
    spuren.push(spur({ erzeuger: "drums@0.2.0", stimme: pr.drums, werte: werteVon("drums@0.2.0", pr.drums, dv), takte: drumZeilen, anzahl: TK, swing: 0, versatz: 0, mensch: { rolle: "snare", seed: sd + 2, gemeinsamSeed: sd } }, { name: `${pr.drums} · ${dv}`, typ: "drums", pegel: -17, pan: -0.1, raum: { anteil: 18, nachhall: 1.5 } }));
    const name = `klavier-${pr.key}`;
    console.log(`${pr.text}: ${kl.length} + ${pp.length} Töne\n  Drums ${drumZeilen.join(" | ")}`);
    speichern(join(ziel, `${name}.wav`), await mischen(p, spuren));
    liste.push({ datei: `${name}.mp3`, ...pr, sekunden: Math.round(TK * ME.taktSek(pr.bpm, a)), drumZeilen, griffe: griffe.map((g) => `T${Math.floor(g.t) + 1} ${g.art}: ${g.midi.map(H.midiName).join(" ")}`) });
  }
  writeFileSync(join(ziel, "klavier.json"), JSON.stringify(liste, null, 1));
} else if (modus === "streicher") {
  // Phase 3, Schritt e: Streicher 0.1.0. Sechs Proben, jede mit eigener Spielweise, Taktart, Tempo, Modus, Variante und Startwert.
  // Lagen aus harmonik.js (Fläche, vier Stimmen), Timing mit dem Profil «flaeche». Leise Begleitung aus Klängen mit Urteil «gut»:
  // Bass Muted «Schaumstoff», Muted «Filz tief» oder E-Bass «Fretless»; Drums Snare «hoch» mit Ghost-Stufen oder Cross-Stick «Holz».
  const ME = await imp("composer/kern/metrum.js");
  mkdirSync(ziel, { recursive: true });
  const liste = [];
  const PROBEN = [
    { key: "warm-liegend", stimme: "ensemble", variante: "warm", werte: {}, taktart: "4/4", modus: "dorisch", zentrum: 2, bpm: 60, spiel: "liegend", bass: ["ebass", "Fretless"], drums: "kreuz",
      text: "Ensemble warm: liegende Klänge, die Stimmen wechseln nacheinander (erst unten, dann oben), jeder Ton reicht in den nächsten (4/4, D dorisch, 60 BPM)" },
    { key: "hell-oberstimme", stimme: "ensemble", variante: "warm", werte: {}, taktart: "12/8", modus: "aeolisch", zentrum: 9, bpm: 66, spiel: "oberstimme", bass: ["gedaempft", "Schaumstoff"], drums: "fell",
      text: "drei Stimmen liegen warm, darüber singt eine helle Oberstimme (fünf Spielerinnen) eine Linie in punktierten Vierteln, unten Celli und Bässe (12/8, A äolisch, 66 BPM)" },
    { key: "warm-weit", stimme: "ensemble", variante: "warm", werte: {}, taktart: "7/8", modus: "mixolydisch", zentrum: 7, bpm: 76, spiel: "liegend", weit: true, bass: ["gedaempft", "Filz tief"], drums: "kreuz",
      text: "Ensemble warm, weit gesetzt: die Oberstimme eine Oktave höher, Celli und Bässe eine Oktave unter der tiefsten Stimme, liegende Klänge über dem Siebener (7/8, G mixolydisch, 76 BPM)" },
    { key: "daempfer-schwellen", stimme: "ensemble", variante: "Dämpfer", werte: { ansatz: 1500 }, taktart: "5/4", modus: "phrygisch", zentrum: 4, bpm: 56, spiel: "schwellen", bass: ["ebass", "Fretless"], drums: "kreuz",
      text: "mit Dämpfer: jeder Klang schwillt langsam aus dem Nichts an und setzt wieder ab, dazwischen Stille (5/4, E phrygisch, 56 BPM)" },
    { key: "flautando-hoch", stimme: "ensemble", variante: "Flautando", werte: {}, taktart: "6/8", modus: "lydisch", zentrum: 5, bpm: 72, spiel: "hoch", bass: ["gedaempft", "Schaumstoff"], drums: "fell",
      text: "Flautando am Griffbrett: die Klänge eine Oktave höher, zwei Stimmen liegen, zwei wiegen im Dreier (6/8, F lydisch, 72 BPM)" },
    { key: "tremolo-steg", stimme: "tremolo", variante: "dicht", werte: {}, taktart: "11/8", modus: "dorisch", zentrum: 0, bpm: 84, spiel: "tremolo", bass: ["gedaempft", "Filz tief"], drums: "fell", steg: "am Steg",
      text: "Tremolo: Takte 1–4 dicht, Takte 5–8 antwortet oben ein Tremolo am Steg, unten bleibt das Ensemble warm liegen (11/8, C dorisch, 84 BPM)" },
  ];
  for (const [k, pr] of PROBEN.entries()) {
    const TK = 8, a = ME.taktartLesen(pr.taktart), n = ME.schritte(a), anf = ME.gruppenAnfaenge(a), sd = seed * 5000 + k * 19 + 3, a8 = 2 / n;
    let x0 = sd; const rnd = () => ((x0 = (Math.imul(x0, 1664525) + 1013904223) >>> 0) / 4294967296);
    const v = H.verlaufErzeugen({ zentrum: pr.zentrum, modus: pr.modus, seed: sd, abschnitte: [{ takte: 4, kurve: "steigt", hoehe: 0.5 }, { takte: 4, kurve: "plateau", hoehe: 0.6 }], bruch: 25, wandel: 40, wiederkehr: 55, statementTakte: 4 });
    const lagen = H.voicingsFuer(v.ereignisse, "flaeche", { bruch: 25, seed: sd, zentrum: pr.zentrum, modus: pr.modus, stimmen: 4 }).filter((g) => g.midi.length).map((g) => ({ ...g, midi: [...g.midi].sort((x, y) => x - y) }));
    const bassV = H.voicingsFuer(v.ereignisse, "bass", { bruch: 25, seed: sd, zentrum: pr.zentrum, modus: pr.modus });
    const lageBei = (t) => lagen.find((g) => t >= g.t - 1e-6 && t < g.t + g.d - 1e-6) ?? lagen.at(-1);
    const st1 = [], st2 = [], st3 = [];   // Noten der Hauptstimme, einer zweiten Stimme (andere Variante) und der tiefen Lage (Celli und Bässe)
    const ton = (ziel2, t, d, midi, staerke, versatz = 0) => { if (t < TK) ziel2.push({ t, d: Math.max(0.03, Math.min(d, TK + 0.4 - t)), midi, staerke: Math.min(1, staerke), versatz }); };
    if (pr.spiel === "liegend") {
      // jede Stimme wechselt etwas später als die darunter; jeder Ton überlappt den nächsten (Bogenwechsel ohne Loch)
      for (const g of lagen) g.midi.forEach((m, j) => ton(st1, g.t + j * 0.06, g.d + 0.1, m + (pr.weit && j === g.midi.length - 1 ? 12 : 0), 0.62 + (j === g.midi.length - 1 ? 0.1 : 0) - (j === 0 ? 0 : 0.04), rnd() * 20));
    } else if (pr.spiel === "oberstimme") {
      for (const g of lagen) g.midi.slice(0, -1).forEach((m, j) => ton(st1, g.t, g.d + 0.06, m, 0.52, j * 18));
      let vorher = null;
      for (let b = 0; b < TK; b++) for (let i = 0; i < 4; i++) {
        const t = b + i * 0.25, g = lageBei(t), kand = [...g.midi.slice(1), ...g.midi.slice(1).map((m) => m + 12)].filter((m) => m >= 64 && m <= 88);
        if (i === 3 && rnd() < 0.45) continue;   // Atem
        const m = vorher == null ? kand[Math.floor(kand.length / 2)] : kand.filter((x) => x !== vorher).reduce((x, y) => (Math.abs(y - vorher) + rnd() * 2 < Math.abs(x - vorher) + rnd() * 2 ? y : x));
        ton(st2, t, i === 2 && rnd() < 0.4 ? 0.5 : 0.27, m, (i === 0 ? 0.78 : 0.62) + rnd() * 0.08); vorher = m;
      }
    } else if (pr.spiel === "schwellen") {
      // je Takt höchstens ein Klang: an, halten, absetzen, dann Stille bis zum nächsten Takt
      for (let b = 0; b < TK; b++) { const g = lageBei(b), lang = b % 4 === 3 ? 0.9 : 0.62; g.midi.forEach((m, j) => ton(st1, b + j * 0.03, lang, m, 0.5 + 0.06 * j + rnd() * 0.05)); }
    } else if (pr.spiel === "hoch") {
      for (const g of lagen) g.midi.slice(0, 2).forEach((m, j) => ton(st1, g.t, g.d + 0.08, m + 12, 0.5, j * 22));
      for (let b = 0; b < TK; b++) { const g = lageBei(b), o = g.midi.slice(2).map((m) => m + 12); [0, 3].forEach((i, j) => { ton(st1, b + i * a8, 2.6 * a8, o[j % o.length], 0.58 + rnd() * 0.06); ton(st1, b + (i + 2) * a8, 1.1 * a8, o[(j + 1) % o.length], 0.44 + rnd() * 0.06); }); }
    } else if (pr.spiel === "tremolo") {
      for (const g of lagen) {
        if (g.t < 4) g.midi.forEach((m, j) => ton(st1, g.t, Math.min(g.d, 4 - g.t) + 0.04, m, 0.6 + 0.05 * j, j * 12));
        else { g.midi.slice(0, 2).forEach((m, j) => ton(st2, g.t, g.d + 0.08, m, 0.55, j * 20)); }
      }
      // ab Takt 5: oben antwortet das Tremolo am Steg in kurzen Einwürfen auf den Gruppen
      for (let b = 4; b < TK; b++) anf.forEach((s, j) => { if (j % 2 === b % 2) return; const t = b + s / n, g = lageBei(t), l = ((anf[j + 1] ?? n) - s) / n; g.midi.slice(2).forEach((m, i) => ton(st1, t, l * 0.9, m + 12, 0.7 + rnd() * 0.08, i * 9)); });
    }
    // tiefe Lage: Celli und Bässe eine Oktave unter der tiefsten Stimme (nicht beim hohen Flautando)
    if (pr.spiel === "schwellen") for (let b = 0; b < TK; b++) ton(st3, b, b % 4 === 3 ? 0.9 : 0.62, lageBei(b).midi[0] - 12, 0.55);
    else if (pr.spiel !== "hoch") for (const g of lagen) ton(st3, g.t, g.d + 0.12, g.midi[0] - 12, 0.6, 30);
    // leise Begleitung: Bass auf den Gruppen, Drums je nach Probe
    const bn = [];
    for (let b = 0; b < TK; b++) anf.forEach((s, j) => {
      if ((pr.spiel === "schwellen" || pr.spiel === "liegend") && j) return;
      const t = b + s / n, mm = bassV.find((x) => t >= x.t - 1e-6 && t < x.t + x.d - 1e-6)?.midi ?? [];
      if (mm.length) bn.push({ t, d: (pr.spiel === "liegend" ? 0.9 : ((anf[j + 1] ?? n) - s) / n * 0.85), midi: Math.min(...mm) + (j === 2 && pr.bass[0] === "gedaempft" ? 7 : 0), staerke: j ? 0.66 : 0.85 });
    });
    const zeile = (f) => Array.from({ length: n }, (_, i) => f(i) ?? ".").join(" ");
    const drumZeilen = pr.drums === "kreuz"
      ? [0, 1].map((v2) => zeile((i) => { const g = anf.indexOf(i); return g === anf.length - 1 || (g === 1 && anf.length > 2) ? (v2 && g === 1 ? "x_" : "x") : null; }))
      : [0, 1].map((v2) => zeile((i) => { const g = anf.indexOf(i); if (g === 1 || (g === 3 && anf.length > 3)) return "x"; if (g === 0) return null; return i % 2 === 1 ? ((i * 7 + v2 * 3) % 5 === 0 ? "g2" : (i * 3 + v2) % 4 === 0 ? "g1" : null) : (i * 5 + v2) % 7 === 0 ? "g3" : null; }));
    const p = PR.neuesProjekt({ rate: RATE }); p.kammerton = 440;
    const spur = (q, opt) => { q = { anzahl: TK + 1, bpm: pr.bpm, taktart: pr.taktart, kammerton: 440, seed: sd, ...q }; const sp = PR.erzeugteSpurDazu(p, q, opt); return { id: sp.id, kanaele: spurRechnen(q, RATE).kanaele }; };
    const hall = { anteil: 40, nachhall: 3.6 };
    const zweite = pr.spiel === "oberstimme" ? ["ensemble", "hell", { pult: 5, vibrato: 20, ansatz: 110 }, "Oberstimme · hell"] : ["ensemble", "warm", {}, "Ensemble · warm"];
    const erste = pr.spiel === "tremolo" ? pr.steg : pr.variante;
    const spuren = [];
    if (pr.spiel === "tremolo") {
      // Takte 1–4 «dicht» (st1 bis Takt 4), ab Takt 5 «am Steg» oben: zwei Spuren mit derselben Stimme, verschiedene Variante
      spuren.push(spur({ erzeuger: "streicher@0.1.0", stimme: "tremolo", werte: werteVon("streicher@0.1.0", "tremolo", "dicht"), noten: st1.filter((x) => x.t < 4), mensch: { rolle: "flaeche", seed: sd, gemeinsamSeed: sd } }, { name: "Tremolo · dicht", typ: "synth", pegel: -4, raum: hall }));
      spuren.push(spur({ erzeuger: "streicher@0.1.0", stimme: "tremolo", werte: werteVon("streicher@0.1.0", "tremolo", "am Steg"), noten: st1.filter((x) => x.t >= 4), mensch: { rolle: "flaeche", seed: sd + 4, gemeinsamSeed: sd } }, { name: "Tremolo · am Steg", typ: "synth", pegel: -5, pan: 0.15, raum: hall }));
    } else spuren.push(spur({ erzeuger: "streicher@0.1.0", stimme: pr.stimme, werte: { ...werteVon("streicher@0.1.0", pr.stimme, pr.variante), ...pr.werte }, noten: st1, mensch: { rolle: "flaeche", seed: sd, gemeinsamSeed: sd } }, { name: `Streicher · ${pr.variante}`, typ: "synth", pegel: -4, raum: hall }));
    if (st2.length) spuren.push(spur({ erzeuger: "streicher@0.1.0", stimme: zweite[0], werte: { ...werteVon("streicher@0.1.0", zweite[0], zweite[1]), ...zweite[2] }, noten: st2, mensch: { rolle: pr.spiel === "oberstimme" ? "melodie" : "flaeche", seed: sd + 5, gemeinsamSeed: sd } }, { name: zweite[3], typ: "synth", pegel: pr.spiel === "oberstimme" ? -3 : -7, pan: pr.spiel === "oberstimme" ? 0.1 : -0.1, raum: hall }));
    if (st3.length) spuren.push(spur({ erzeuger: "streicher@0.1.0", stimme: "ensemble", werte: werteVon("streicher@0.1.0", "ensemble", "tief"), noten: st3, mensch: { rolle: "flaeche", seed: sd + 6, gemeinsamSeed: sd } }, { name: "Celli und Bässe · tief", typ: "synth", pegel: -7, raum: hall }));
    spuren.push(spur({ erzeuger: "bass@0.2.0", stimme: pr.bass[0], werte: werteVon("bass@0.2.0", pr.bass[0], pr.bass[1]), noten: bn, mensch: { rolle: "bass", seed: sd + 1, gemeinsamSeed: sd } }, { name: `Bass · ${pr.bass[1]}`, typ: "bass", pegel: -15 }));
    const dv = pr.drums === "kreuz" ? "Holz" : "hoch";
    if (pr.spiel !== "schwellen") spuren.push(spur({ erzeuger: "drums@0.2.0", stimme: pr.drums, werte: werteVon("drums@0.2.0", pr.drums, dv), takte: drumZeilen, anzahl: TK, swing: 0, versatz: 0, mensch: { rolle: "snare", seed: sd + 2, gemeinsamSeed: sd } }, { name: `${pr.drums} · ${dv}`, typ: "drums", pegel: -18, pan: -0.1, raum: { anteil: 18, nachhall: 1.5 } }));
    const name = `streicher-${pr.key}`;
    console.log(`${pr.text}: ${st1.length} + ${st2.length} + ${st3.length} Töne`);
    speichern(join(ziel, `${name}.wav`), await mischen(p, spuren));
    liste.push({ datei: `${name}.mp3`, ...pr, variante: erste ?? pr.variante, sekunden: Math.round(TK * ME.taktSek(pr.bpm, a)), lagen: lagen.map((g) => `T${Math.floor(g.t) + 1} ${g.art ?? ""}: ${g.midi.map(H.midiName).join(" ")}`) });
  }
  writeFileSync(join(ziel, "streicher.json"), JSON.stringify(liste, null, 1));
} else if (modus === "lead") {
  // Phase 3, Schritt f: Lead 0.1.0. Sechs Proben, jede mit eigener Melodie, Taktart, Tempo, Modus, Variante und Startwert. Die Melodie
  // entsteht aus einem Motiv (Rhythmus aus Zellen je Gruppe, Tonschritte in der Leiter, selten ein Sprung mit Gegenbewegung), das über
  // acht Takte wiederkehrt und sich wandelt: A · A′ · B · A″ · A · Sequenz · B′ · Schluss. Auf Gruppenanfängen zieht es die Linie zu
  // Tönen des Klangs. Gebundene Töne gleiten («von»). Begleitung: Streicher warm und tief, Bass und Drums mit Urteil «gut», alles leise.
  const ME = await imp("composer/kern/metrum.js");
  mkdirSync(ziel, { recursive: true });
  const liste = [];
  const PROBEN = [
    { key: "roehre-linie", stimme: "dunkel", variante: "Röhre", taktart: "4/4", modus: "dorisch", zentrum: 2, bpm: 76, lage: [57, 76], dichte: 0.6, sprung: 0.18, gebunden: 0.6, lang: 0.3, bass: ["ebass", "Fretless"], drums: "kreuz",
      text: "Lead dunkel «Röhre»: singende Linie in der Mittellage, meist Schritte, gebunden mit Gleiten (4/4, D dorisch, 76 BPM)" },
    { key: "hohl-sieben", stimme: "dunkel", variante: "hohl", taktart: "7/8", modus: "aeolisch", zentrum: 9, bpm: 104, lage: [60, 81], dichte: 0.8, sprung: 0.25, gebunden: 0.3, lang: 0.1, bass: ["gedaempft", "Filz tief"], drums: "fell",
      text: "Lead dunkel «hohl»: kurze, bewegte Motive gegen den Siebener, abgesetzt gespielt (7/8, A äolisch, 104 BPM)" },
    { key: "bogen-singend", stimme: "bogen", variante: "singend", taktart: "12/8", modus: "lydisch", zentrum: 7, bpm: 60, lage: [62, 84], dichte: 0.35, sprung: 0.35, gebunden: 0.85, lang: 0.6, bass: ["ebass", "Fretless"], drums: "kreuz",
      text: "Lead gestrichen «singend»: lange Töne, die anschwellen, weite Sprünge mit Gegenbewegung, fast alles gebunden (12/8, G lydisch, 60 BPM)" },
    { key: "rau-riff", stimme: "dunkel", variante: "rau", taktart: "11/8", modus: "dorisch", zentrum: 0, bpm: 88, lage: [45, 64], dichte: 0.75, sprung: 0.3, gebunden: 0.25, lang: 0.05, riff: true, bass: ["gedaempft", "Filz tief"], drums: "fell",
      text: "Lead dunkel «rau»: tiefes Riff auf den Gruppen 3+3+3+2, das Motiv bleibt und wandert mit den Klängen (11/8, C dorisch, 88 BPM)" },
    { key: "glas-hoch", stimme: "bogen", variante: "Glas", taktart: "5/4", modus: "phrygisch", zentrum: 4, bpm: 66, lage: [69, 91], dichte: 0.3, sprung: 0.3, gebunden: 0.7, lang: 0.5, bass: ["ebass", "Fretless"], drums: "kreuz",
      text: "Lead gestrichen «Glas»: wenige hohe Töne mit viel Raum dazwischen (5/4, E phrygisch, 66 BPM)" },
    { key: "fern-antwort", stimme: "dunkel", variante: "fern", taktart: "6/8", modus: "mixolydisch", zentrum: 2, bpm: 80, lage: [55, 79], dichte: 0.95, sprung: 0.22, gebunden: 0.5, lang: 0.12, antwort: true, bass: ["gedaempft", "Schaumstoff"], drums: "fell",
      text: "Frage und Antwort: «Röhre» fragt in den ungeraden Takten, «fern» antwortet in den geraden eine Oktave tiefer aus dem Raum (6/8, D mixolydisch, 80 BPM)" },
  ];
  for (const [k, pr] of PROBEN.entries()) {
    const TK = 8, a = ME.taktartLesen(pr.taktart), n = ME.schritte(a), anf = ME.gruppenAnfaenge(a), sd = seed * 7000 + k * 23 + 11;
    let x0 = sd; const rnd = () => ((x0 = (Math.imul(x0, 1664525) + 1013904223) >>> 0) / 4294967296);
    const v = H.verlaufErzeugen({ zentrum: pr.zentrum, modus: pr.modus, seed: sd, abschnitte: [{ takte: 4, kurve: "steigt", hoehe: 0.5 }, { takte: 4, kurve: "plateau", hoehe: 0.6 }], bruch: 25, wandel: 40, wiederkehr: 55, statementTakte: 4 });
    const lagen = H.voicingsFuer(v.ereignisse, "flaeche", { bruch: 25, seed: sd, zentrum: pr.zentrum, modus: pr.modus, stimmen: 4 }).filter((g) => g.midi.length).map((g) => ({ ...g, midi: [...g.midi].sort((x, y) => x - y) }));
    const bassV = H.voicingsFuer(v.ereignisse, "bass", { bruch: 25, seed: sd, zentrum: pr.zentrum, modus: pr.modus });
    const lageBei = (t) => lagen.find((g) => t >= g.t - 1e-6 && t < g.t + g.d - 1e-6) ?? lagen.at(-1);
    // Leiter als Töne in der Lage; die Linie geht in Stufen dieser Liste
    const stufen = H.MODI[pr.modus].stufen, leiter = []; for (let m = pr.lage[0]; m <= pr.lage[1]; m++) if (stufen.includes((((m - pr.zentrum) % 12) + 12) % 12)) leiter.push(m);
    const zuKlang = (i, t) => { const pk = new Set(lageBei(t).midi.map((m) => m % 12)); for (let d = 0; d < leiter.length; d++) for (const j of [i + d, i - d]) if (leiter[j] != null && pk.has(leiter[j] % 12)) return j; return i; };
    // Rhythmus: je Gruppe eine Zelle (Dauern in Schritten, negativ = Pause)
    const zelle = (l) => { const r = rnd(); if (rnd() > pr.dichte + 0.25) return [-l]; if (rnd() < pr.lang) return [l]; if (l === 2) return r < 0.5 ? [2] : [1, 1]; if (l === 3) return r < 0.3 ? [3] : r < 0.6 ? [2, 1] : r < 0.8 ? [1, 2] : [1, 1, 1]; if (l === 4) return r < 0.25 ? [3, 1] : r < 0.5 ? [2, 2] : r < 0.7 ? [-1, 1, 2] : r < 0.85 ? [2, 1, 1] : [1, 1, 2]; return r < 0.5 ? [4, l - 4] : [3, l - 3]; };
    const motiv = () => { const m = []; let letzter = 0; anf.forEach((s, j) => { const l = (anf[j + 1] ?? n) - s; let pos = s; for (const d of zelle(l)) { if (d > 0) { const sp = rnd() < pr.sprung ? (rnd() < 0.5 ? -1 : 1) * (2 + Math.floor(rnd() * 3)) : letzter > 1 ? -1 : letzter < -1 ? 1 : rnd() < 0.5 ? -1 : 1; m.push({ pos, len: d, delta: sp, anfang: pos === s }); letzter = sp; } pos += Math.abs(d); } }); if (!m.length) m.push({ pos: 0, len: Math.min(n, 4), delta: 0, anfang: true }); return m; };
    const wandel = (m) => m.map((x, i) => (i === m.length - 1 || rnd() < 0.25 ? { ...x, delta: x.delta + (rnd() < 0.5 ? 1 : -1) } : { ...x }));
    const A = motiv(), B = motiv(), form = [A, wandel(A), B, wandel(A), A, A.map((x) => ({ ...x })), wandel(B), [{ pos: 0, len: Math.min(n, pr.lang > 0.4 ? n : anf[1] ?? 4), delta: 0, anfang: true, schluss: true }]];
    const mitte = Math.floor(leiter.length / 2), nt = [], nt2 = [];   // Noten Lead, Noten der antwortenden Stimme
    let idx = zuKlang(mitte, 0), vorher = null;
    form.forEach((m, b) => {
      if (b === 5) idx = Math.min(leiter.length - 1, idx + 2);   // Sequenz: dasselbe Motiv zwei Stufen höher
      if (b === 2 || b === 6) idx = Math.min(leiter.length - 2, Math.max(idx, mitte + 1));   // B liegt höher
      if (pr.riff && b < 7) idx = zuKlang(Math.max(0, Math.min(3, idx)), b);   // Riff: beginnt jeden Takt unten beim Klang
      const zielL = pr.antwort && b % 2 === 1 ? nt2 : nt;
      m.forEach((x, i) => {
        const t = b + x.pos / n;
        idx += idx + x.delta < 0 || idx + x.delta > leiter.length - 1 ? -x.delta : x.delta; idx = Math.max(0, Math.min(leiter.length - 1, idx));   // am Rand der Lage kehrt die Linie um
        if (x.anfang && rnd() < 0.7 || x.schluss) idx = zuKlang(idx, t);
        const nae = m[i + 1], luecke = nae ? nae.pos - x.pos - x.len : 99, bind = nae && luecke === 0 && rnd() < pr.gebunden;
        const midi = leiter[idx] - (zielL === nt2 ? 12 : 0), von = vorher?.bind && vorher.ziel === zielL ? vorher.midi : undefined;
        zielL.push({ t, d: (x.len / n) * (x.schluss ? 1 : bind ? 1.02 : x.len >= 3 ? 0.88 : 0.72), midi, staerke: Math.min(1, (x.anfang ? 0.82 : 0.66) + (x.pos === 0 ? 0.08 : 0) + rnd() * 0.08 - (x.schluss ? 0.1 : 0)), ...(von != null ? { von } : {}) });
        vorher = { midi, bind, ziel: zielL };
      });
      vorher = null;   // über den Taktstrich wird neu angesetzt
    });
    // Begleitung: Streicher liegend (warm und tief), Bass auf den Gruppen, Drums
    const st1 = [], st3 = [], bn = [];
    for (const g of lagen) { g.midi.slice(0, 3).forEach((m, j) => st1.push({ t: g.t + j * 0.05, d: Math.min(g.d + 0.1, TK + 0.3 - g.t), midi: m, staerke: 0.5 })); st3.push({ t: g.t, d: Math.min(g.d + 0.12, TK + 0.3 - g.t), midi: g.midi[0] - 12, staerke: 0.55, versatz: 30 }); }
    for (let b = 0; b < TK; b++) anf.forEach((s, j) => { const t = b + s / n, mm = bassV.find((x) => t >= x.t - 1e-6 && t < x.t + x.d - 1e-6)?.midi ?? []; if (mm.length && !(pr.riff && j % 2)) bn.push({ t, d: (((anf[j + 1] ?? n) - s) / n) * 0.85, midi: Math.min(...mm) + (j === 2 && pr.bass[0] === "gedaempft" ? 7 : 0), staerke: j ? 0.66 : 0.85 }); });
    const zeile = (f) => Array.from({ length: n }, (_, i) => f(i) ?? ".").join(" ");
    const drumZeilen = pr.drums === "kreuz"
      ? [0, 1].map((v2) => zeile((i) => { const g = anf.indexOf(i); return g === anf.length - 1 || (g === 1 && anf.length > 2) ? (v2 && g === 1 ? "x_" : "x") : null; }))
      : [0, 1].map((v2) => zeile((i) => { const g = anf.indexOf(i); if (g === 1 || (g === 3 && anf.length > 3)) return "x"; if (g === 0) return null; return i % 2 === 1 ? ((i * 7 + v2 * 3) % 5 === 0 ? "g2" : (i * 3 + v2) % 4 === 0 ? "g1" : null) : (i * 5 + v2) % 7 === 0 ? "g3" : null; }));
    const p = PR.neuesProjekt({ rate: RATE }); p.kammerton = 440;
    const spur = (q, opt) => { q = { anzahl: TK + 1, bpm: pr.bpm, taktart: pr.taktart, kammerton: 440, seed: sd, ...q }; const sp = PR.erzeugteSpurDazu(p, q, opt); return { id: sp.id, kanaele: spurRechnen(q, RATE).kanaele }; };
    const hall = { anteil: 36, nachhall: 3.2 }, erste = pr.antwort ? "Röhre" : pr.variante, dv = pr.drums === "kreuz" ? "Holz" : "hoch";
    const spuren = [spur({ erzeuger: "lead@0.1.0", stimme: pr.stimme, werte: werteVon("lead@0.1.0", pr.stimme, erste), noten: nt, mensch: { rolle: "melodie", seed: sd, gemeinsamSeed: sd } }, { name: `Lead · ${erste}`, typ: "synth", pegel: -3, raum: hall })];
    if (nt2.length) spuren.push(spur({ erzeuger: "lead@0.1.0", stimme: "dunkel", werte: werteVon("lead@0.1.0", "dunkel", "fern"), noten: nt2, mensch: { rolle: "melodie", seed: sd + 5, gemeinsamSeed: sd } }, { name: "Lead · fern", typ: "synth", pegel: -4, pan: 0.2, raum: { anteil: 48, nachhall: 4 } }));
    spuren.push(spur({ erzeuger: "streicher@0.1.0", stimme: "ensemble", werte: werteVon("streicher@0.1.0", "ensemble", "warm"), noten: st1, mensch: { rolle: "flaeche", seed: sd + 3, gemeinsamSeed: sd } }, { name: "Streicher · warm", typ: "synth", pegel: -12, raum: hall }));
    spuren.push(spur({ erzeuger: "streicher@0.1.0", stimme: "ensemble", werte: werteVon("streicher@0.1.0", "ensemble", "tief"), noten: st3, mensch: { rolle: "flaeche", seed: sd + 6, gemeinsamSeed: sd } }, { name: "Celli und Bässe · tief", typ: "synth", pegel: -13, raum: hall }));
    spuren.push(spur({ erzeuger: "bass@0.2.0", stimme: pr.bass[0], werte: werteVon("bass@0.2.0", pr.bass[0], pr.bass[1]), noten: bn, mensch: { rolle: "bass", seed: sd + 1, gemeinsamSeed: sd } }, { name: `Bass · ${pr.bass[1]}`, typ: "bass", pegel: -12 }));
    spuren.push(spur({ erzeuger: "drums@0.2.0", stimme: pr.drums, werte: werteVon("drums@0.2.0", pr.drums, dv), takte: drumZeilen, anzahl: TK, swing: 0, versatz: 0, mensch: { rolle: "snare", seed: sd + 2, gemeinsamSeed: sd } }, { name: `${pr.drums} · ${dv}`, typ: "drums", pegel: -17, pan: -0.1, raum: { anteil: 18, nachhall: 1.5 } }));
    const name = `lead-${pr.key}`, alle = [...nt, ...nt2].sort((x, y) => x.t - y.t);
    console.log(`${pr.text}: ${nt.length} + ${nt2.length} Töne, davon ${alle.filter((x) => x.von != null).length} gebunden`);
    speichern(join(ziel, `${name}.wav`), await mischen(p, spuren));
    liste.push({ datei: `${name}.mp3`, ...pr, sekunden: Math.round(TK * ME.taktSek(pr.bpm, a)), melodie: Array.from({ length: TK }, (_, b) => `T${b + 1}: ` + alle.filter((x) => Math.floor(x.t + 1e-6) === b).map((x) => H.midiName(x.midi) + (x.von != null ? "~" : "")).join(" ")) });
  }
  writeFileSync(join(ziel, "lead.json"), JSON.stringify(liste, null, 1));
} else if (modus === "verzahnung") {
  // Phase 4: Interlocking (kern/verzahnung.js), Echos als Ereignisse (kern/echos.js) und Echo 0.2.0. Vier Proben mit dem Verteiler
  // (verschiedene Besetzung, Taktart und Stellung der Regler Eigenständigkeit und Zusammengehörigkeit), dann dieselbe Phrase zweimal:
  // mit geplanten Echos (ein anderes Instrument antwortet, folgt dem Klang, weicht aus) und mit dem Bandecho 0.2.0; zuletzt ein Klavier,
  // dessen Echos ein gestrichener Lead eine Oktave höher spielt. Klänge mit Urteil «gut»; darunter leise Streicher warm.
  const ME = await imp("composer/kern/metrum.js"), VZ = await imp("composer/kern/verzahnung.js"), EC = await imp("composer/kern/echos.js"), PL = await imp("composer/kern/plugin.js");
  mkdirSync(ziel, { recursive: true });
  const liste = [];
  const INST = {
    gitarre: { e: ["gitarre@0.1.0", "clean", "gedämpft"], typ: "synth", rolle: "tasten", pegel: -4, lang: 0.7, hoechstens: 0.2, raum: { anteil: 16, nachhall: 1.4 } },
    klavier: { e: ["klavier@0.1.0", "akustisch", "Pianino Filz"], typ: "synth", rolle: "tasten", pegel: -4, lang: 0.9, hoechstens: 0.5, raum: { anteil: 22, nachhall: 2.2 } },
    upright: { e: ["klavier@0.1.0", "akustisch", "Upright"], typ: "synth", rolle: "tasten", pegel: -4, lang: 0.9, hoechstens: 0.5, raum: { anteil: 22, nachhall: 2.2 } },
    fluegel: { e: ["klavier@0.1.0", "akustisch", "Flügel warm"], typ: "synth", rolle: "tasten", pegel: -4, lang: 0.95, hoechstens: 0.7, raum: { anteil: 24, nachhall: 2.4 } },
    bass: { e: ["bass@0.2.0", "gedaempft", "Schaumstoff"], typ: "bass", rolle: "bass", pegel: -7, lang: 0.85, hoechstens: 0.4 },
    filz: { e: ["bass@0.2.0", "gedaempft", "Filz tief"], typ: "bass", rolle: "bass", pegel: -7, lang: 0.85, hoechstens: 0.4 },
    rau: { e: ["lead@0.1.0", "dunkel", "rau"], typ: "synth", rolle: "melodie", pegel: -6, lang: 0.8, hoechstens: 0.3, raum: { anteil: 26, nachhall: 2.6 } },
    hohl: { e: ["lead@0.1.0", "dunkel", "hohl"], typ: "synth", rolle: "melodie", pegel: -7, lang: 0.8, hoechstens: 0.3, raum: { anteil: 28, nachhall: 2.8 } },
    snare: { e: ["drums@0.2.0", "fell", "hoch"], typ: "drums", rolle: "ghost", pegel: -9, drums: true, raum: { anteil: 16, nachhall: 1.4 } },
  };
  const PROBEN = [
    { key: "drei-im-siebener", art: "verzahnt", taktart: "7/8", modus: "aeolisch", zentrum: 9, bpm: 108, einheit: 2, eigen: 35, zusammen: 85, figur: [0, 2, 1, 3, 2, 4, 1],
      stimmen: [{ key: "Gitarre", i: "gitarre", laenge: 7, schlaege: 4, lage: [52, 69], pan: -0.3 }, { key: "Klavier", i: "klavier", laenge: 5, schlaege: 2, lage: [64, 84], pan: 0.3 }, { key: "Bass", i: "bass", laenge: 7, schlaege: 3, lage: [33, 48] }],
      text: "Drei greifen ineinander: Gitarre gedämpft, Pianino mit Filz und Muted Bass teilen sich die Achtel des Siebeners, fast jede Achtel gehört genau einer Stimme (7/8, A äolisch, 108 BPM; Eigenständigkeit 35, Zusammengehörigkeit 85)" },
    { key: "zwei-gitarren", art: "verzahnt", taktart: "4/4", modus: "dorisch", zentrum: 2, bpm: 92, einheit: 1, eigen: 75, zusammen: 45, figur: [0, 1, 2, 1, 3, 2], bassSchlicht: "bass",
      stimmen: [{ key: "Gitarre links", i: "gitarre", laenge: 6, schlaege: 3, lage: [50, 67], pan: -0.55 }, { key: "Gitarre rechts", i: "gitarre", laenge: 10, schlaege: 4, lage: [57, 74], pan: 0.55 }, { key: "Snare", i: "snare", laenge: 16, schlaege: 5 }],
      text: "Zwei Gitarren links und rechts mit eigenen Zyklen (6 und 10 Sechzehntel), dazu die Snare mit Ghost-Stufen als dritte Stimme; jede behält ihre Figur, sie treffen sich alle vier Takte (4/4, D dorisch, 92 BPM; Eigenständigkeit 75, Zusammengehörigkeit 45)" },
    { key: "riff-im-elfer", art: "verzahnt", taktart: "11/8", modus: "dorisch", zentrum: 0, bpm: 88, einheit: 2, eigen: 55, zusammen: 65, figur: [0, 0, 2, 1, 3, 0, 2],
      stimmen: [{ key: "Lead rau", i: "rau", laenge: 11, schlaege: 5, lage: [43, 60] }, { key: "Klavier", i: "upright", laenge: 4, schlaege: 2, lage: [60, 79], pan: 0.25 }, { key: "Bass", i: "filz", laenge: 11, schlaege: 4, lage: [31, 45] }],
      text: "Riff im Elfer: Lead «rau» und Bass «Filz tief» verzahnen sich unten, das Upright wirft oben im Vierer-Zyklus ein (11/8, C dorisch, 88 BPM; Eigenständigkeit 55, Zusammengehörigkeit 65)" },
    { key: "vier-dicht", art: "verzahnt", taktart: "12/8", modus: "lydisch", zentrum: 7, bpm: 66, einheit: 2, eigen: 25, zusammen: 95, figur: [0, 2, 4, 1, 3, 2, 0, 3],
      stimmen: [{ key: "Flügel", i: "fluegel", laenge: 12, schlaege: 4, lage: [60, 81], pan: 0.2 }, { key: "Lead hohl", i: "hohl", laenge: 9, schlaege: 3, lage: [67, 86], pan: -0.15 }, { key: "Gitarre", i: "gitarre", laenge: 6, schlaege: 3, lage: [52, 69], pan: -0.4 }, { key: "Bass", i: "bass", laenge: 12, schlaege: 3, lage: [33, 47] }],
      text: "Vier Stimmen, dicht verzahnt: Flügel, Lead «hohl», Gitarre gedämpft und Bass reichen sich eine Linie weiter, kaum ein Ton fällt doppelt (12/8, G lydisch, 66 BPM; Eigenständigkeit 25, Zusammengehörigkeit 95)" },
    { key: "echo-geplant", art: "echo", taktart: "6/8", modus: "mixolydisch", zentrum: 2, bpm: 80, lage: [57, 76], quelle: ["lead@0.1.0", "dunkel", "Röhre"], antwort: ["lead@0.1.0", "dunkel", "fern"], abstand: 3, anzahl: 3, versetzen: [-12, -12, -12], echoLage: [43, 67],
      text: "Geplante Echos: «Röhre» spielt kurze Phrasen, «fern» wiederholt sie eine Oktave tiefer nach je einer punktierten Achtel; jede Wiederholung rückt auf den Klang, der dann gilt, und lässt aus, wo die Phrase selbst einsetzt (6/8, D mixolydisch, 80 BPM)" },
    { key: "echo-band", art: "echo", band: true, taktart: "6/8", modus: "mixolydisch", zentrum: 2, bpm: 80, lage: [57, 76], quelle: ["lead@0.1.0", "dunkel", "Röhre"], abstand: 3, wie: "echo-geplant",
      text: "Zum Vergleich dieselbe Phrase mit dem Bandecho 0.2.0: punktierte Achtel links, Viertel rechts, das Band leiert, das Echo duckt sich unter die Phrase und verwischt mit jeder Wiederholung (6/8, D mixolydisch, 80 BPM)" },
    { key: "echo-klavier", art: "echo", taktart: "5/4", modus: "phrygisch", zentrum: 4, bpm: 66, lage: [60, 79], quelle: ["klavier@0.1.0", "akustisch", "Upright"], antwort: ["lead@0.1.0", "bogen", "Glas"], abstand: 6, anzahl: 3, abfall: 0.7, versetzen: [12, 12, 12], echoLage: [69, 93], kuerzen: 1.25,
      text: "Das Klavier spielt Einzeltöne, der gestrichene Lead «Glas» spielt die Echos eine Oktave höher, jedes drei Achtel später und länger als das vorige: ein Echo, das anschwillt statt zu verklingen (5/4, E phrygisch, 66 BPM)" },
  ];
  const phrasen = {};
  for (const [k, pr] of PROBEN.entries()) {
    const TK = 8, a = ME.taktartLesen(pr.taktart), n = ME.schritte(a), anf = ME.gruppenAnfaenge(a), sd = seed * 9000 + (pr.wie ? PROBEN.findIndex((x) => x.key === pr.wie) : k) * 29 + 5;
    let x0 = sd; const rnd = () => ((x0 = (Math.imul(x0, 1664525) + 1013904223) >>> 0) / 4294967296);
    const v = H.verlaufErzeugen({ zentrum: pr.zentrum, modus: pr.modus, seed: sd, abschnitte: [{ takte: 4, kurve: "steigt", hoehe: 0.5 }, { takte: 4, kurve: "plateau", hoehe: 0.6 }], bruch: 25, wandel: 40, wiederkehr: 60, statementTakte: 4 });
    const lagen = H.voicingsFuer(v.ereignisse, "flaeche", { bruch: 25, seed: sd, zentrum: pr.zentrum, modus: pr.modus, stimmen: 4 }).filter((g) => g.midi.length).map((g) => ({ ...g, midi: [...g.midi].sort((x, y) => x - y) }));
    const bassV = H.voicingsFuer(v.ereignisse, "bass", { bruch: 25, seed: sd, zentrum: pr.zentrum, modus: pr.modus });
    const lageBei = (t) => lagen.find((g) => t >= g.t - 1e-6 && t < g.t + g.d - 1e-6) ?? lagen.at(-1);
    const bassBei = (t) => Math.min(...(bassV.find((x) => t >= x.t - 1e-6 && t < x.t + x.d - 1e-6)?.midi ?? [lageBei(t).midi[0] - 24]));
    const p = PR.neuesProjekt({ rate: RATE }); p.kammerton = 440;
    const spur = (q, opt, kette = null) => {
      q = { anzahl: TK + 1, bpm: pr.bpm, taktart: pr.taktart, kammerton: 440, seed: sd, ...q }; const sp = PR.erzeugteSpurDazu(p, q, opt);
      if (kette) sp.kette.splice(opt.raum ? sp.kette.length - 1 : sp.kette.length, 0, kette);
      return { id: sp.id, kanaele: spurRechnen(q, RATE).kanaele };
    };
    const noteSpur = (e, noten, rolle, k2, opt, kette) => spur({ erzeuger: e[0], stimme: e[1], werte: werteVon(e[0], e[1], e[2]), noten, mensch: { rolle, seed: sd + k2, gemeinsamSeed: sd } }, opt, kette);
    const spuren = [], hall = { anteil: 34, nachhall: 3 }, eintrag = { datei: `verzahnung-${pr.key}.mp3`, key: pr.key, art: pr.art, text: pr.text, taktart: pr.taktart, bpm: pr.bpm };
    const st1 = [], st3 = [];
    for (const g of lagen) { g.midi.slice(0, 3).forEach((m, j) => st1.push({ t: g.t + j * 0.05, d: Math.min(g.d + 0.1, TK + 0.3 - g.t), midi: m, staerke: 0.5 })); st3.push({ t: g.t, d: Math.min(g.d + 0.12, TK + 0.3 - g.t), midi: g.midi[0] - 12, staerke: 0.55, versatz: 30 }); }
    const zeile = (f) => Array.from({ length: n }, (_, i) => f(i) ?? ".").join(" ");
    const kreuz = [0, 1].map((v2) => zeile((i) => { const g = anf.indexOf(i); return g === anf.length - 1 || (g === 1 && anf.length > 2) ? (v2 && g === 1 ? "x_" : "x") : null; }));
    if (pr.art === "verzahnt") {
      const vt = VZ.verteilen({ taktart: pr.taktart, takte: TK, einheit: pr.einheit, seed: sd, eigen: pr.eigen, zusammen: pr.zusammen, stimmen: pr.stimmen.map((s) => ({ key: s.key, laenge: s.laenge, schlaege: s.schlaege })) });
      const ton = pr.stimmen.filter((s) => !INST[s.i].drums);
      const toene = VZ.toeneGeben({ stimmen: Object.fromEntries(ton.map((s) => [s.key, vt.stimmen[s.key]])) }, { klangBei: (t) => lageBei(t).midi, figur: pr.figur, ende: TK, lagen: Object.fromEntries(ton.map((s) => [s.key, s.lage])), laengen: Object.fromEntries(ton.map((s) => [s.key, INST[s.i].lang])), hoechstens: Object.fromEntries(ton.map((s) => [s.key, INST[s.i].hoechstens])) });
      pr.stimmen.forEach((s, j) => {
        const I = INST[s.i], opt = { name: `${s.key} · ${I.e[2]}`, typ: I.typ, pegel: I.pegel, pan: s.pan ?? 0, raum: I.raum ?? null };
        if (I.drums) spuren.push(spur({ erzeuger: I.e[0], stimme: I.e[1], werte: werteVon(...I.e), takte: VZ.alsMuster(vt.stimmen[s.key], pr.taktart, TK), anzahl: TK, swing: 0, versatz: 0, mensch: { rolle: I.rolle, seed: sd + 2, gemeinsamSeed: sd } }, opt));
        else spuren.push(noteSpur(I.e, toene[s.key], I.rolle, j * 3, opt));
      });
      if (pr.bassSchlicht) { const bn = []; for (let b = 0; b < TK; b++) anf.forEach((s, j) => { if (j % 2 === 0) bn.push({ t: b + s / n, d: 0.4, midi: bassBei(b + s / n), staerke: j ? 0.66 : 0.85 }); }); spuren.push(noteSpur(INST[pr.bassSchlicht].e, bn, "bass", 1, { name: "Bass · Schaumstoff", typ: "bass", pegel: -8 })); }
      spuren.push(noteSpur(["streicher@0.1.0", "ensemble", "warm"], st1, "flaeche", 7, { name: "Streicher · warm", typ: "synth", pegel: -15, raum: hall }));
      if (!pr.stimmen.some((s) => INST[s.i].drums)) spuren.push(spur({ erzeuger: "drums@0.2.0", stimme: "kreuz", werte: werteVon("drums@0.2.0", "kreuz", "Holz"), takte: kreuz, anzahl: TK, swing: 0, versatz: 0, mensch: { rolle: "snare", seed: sd + 2, gemeinsamSeed: sd } }, { name: "kreuz · Holz", typ: "drums", pegel: -16, pan: -0.1, raum: { anteil: 18, nachhall: 1.5 } }));
      Object.assign(eintrag, { eigen: pr.eigen, zusammen: pr.zusammen, masse: vt.masse, stimmen: pr.stimmen.map((s) => `${s.key}: ${s.schlaege} Schläge auf ${s.laenge} Pulse, ${vt.stimmen[s.key].length} Töne`),
        takt1: pr.stimmen.map((s) => `${s.key.padEnd(15)} ${Array.from({ length: vt.pulse }, (_, i) => (vt.stimmen[s.key].some((e) => e.takt === 0 && e.puls === i) ? "x" : ".")).join(" ")}`) });
      console.log(`${pr.text}\n  Deckung ${vt.masse.deckung}, Überlappung ${vt.masse.ueberlappung}, Treffpunkte ${vt.masse.treffpunkte}\n  ${eintrag.takt1.join("\n  ")}`);
    } else {
      // Phrase: in den ungeraden Takten zwei bis vier Töne, in den geraden Raum für die Echos
      const stufen = H.MODI[pr.modus].stufen, leiter = []; for (let m = pr.lage[0]; m <= pr.lage[1]; m++) if (stufen.includes((((m - pr.zentrum) % 12) + 12) % 12)) leiter.push(m);
      const zuKlang = (i, t) => { const pk = new Set(lageBei(t).midi.map((m) => m % 12)); for (let d = 0; d < leiter.length; d++) for (const j of [i + d, i - d]) if (leiter[j] != null && pk.has(leiter[j] % 12)) return j; return i; };
      let nt = phrasen[pr.wie];
      if (!nt) {
        nt = []; let idx = Math.floor(leiter.length / 2);
        for (let b = 0; b < TK; b += 2) anf.forEach((s, j) => {
          const l = (anf[j + 1] ?? n) - s, t = b + s / n;
          idx = Math.max(0, Math.min(leiter.length - 1, idx + [-2, -1, 1, 1, 2][Math.floor(rnd() * 5)])); if (j === 0) idx = zuKlang(idx, t);
          nt.push({ t, d: (l / n) * 0.55, midi: leiter[idx], staerke: j ? 0.72 : 0.86 });
          if (rnd() < 0.55) { idx = Math.max(0, Math.min(leiter.length - 1, idx + (rnd() < 0.5 ? -1 : 1))); nt.push({ t: b + (s + l - 2) / n, d: (2 / n) * 0.8, midi: leiter[idx], staerke: 0.6 }); }
        });
        phrasen[pr.key] = nt;
      }
      const abstand = pr.abstand / n, q = pr.quelle, optQ = { name: `${q[1]} · ${q[2]}`, typ: "synth", pegel: -3, raum: { anteil: 26, nachhall: 2.6 } };
      if (pr.band) {
        const def = PLUGINS["echo@0.2.0"], zeit = Math.round(abstand * ME.taktSek(pr.bpm, a) * 1000);
        spuren.push(noteSpur(q, nt, "melodie", 0, optQ, { plugin: "echo@0.2.0", parameter: { ...PL.standardWerte(def), anteil: 55, zeit, rueck: 58, rechts: 133, ducken: 70, leiern: 45, verwischen: 40, dunkel: 2600, duenn: 220 } }));
        Object.assign(eintrag, { echo: `Echo 0.2.0: ${zeit} ms links, ${Math.round(zeit * 1.33)} ms rechts, Rückkopplung 58 %, Ducken 70, Leiern 45, Verwischen 40` });
      } else {
        const echos = EC.echosPlanen(nt, { abstand, anzahl: pr.anzahl, abfall: pr.abfall ?? 0.62, kuerzen: pr.kuerzen ?? 0.9, versetzen: pr.versetzen, klangBei: (t) => lageBei(t).midi, lage: pr.echoLage, belegt: nt.map((x) => x.t), ende: TK });
        spuren.push(noteSpur(q, nt, pr.quelle[0].startsWith("klavier") ? "tasten" : "melodie", 0, optQ));
        spuren.push(noteSpur(pr.antwort, echos, "melodie", 5, { name: `Echo · ${pr.antwort[2]}`, typ: "synth", pegel: -5, pan: 0.25, raum: { anteil: 46, nachhall: 3.8 } }));
        Object.assign(eintrag, { echo: `${echos.length} geplante Echos zu ${nt.length} Tönen, Abstand ${pr.abstand} Sechzehntel, ${nt.length * pr.anzahl - echos.length} ausgelassen (Phrase setzt dort ein oder Ende)`,
          verlauf: Array.from({ length: TK }, (_, b) => `T${b + 1}: ` + [...nt.map((x) => ({ ...x, e: 0 })), ...echos.map((x) => ({ ...x, e: x.echo }))].filter((x) => Math.floor(x.t + 1e-6) === b).sort((x, y) => x.t - y.t).map((x) => H.midiName(x.midi) + (x.e ? `·${x.e}` : "")).join(" ")) });
      }
      const bn = []; for (let b = 0; b < TK; b++) bn.push({ t: b, d: 0.85, midi: bassBei(b), staerke: 0.8 });
      spuren.push(noteSpur(["streicher@0.1.0", "ensemble", "warm"], st1, "flaeche", 7, { name: "Streicher · warm", typ: "synth", pegel: -12, raum: hall }));
      spuren.push(noteSpur(["streicher@0.1.0", "ensemble", "tief"], st3, "flaeche", 8, { name: "Celli und Bässe · tief", typ: "synth", pegel: -13, raum: hall }));
      spuren.push(noteSpur(["bass@0.2.0", "ebass", "Fretless"], bn, "bass", 1, { name: "Bass · Fretless", typ: "bass", pegel: -13 }));
      spuren.push(spur({ erzeuger: "drums@0.2.0", stimme: "kreuz", werte: werteVon("drums@0.2.0", "kreuz", "Holz"), takte: kreuz, anzahl: TK, swing: 0, versatz: 0, mensch: { rolle: "snare", seed: sd + 2, gemeinsamSeed: sd } }, { name: "kreuz · Holz", typ: "drums", pegel: -19, pan: -0.1, raum: { anteil: 18, nachhall: 1.5 } }));
      console.log(`${pr.text}\n  ${eintrag.echo}`);
    }
    speichern(join(ziel, `verzahnung-${pr.key}.wav`), await mischen(p, spuren));
    liste.push({ ...eintrag, sekunden: Math.round(TK * ME.taktSek(pr.bpm, a)) });
  }
  writeFileSync(join(ziel, "verzahnung.json"), JSON.stringify(liste, null, 1));
} else console.log("node tools/bienne-hoerproben.mjs harmonik|metrum|tuplets|poly|mensch|gitarre|bass|drums|klavier|streicher|lead|verzahnung <ziel-ordner> [seed]");
