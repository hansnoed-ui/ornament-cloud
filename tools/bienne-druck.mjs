// ornament.bienne, Kurzproben zur Ausprägung «Druck» (Vorschlag vom 2.12.2026 nach dem Urteil «viel zu wenig druckvoll und komplex»).
// Je Probe rund 30 Sekunden im vollen Zustand: Drums tragen (Sechzehntel, Ghosts, versetzte Kick, parallel komprimiert, angezerrt),
// eine Maschinen-Schicht läuft in eigener Zykluslänge dagegen, der Bass ist ein durchgehendes gesättigtes Riff, zwei bis drei
// Arpeggio-Stimmen verzahnen sich in verschiedenen Zykluslängen, eine Störspur zerhackt das Gespielte, in der Mitte ein Abriss.
// Die Regeln sind ein eigener Entwurf; es wird nichts nachgebaut. Noch kein Teil von kern/bienne.js: erst hören, dann einbauen.
//   node tools/bienne-druck.mjs <ziel-ordner> [warm kalt gemischt]
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const root = new URL("../alpha/", import.meta.url);
const imp = (p) => import(new URL(p, root).href);
const { zufall, hash } = await imp("composer/erzeuger/grund.js");
const { stimmeVon } = await imp("composer/erzeuger/register.js");
const H = await imp("composer/kern/harmonik.js");
const { taktartLesen, schritte, gruppenAnfaenge, taktSek } = await imp("composer/kern/metrum.js");
const { spurRechnen } = await imp("composer/kern/erzeugen.js");
const { rendern } = await imp("composer/kern/rendern.js");
const { PLUGINS } = await imp("composer/plugins/register.js");
const { standardWerte } = await imp("composer/kern/plugin.js");
const { messen } = await imp("composer/kern/messen.js");
const PR = await imp("composer/kern/projekt.js");
const { wavSchreiben } = await imp("lab/kern/klangwerk.js");
const RATE = 48000, ZIEL_LUFS = -10;
const D = "drums@0.2.0", B = "bass@0.2.0", G = "gitarre@0.1.0", S = "synth@0.2.0", L = "lead@0.1.0", ST = "streicher@0.1.0", K = "klavier@0.1.0";

export const PROBEN = {
  warm: { name: "warm: Band mit Gitarren-Geflecht", seed: 11, taktart: "4/4", bpm: 132, modus: "dorisch", zentrum: 4,
    kick: "Pop", snare: [D, "fell", "trocken"], hat: "fein", maschine: [D, "rim", "Sidestick"], zyklus: 5,
    bass: [B, "ebass", "Finger"], bassWerte: { antrieb: 7 }, bassfett: { sub: 30, obertoene: 40, farbe: 55, waerme: 6 },
    stimmen: [{ e: [G, "clean", "Steg glasig"], c: 3, lage: [57, 79], pan: -0.45 }, { e: [G, "clean", "Hals rund"], c: 5, lage: [50, 71], pan: 0.45 }, { e: [K, "akustisch", "Upright"], c: 7, lage: [60, 84], pan: 0.1, ab: true }],
    flaeche: [ST, "ensemble", "tief"], riff: [L, "dunkel", "rau"] },
  kalt: { name: "kalt: Maschine, zerhackt", seed: 23, taktart: "5/4", bpm: 138, modus: "phrygisch", zentrum: 9,
    kick: "Minimal", snare: [D, "snare", "DnB Crack"], hat: "909", maschine: [D, "clap", "Minimal"], zyklus: 7,
    bass: [B, "analog", "Wu dreckig"], bassWerte: { sub: 12 }, bassPegel: -10, bassfett: { sub: 12, obertoene: 40, farbe: 70, waerme: 8 },
    stimmen: [{ e: [S, "glass", "Restless Poly Pulse"], c: 3, lage: [60, 84], pan: -0.4 }, { e: [S, "glass", "Glass Circuit Keys · dunkler"], c: 7, lage: [55, 76], pan: 0.4 }, { e: [G, "clean", "gedämpft"], c: 4, lage: [50, 69], pan: 0, ab: true }],
    flaeche: [S, "machine", "Machine Strings · dunkler"], riff: null, stoerMehr: true },
  gemischt: { name: "gemischt: Set gegen Maschine im Siebener", seed: 37, taktart: "7/8", bpm: 126, modus: "aeolisch", zentrum: 2,
    kick: "Boom Bap", snare: [D, "fell", "hoch"], hat: "staubig", maschine: [D, "tom", "808 Tom"], zyklus: 5,
    bass: [B, "verzerrt", "angeraut"], bassWerte: {}, bassfett: { sub: 45, obertoene: 25, farbe: 50, waerme: 4 },
    stimmen: [{ e: [G, "clean", "angezerrt"], c: 5, lage: [52, 74], pan: -0.45 }, { e: [S, "glass", "Glass Circuit Keys"], c: 3, lage: [62, 86], pan: 0.4 }, { e: [K, "akustisch", "Flügel hell"], c: 9, lage: [55, 79], pan: 0.15, ab: true }],
    flaeche: [ST, "ensemble", "warm"], riff: [L, "dunkel", "hohl"] },
};

const werteVon = (e) => { const st = stimmeVon(e[0], e[1]), v = st.varianten.find((x) => x.name === e[2]); if (!v) throw new Error(`Variante fehlt: ${e.join(" ")}`); return { ...v.werte }; };
const euklid = (k, n, dreh = 0) => Array.from({ length: n }, (_, i) => ((((i + dreh) % n) * k) % n) < k);
const klemme = (x, a, b) => Math.max(a, Math.min(b, x));

/** der Plan einer Probe: alle Noten und Musterzeilen */
export function planen(P) {
  const rnd = zufall(hash(P.seed, "druck")), a = taktartLesen(P.taktart), n = schritte(a), anf = gruppenAnfaenge(a), takt = taktSek(P.bpm, a);
  const takte = Math.max(8, Math.round(30 / takt / 2) * 2), mitte = takte / 2, anzahl = takte + 1, sd = (k) => (hash(P.seed, k) % 99991) + 1;
  // Abriss: die zweite Hälfte des Takts vor der Mitte schweigt, danach setzt alles hart ein, mit der dritten Stimme und dem Riff
  const abVon = mitte - 0.5, abBis = mitte, imAbriss = (t) => t >= abVon - 1e-6 && t < abBis - 1e-6;
  const v = H.verlaufErzeugen({ zentrum: P.zentrum, modus: P.modus, seed: sd("harmonie"), abschnitte: [{ takte: mitte, kurve: "steigt", hoehe: 0.6 }, { takte: mitte, kurve: "plateau", hoehe: 0.85 }], bruch: 45, wandel: 50, wiederkehr: 60, statementTakte: 4 });
  const vo = { bruch: 45, seed: sd("lagen"), zentrum: P.zentrum, modus: P.modus };
  const lagen = H.voicingsFuer(v.ereignisse, "flaeche", { ...vo, stimmen: 4 }).filter((g) => g.midi.length).map((g) => ({ ...g, midi: [...g.midi].sort((x, y) => x - y) }));
  const bassV = H.voicingsFuer(v.ereignisse, "bass", vo);
  const lageBei = (t) => lagen.find((g) => t >= g.t - 1e-6 && t < g.t + g.d - 1e-6) ?? lagen.at(-1);
  const bassBei = (t) => { let m = Math.min(...(bassV.find((x) => t >= x.t - 1e-6 && t < x.t + x.d - 1e-6)?.midi ?? [lageBei(t).midi[0] - 24])); while (m > 43) m -= 12; while (m < 28) m += 12; return m; };
  const toene = (t, lage) => { const pk = [...new Set(lageBei(t).midi.map((m) => m % 12))], out = []; for (let m = lage[0]; m <= lage[1]; m++) if (pk.includes(m % 12)) out.push(m); return out; };

  // ---------- Arpeggio-Stimmen: jede in eigener Zykluslänge (Sechzehntel), die Figur hat wieder eine andere Länge ----------
  const stimmen = P.stimmen.map((s, i) => {
    const k = Math.max(2, Math.round(s.c * (s.c <= 4 ? 0.75 : 0.6))), zelle = euklid(k, s.c, i), figur = Array.from({ length: s.c + 2 + i }, () => Math.floor(rnd() * 5)), noten = [];
    for (let g = 0, z = 0; g < takte * n; g++) {
      if (!zelle[g % s.c]) continue;
      const t = g / n; z++;
      if (imAbriss(t) || (s.ab && t < mitte)) continue;
      const tn = toene(t, s.lage); if (!tn.length) continue;
      const midi = tn[(figur[z % figur.length] + (g % (s.c * 4) === 0 ? 2 : 0)) % tn.length], eins = g % s.c === 0;
      noten.push({ t, d: (eins ? 2.2 : 1.4) / n, midi, staerke: klemme((eins ? 0.86 : 0.62) + rnd() * 0.1 + (g % n === 0 ? 0.06 : 0), 0, 1) });
    }
    return { ...s, k, noten };
  });

  // ---------- Bass: durchgehendes Riff über zwei Takte, folgt dem Grundton, mit Oktave und Durchgang ----------
  const bassZelle = [0, 1].map((j) => { const z = euklid(Math.round(n * 0.56), n, j * 3); z[0] = true; return z; }), bassFigur = Array.from({ length: 7 }, () => { const r = rnd(); return r < 0.55 ? 0 : r < 0.75 ? 12 : r < 0.9 ? 7 : 10; });
  const bass = [];
  for (let b = 0, z = 0; b < takte; b++) for (let i = 0; i < n; i++) {
    if (!bassZelle[b % 2][i]) continue;
    const t = b + i / n; z++; if (imAbriss(t)) continue;
    let lang = 1; while (i + lang < n && !bassZelle[b % 2][i + lang]) lang++;
    const g = bassBei(t), midi = i === 0 ? g : g + bassFigur[z % bassFigur.length];
    bass.push({ t, d: (Math.min(lang, 2) * 0.9) / n, midi: midi > 47 ? midi - 12 : midi, staerke: klemme((i === 0 ? 0.95 : anf.includes(i) ? 0.85 : 0.7) + rnd() * 0.06, 0, 1) });
  }

  // ---------- Fläche (kalt und tief) und Riff ab der Mitte ----------
  const flaeche = [];
  for (const g of lagen) { if (g.t >= takte) continue; g.midi.slice(0, 3).forEach((m, j) => flaeche.push({ t: g.t + j * 0.03, d: Math.min(g.d + 0.05, takte + 0.5 - g.t), midi: m - (j === 0 ? 12 : 0), staerke: 0.6 })); }
  const riff = [];
  if (P.riff) {
    const zelle = euklid(Math.round(n * 0.4), n, 2), fig = [0, 2, 1, 3, 0, 4, 2];
    for (let b = mitte, z = 0; b < takte; b++) for (let i = 0; i < n; i++) { if (!zelle[i]) continue; const t = b + i / n, tn = toene(t, P.riff[2] === "rau" ? [45, 62] : [62, 79]); z++; if (tn.length) riff.push({ t, d: 1.6 / n, midi: tn[fig[z % fig.length] % tn.length], staerke: klemme(0.78 + (i === 0 ? 0.12 : 0) + rnd() * 0.06, 0, 1) }); }
  }

  // ---------- Drums: Musterzeilen je Takt (Sechzehntel), zweitaktig mit Abwandlung, Abriss und Wirbel ----------
  const snareAuf = new Set(anf.filter((_, g) => g % 2 === 1)); if (snareAuf.size < 2) for (let g = 0; g < anf.length; g++) { const l = (anf[g + 1] ?? n) - anf[g]; if (l >= 6 && g % 2 === 0 && g > 0) snareAuf.add(anf[g]); if (l >= 6) snareAuf.add(anf[g] + Math.floor(l / 2) + (l % 4 === 2 ? 1 : 0)); }
  snareAuf.delete(0);
  const frei = Array.from({ length: n }, (_, i) => i).filter((i) => i > 0 && !snareAuf.has(i) && !snareAuf.has(i + 1));
  const kickSatz = [0, 1].map(() => { const s = new Set([0]); anf.forEach((x, g) => { if (g && g % 2 === 0) s.add(x); }); const off = frei.filter((i) => i % 2 === 1 || i % 4 === 2); for (let k = 0; k < 3 && off.length; k++) s.add(off.splice(Math.floor(rnd() * off.length), 1)[0]); return s; });
  const zeilen = { kick: [], snare: [], hat: [], maschine: [] };
  for (let b = 0; b < takte; b++) {
    const ks = kickSatz[b % 2], letzter = b === takte - 1, vorMitte = b === mitte - 1, wirbel = letzter || (b % 4 === 3 && !vorMitte);
    const z = { kick: [], snare: [], hat: [], maschine: [] };
    for (let i = 0; i < n; i++) {
      const g = b * n + i, still = vorMitte && i >= n / 2;
      z.kick.push(still ? "." : ks.has(i) ? (i === 0 ? "x!" : anf.includes(i) ? "x" : "x_") : b % 4 === 2 && i === n - 1 ? "x_" : ".");
      let sn = snareAuf.has(i) ? "x!" : i % 2 === 1 && !ks.has(i) ? (rnd() < 0.42 ? (rnd() < 0.5 ? "g1" : "g2") : ".") : snareAuf.has(i + 1) && rnd() < 0.35 ? "g3" : ".";
      if (wirbel && i >= n - 4) sn = ["g2", "g3", "x", "x!"][i - (n - 4)];
      if (still) sn = i >= n - 2 ? ["g3", "x!"][i - (n - 2)] : ".";
      z.snare.push(sn);
      z.hat.push(still ? "." : i % 2 === 0 ? (anf.includes(i) ? "x!" : "x") : rnd() < 0.1 ? "[x_ x_]" : rnd() < 0.88 ? "x_" : ".");
      z.maschine.push(still ? "." : g % P.zyklus === 0 ? "x" : g % P.zyklus === 3 && (b >= mitte || P.stoerMehr) ? "x_" : ".");
    }
    for (const k of Object.keys(z)) zeilen[k].push(z[k].join(" "));
  }
  return { P, a, n, anf, takt, takte, mitte, anzahl, sd, stimmen, bass, flaeche, riff, zeilen, harmonie: v.ereignisse.map((e) => e.name), abVon, abBis };
}

/** Störspur: Schnipsel aus dem schon Gespielten, rückwärts oder als Stottern, auf versetzten Achteln; im Abriss allein */
function stoerspur(quellen, plan, rnd) {
  const N = quellen[0][0].length, Lo = new Float32Array(N), Ro = new Float32Array(N), acht = Math.round((plan.takt / plan.n) * 2 * RATE), blende = Math.round(0.003 * RATE);
  const lies = (k, i) => quellen.reduce((s, q) => s + (q[k][i] ?? 0), 0);
  for (let b = 1; b < plan.takte; b++) {
    const imAb = b === plan.mitte - 1, zahl = imAb ? plan.n / 2 : plan.P.stoerMehr ? 4 : 2, orte = new Set();
    while (orte.size < Math.min(zahl, plan.n / 2)) orte.add(imAb ? Math.floor(plan.n / 4) + orte.size : Math.floor(rnd() * (plan.n / 2)));
    for (const o of orte) {
      const ziel = Math.round((b + (o * 2) / plan.n) * plan.takt * RATE), von = Math.max(0, ziel - acht * (1 + Math.floor(rnd() * 6))), stottern = rnd() < 0.5, teil = stottern ? Math.round(acht / [2, 3, 4][Math.floor(rnd() * 3)]) : acht, hoch = stottern && rnd() < 0.3 ? 2 : 1;
      for (let i = 0; i < acht && ziel + i < N; i++) {
        const j = i % teil, q = stottern ? von + j * hoch : von + acht - 1 - i, kante = Math.min(j, teil - 1 - j, i, acht - 1 - i), g = Math.min(1, kante / blende) * (stottern ? 1 - (0.5 * i) / acht : 1);
        Lo[ziel + i] += lies(0, q) * g; Ro[ziel + i] += lies(1, q) * g;
      }
    }
  }
  return [Lo, Ro];
}

async function probe(key, ziel) {
  const P = PROBEN[key], plan = planen(P), t0 = Date.now(), { a, n, takt, anzahl, sd } = plan, rnd = zufall(hash(P.seed, "stoer"));
  const q = (e, rolle, k, mehr, werte = {}) => ({ art: "erzeugt", erzeuger: e[0], stimme: e[1], variante: e[2], werte: { ...werteVon(e), ...werte }, anzahl, bpm: P.bpm, taktart: a.name + ":" + a.gruppen.join("+"), kammerton: 432, seed: sd(k), mensch: { rolle, seed: sd(k + "-mensch"), gemeinsamSeed: P.seed }, ...mehr });
  const muster = (zeilen) => ({ takte: [...zeilen, zeilen[0].replace(/\S+/g, ".")], fill: null, swing: 0, versatz: 0 });
  const p = PR.neuesProjekt({ rate: RATE }), spuren = [], roh = {};
  const dazu = (key2, name, typ, quelle, { pegel, pan = 0, raum = null, zug = {}, bassfett = null, echo2 = null }) => {
    const k = spurRechnen(quelle, RATE), sp = PR.erzeugteSpurDazu(p, quelle, { name, typ, pegel, pan, raum, bassfett });
    Object.assign(sp.kette[0].parameter, zug);
    if (echo2) sp.kette.splice(raum ? sp.kette.length - 1 : sp.kette.length, 0, { plugin: "echo@0.2.0", parameter: { ...standardWerte(PLUGINS["echo@0.2.0"]), ...echo2 } });
    spuren.push({ id: sp.id, kanaele: k.kanaele }); roh[key2] = k.kanaele;
  };
  // Drums: nah und trocken, parallel komprimiert und angezerrt
  const druck = { schwelle: -26, verhaeltnis: 6, angriff: 12, freigabe: 90, aufholen: 7, anteil: 55, antrieb: 7, waerme: 35 };
  dazu("kick", `Kick · ${P.kick}`, "drums", q([D, "kick", P.kick], "kick", "kick", muster(plan.zeilen.kick)), { pegel: -3, zug: { ...druck, angriff: 20, tiefDB: 2, tiefF: 70 } });
  dazu("snare", `Snare · ${P.snare[2]}`, "drums", q(P.snare, "snare", "snare", muster(plan.zeilen.snare)), { pegel: -4, pan: -0.05, raum: { anteil: 10, nachhall: 0.7 }, zug: { ...druck, mitteF: 220, mitteDB: 2, hochDB: 2 } });
  dazu("hat", `Hi-Hat · ${P.hat}`, "drums", q([D, "hat", P.hat], "hat", "hat", muster(plan.zeilen.hat)), { pegel: -13, pan: 0.2, zug: { hochpass: 300, antrieb: 3 } });
  dazu("maschine", `Maschine · ${P.maschine[2]}`, "drums", q(P.maschine, "perkussion", "maschine", muster(plan.zeilen.maschine)), { pegel: -9, pan: -0.3, zug: { ...druck, antrieb: 12, hochpass: 120 }, echo2: { anteil: 18, zeit: Math.round((takt / n) * 3 * 1000), rueck: 35, rechts: 150, ducken: 40, dunkel: 3000 } });
  // Bass: Motor, gesättigt, mit Unteroktave
  dazu("bass", `Bass · ${P.bass[2]}`, "bass", q(P.bass, "bass", "bass", { noten: plan.bass }, P.bassWerte), { pegel: P.bassPegel ?? -4, bassfett: P.bassfett, zug: { schwelle: -22, verhaeltnis: 4, angriff: 15, freigabe: 120, aufholen: 4, antrieb: 6, waerme: 45 } });
  plan.stimmen.forEach((s, i) => dazu(`stimme${i + 1}`, `${s.e[2]} · ${s.k} auf ${s.c}`, "synth", q(s.e, "tasten", `stimme${i + 1}`, { noten: s.noten }), { pegel: s.e[0] === S ? -11 : -7, pan: s.pan, raum: { anteil: 14, nachhall: 1.3 }, zug: { hochpass: 140, schwelle: -24, verhaeltnis: 3, angriff: 8, freigabe: 100, aufholen: 3, antrieb: 4, waerme: 25 }, echo2: i === 1 ? { anteil: 22, zeit: Math.round((takt / n) * 3 * 1000), rueck: 42, rechts: 133, ducken: 60, leiern: 30, dunkel: 2800 } : null }));
  dazu("flaeche", `Fläche · ${P.flaeche[2]}`, "flaeche", q(P.flaeche, "flaeche", "flaeche", { noten: plan.flaeche }), { pegel: P.flaeche[0] === S ? -17 : -13, raum: { anteil: 30, nachhall: 2.6 }, zug: { hochpass: 90 } });
  if (P.riff) dazu("riff", `Riff · ${P.riff[2]}`, "synth", q(P.riff, "melodie", "riff", { noten: plan.riff }), { pegel: -8, pan: -0.1, raum: { anteil: 16, nachhall: 1.6 }, zug: { antrieb: 8, waerme: 40, schwelle: -22, verhaeltnis: 3, aufholen: 3 } });
  // Störspur aus den Stimmen
  const stoer = stoerspur([roh.stimme1, roh.stimme2], plan, rnd), sid = "s-stoer";
  p.spuren.push({ id: sid, name: "Störung", typ: "synth", quelle: null, datei: null, pegel: P.stoerMehr ? -5 : -8, pan: 0.25, stumm: false, solo: false, vorher: false, kette: [{ plugin: PR.KANALZUG, parameter: { ...standardWerte(PLUGINS[PR.KANALZUG]), hochpass: 250, tiefpass: 6000, antrieb: 12, waerme: 50 }, variante: 0 }, { plugin: PR.RAUM, parameter: { ...standardWerte(PLUGINS[PR.RAUM]), anteil: 20, nachhall: 1.8 } }] });
  spuren.push({ id: sid, kanaele: stoer });
  // Summe: Bus-Kompression und Sättigung, dann in den Limiter bis −10 LUFS
  Object.assign(p.master.kette[0].parameter, { schwelle: -16, verhaeltnis: 2.5, angriff: 30, freigabe: 180, aufholen: 2, waerme: 20 });
  const grenze = p.master.kette[1].parameter; let r, m;
  for (let k = 0; k < 5; k++) { r = await rendern({ rate: RATE, plugins: PLUGINS, spuren, zustand: PR.motorZustand(p), stems: false }); m = messen(r.summe, RATE); const d = ZIEL_LUFS - m.lufs; if (Math.abs(d) < 0.3) break; grenze.antrieb = klemme(grenze.antrieb + d, 0, 18); }
  const kurz = Math.min(r.summe[0].length, Math.round((plan.takte * takt + 1.2) * RATE)), summe = r.summe.map((s) => s.slice(0, kurz)), aus = Math.round(0.4 * RATE);
  for (const s of summe) for (let i = 0; i < aus; i++) s[kurz - 1 - i] *= i / aus;
  for (const s of summe) for (const x of s) if (!Number.isFinite(x)) throw new Error("ungültiger Abtastwert");
  const name = `bienne-druck-${key}`, datei = join(ziel, `${name}.wav`);
  writeFileSync(datei, wavSchreiben(summe, RATE, { bits: "24" }));
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", datei, "-c:a", "libmp3lame", "-b:a", "224k", datei.replace(/\.wav$/, ".mp3")]);
  const mm = messen(summe, RATE), info = { probe: key, name: P.name, taktart: `${a.name} (${a.gruppen.join("+")})`, bpm: P.bpm, modus: P.modus, zentrum: H.tonName(P.zentrum), takte: plan.takte, abriss: Math.round(plan.abVon * takt * 10) / 10, spuren: p.spuren.map((s) => s.name), stimmen: plan.stimmen.map((s) => `${s.e[2]}: ${s.k} auf ${s.c}, ${s.noten.length} Töne`), bassToene: plan.bass.length, grenzeAntrieb: grenze.antrieb, messung: mm };
  writeFileSync(join(ziel, `${name}.json`), JSON.stringify(info, null, 1));
  console.log(`${key}: ${info.taktart}, ${P.bpm} BPM, ${info.zentrum} ${P.modus}, ${plan.takte} Takte, Abriss bei ${info.abriss} s\n  ${info.spuren.join(" · ")}\n  ${info.stimmen.join(" · ")} · Bass ${plan.bass.length} Töne\n  → ${mm.dauer} s, ${mm.lufs} LUFS, ${mm.tp} dBTP, Limiter-Antrieb ${grenze.antrieb.toFixed(1)} dB, gerechnet in ${Math.round((Date.now() - t0) / 1000)} s`);
}

if (process.argv[1]?.endsWith("bienne-druck.mjs")) {
  const [ziel, ...rest] = process.argv.slice(2);
  if (!ziel) { console.log("node tools/bienne-druck.mjs <ziel-ordner> [warm kalt gemischt]"); process.exit(1); }
  mkdirSync(ziel, { recursive: true });
  for (const k of rest.length ? rest : Object.keys(PROBEN)) await probe(k, ziel);
}
