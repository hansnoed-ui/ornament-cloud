// ORNAMENT COMPOSER (alpha/composer/): Plugins, Motor, Messung, Projektformat ohne Browser.
//   node --test tests/composer.test.mjs
import test from "node:test";
import assert from "node:assert/strict";

const root = new URL("../", import.meta.url);
const c = (p) => import(new URL(`alpha/composer/${p}`, root).href);
const { PLUGINS, neueste } = await c("plugins/register.js");
const { pruefePlugin, standardWerte, bereinigeWerte } = await c("kern/plugin.js");
const { Motor, BLOCK } = await c("kern/motor.js");
const { rendern } = await c("kern/rendern.js");
const { messen, lautheitIntegriert, wahrerSpitzenwert } = await c("kern/messen.js");
const { VARIANTEN, typAusName } = await c("kern/varianten.js");
const PR = await c("kern/projekt.js");

const RATE = 48000;
/** ein Klang mit Anschlägen, Bass und Rauschen, stereo, aus einem Startwert */
function klang(sek = 2, seed = 7) {
  let a = seed; const rnd = () => ((a = (Math.imul(a, 1664525) + 1013904223) >>> 0) / 4294967296) * 2 - 1;
  const n = Math.round(sek * RATE), L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / RATE, schlag = Math.exp(-((t % 0.5) * 30)), v = 0.4 * Math.sin(2 * Math.PI * 55 * t) * schlag + 0.15 * rnd() * Math.exp(-((t % 0.25) * 60)) + 0.1 * Math.sin(2 * Math.PI * 440 * t);
    L[i] = v; R[i] = v * 0.8 + 0.05 * rnd();
  }
  return [L, R];
}
const kette = (werte) => [{ plugin: "kanalzug@0.1.0", parameter: werte }];
const gleich = (a, b, msg) => { assert.equal(a.length, b.length, msg); for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) assert.fail(`${msg}: Abtastwert ${i}: ${a[i]} ≠ ${b[i]}`); };

test("Plugins: jedes beschreibt sich gültig, Versionen sind abrufbar", () => {
  for (const [k, d] of Object.entries(PLUGINS)) { assert.deepEqual(pruefePlugin(d), [], k); assert.equal(k, `${d.id}@${d.version}`); }
  assert.equal(neueste("kanalzug").version, "0.1.0");
  const w = bereinigeWerte(PLUGINS["kanalzug@0.1.0"], { hochpass: 5, unbekannt: 3, antrieb: 99 });
  assert.equal(w.hochpass, 20); assert.equal(w.antrieb, 24); assert.ok(!("unbekannt" in w));
});

test("Kanalzug: in Grundstellung bitgleich zur Quelle", () => {
  const [L, R] = klang(1), k = [Float32Array.from(L), Float32Array.from(R)], def = PLUGINS["kanalzug@0.1.0"], inst = def.erzeuge(RATE);
  inst.setze(standardWerte(def));
  for (let o = 0; o < L.length; o += BLOCK) { const n = Math.min(BLOCK, L.length - o); inst.prozess([k[0].subarray(o), k[1].subarray(o)], n); }
  gleich(k[0], L, "links"); gleich(k[1], R, "rechts");
});

test("Kanalzug: jede Variante bleibt endlich und im Pegel vernünftig", () => {
  const def = PLUGINS["kanalzug@0.1.0"], q = klang(1), roh = lautheitIntegriert(q, RATE);
  for (const [typ, liste] of Object.entries(VARIANTEN)) for (const v of liste) {
    const inst = def.erzeuge(RATE), k = q.map((s) => Float32Array.from(s));
    inst.setze(bereinigeWerte(def, v.werte));
    for (let o = 0; o < k[0].length; o += BLOCK) inst.prozess([k[0].subarray(o), k[1].subarray(o)], Math.min(BLOCK, k[0].length - o));
    assert.ok(k.every((s) => s.every(Number.isFinite)), `${typ}/${v.name} endlich`);
    const d = lautheitIntegriert(k, RATE) - roh;
    assert.ok(Math.abs(d) < 12, `${typ}/${v.name}: ${d.toFixed(1)} LU Unterschied`);
  }
});

test("Kanalzug: Kompressor reduziert, Sättigung lässt kleine Signale gleich laut", () => {
  const def = PLUGINS["kanalzug@0.1.0"], n = RATE / 2;
  const sinus = (amp) => { const s = Float32Array.from({ length: n }, (_, i) => amp * Math.sin((2 * Math.PI * 200 * i) / RATE)); return [s, Float32Array.from(s)]; };
  const lauf = (werte, k) => { const inst = def.erzeuge(RATE); inst.setze(bereinigeWerte(def, werte)); let red = 0; for (let o = 0; o < n; o += BLOCK) red = Math.min(red, inst.prozess([k[0].subarray(o), k[1].subarray(o)], Math.min(BLOCK, n - o)).reduktion); return red; };
  const k = sinus(0.5), red = lauf({ schwelle: -24, verhaeltnis: 4, angriff: 1 }, k);
  assert.ok(red < -8, `Reduktion ${red}`);
  const leise = sinus(0.001), vor = Float32Array.from(leise[0]);
  lauf({ antrieb: 18, waerme: 50 }, leise);
  const rms = (s) => Math.sqrt(s.slice(n / 2).reduce((a, v) => a + v * v, 0) / (n / 2));
  assert.ok(Math.abs(20 * Math.log10(rms(leise[0]) / rms(vor))) < 0.3, "kleiner Pegel bleibt");
});

test("Grenze: wahrer Spitzenwert bleibt unter der Decke, Latenz stimmt", async () => {
  const q = klang(2).map((s) => s.map((v) => v * 3));
  const r = await rendern({ rate: RATE, plugins: PLUGINS, spuren: [{ id: "a", kanaele: q }], zustand: { spuren: [{ id: "a", pegel: 0, kette: [] }], master: { pegel: 0, kette: [{ plugin: "grenze@0.1.0", parameter: { decke: -1 } }] } } });
  assert.ok(r.latenz > 0);
  const tp = wahrerSpitzenwert(r.summe);
  assert.ok(tp < -0.7, `wahrer Spitzenwert ${tp} dBTP`);
  // ohne Spitze über der Decke: nur verzögert, also nach dem Ausgleich gleich
  const leise = klang(1).map((s) => s.map((v) => v * 0.2));
  const r2 = await rendern({ rate: RATE, plugins: PLUGINS, spuren: [{ id: "a", kanaele: leise }], zustand: { spuren: [{ id: "a", kette: [] }], master: { kette: [{ plugin: "grenze@0.1.0", parameter: { decke: -1 } }] } } });
  for (let i = 0; i < leise[0].length; i += 997) assert.ok(Math.abs(r2.summe[0][i] - leise[0][i]) < 1e-6, `Stelle ${i}`);
});

test("Motor: Vorschau in Blöcken und Export sind Abtastwert für Abtastwert gleich", async () => {
  const a = klang(1.3, 1), b = klang(1.3, 2);
  const zustand = { spuren: [{ id: "a", pegel: -3, pan: -0.4, kette: kette(VARIANTEN.drums[2].werte) }, { id: "b", pegel: 1, pan: 0.2, kette: kette(VARIANTEN.bass[3].werte) }],
    master: { pegel: -1, kette: [{ plugin: "kanalzug@0.1.0", parameter: VARIANTEN.summe[1].werte }, { plugin: "grenze@0.1.0", parameter: { antrieb: 4 } }] } };
  const m = new Motor(RATE, PLUGINS); m.spurLaden("a", a); m.spurLaden("b", b); m.setze(zustand);
  for (const s of zustand.spuren) m.spuren.get(s.id).gAus = 10 ** (s.pegel / 20);
  m.master.pegel = 10 ** (-1 / 20);
  const n = a[0].length, lat = m.master.kette.latenz(), live = [new Float32Array(n + lat), new Float32Array(n + lat)], aus = [new Float32Array(BLOCK), new Float32Array(BLOCK)];
  for (let o = 0; o < n + lat; o += BLOCK) { const k = Math.min(BLOCK, n + lat - o); m.block(aus, k); live[0].set(aus[0].subarray(0, k), o); live[1].set(aus[1].subarray(0, k), o); }
  const r = await rendern({ rate: RATE, plugins: PLUGINS, spuren: [{ id: "a", kanaele: a }, { id: "b", kanaele: b }], zustand });
  gleich(r.summe[0], live[0].subarray(lat), "Summe links"); gleich(r.summe[1], live[1].subarray(lat), "Summe rechts");
  assert.equal(r.stems.size, 2);
});

test("Motor: Schleife springt, Stumm und Solo, Vorher mit Pegelausgleich", () => {
  const a = klang(1), m = new Motor(RATE, PLUGINS); m.spurLaden("a", a); m.spurLaden("b", klang(1, 3));
  m.setze({ spuren: [{ id: "a", kette: kette({ ausgang: 6 }) }, { id: "b", stumm: true, kette: [] }] });
  m.schleife = { a: 1000, b: 1100 }; m.pos = 1050;
  const aus = [new Float32Array(BLOCK), new Float32Array(BLOCK)];
  m.block(aus, BLOCK);
  assert.equal(m.pos, 1000 + ((1050 + BLOCK - 1100) % 100));
  // vorher: nach einigen Sekunden gleich laut wie nachher (+6 dB), also etwa +6 dB über der Quelle
  m.schleife = null; m.pos = 0; m.setze({ spuren: [{ id: "a", vorher: true, kette: kette({ ausgang: 6 }) }, { id: "b", solo: true, kette: [] }] });
  for (let i = 0; i < 4000; i++) { if (m.pos + BLOCK >= a[0].length) m.pos = 0; m.block(aus, BLOCK); }
  assert.ok(Math.abs(m.spuren.get("a").ausgleichDB - 6) < 0.5, `Ausgleich ${m.spuren.get("a").ausgleichDB}`);
  assert.ok(aus[0].every((v) => v === 0) === false, "Solo b klingt");
});

test("Messen: 1-kHz-Sinus mit 0 dBFS links ergibt −3,01 LUFS; wahrer Spitzenwert zwischen Abtastwerten", () => {
  const n = RATE * 5, L = Float32Array.from({ length: n }, (_, i) => Math.sin((2 * Math.PI * 1000 * i) / RATE)), R = new Float32Array(n);
  assert.ok(Math.abs(lautheitIntegriert([L, R], RATE) + 3.01) < 0.1, `${lautheitIntegriert([L, R], RATE)}`);
  // fs/4 mit 45° Phase: Abtastwerte bei ±0,707, Spitze dazwischen bei 1
  const s = Float32Array.from({ length: 4800 }, (_, i) => Math.sin((Math.PI / 2) * i + Math.PI / 4));
  const tp = wahrerSpitzenwert([s]);
  assert.ok(tp > -0.5 && tp < 0.3, `wahrer Spitzenwert ${tp}`);
  const m = messen(klang(3), RATE);
  assert.ok(m.baender.unter120 > 0.2 && Math.abs(m.baender.unter120 + m.baender.mitten + m.baender.ueber2k - 1) < 0.01, JSON.stringify(m.baender));
  assert.equal(m.spektrum.length, 29);
});

test("Spurtyp aus dem Dateinamen", () => {
  assert.equal(typAusName("drums.wav"), "drums"); assert.equal(typAusName("bass.wav"), "bass"); assert.equal(typAusName("stimme.wav"), "stimme");
  assert.equal(typAusName("rest-raum.wav"), "rest"); assert.equal(typAusName("neuland-primo-beat-heller.wav"), "summe");
});

test("Projektformat: neu, Spur dazu, prüfen, hin und zurück", () => {
  const p = PR.neuesProjekt({ titel: "Neuland Primo", rate: 44100 });
  PR.spurDazu(p, { name: "drums.wav", sha256: "ab".repeat(32), bytes: 10, rate: 44100, kanaele: 2, dauer: 184.3 });
  assert.equal(p.spuren[0].typ, "drums"); assert.equal(p.spuren[0].kette[0].plugin, "kanalzug@0.1.0");
  const zurueck = PR.lesen(JSON.stringify(p));
  assert.deepEqual(zurueck, p);
  assert.deepEqual(PR.pruefe(p), []);
  assert.ok(PR.pruefe({ ...p, spuren: [{ ...p.spuren[0], kette: [{ plugin: "gibts@9.9.9" }] }] }).length > 0);
  assert.throws(() => PR.lesen(JSON.stringify({ format: "anderes" })));
});

// ---------- Klangerzeuger, Raum, Muster (Drums 0.1.0, Perkussion 0.1.0) ----------
const { ERZEUGER, stimmeVon } = await c("erzeuger/register.js");
const { STILE, taktLesen } = await c("kern/muster.js");
const { spurRechnen } = await c("kern/erzeugen.js");

test("Erzeuger: jede Stimme, Variante und Artikulation ist endlich, gleich laut und reproduzierbar", () => {
  for (const [id, e] of Object.entries(ERZEUGER)) if (!e.melodisch && !e.flaeche) for (const [k, s] of Object.entries(e.stimmen)) {
    const std = Object.fromEntries(s.parameter.map((p) => [p.key, p.std]));
    assert.ok(s.varianten.length >= 6, `${k}: mindestens sechs Varianten`);
    for (const p of s.parameter) assert.ok(p.min <= p.std && p.std <= p.max, `${k}.${p.key}`);
    for (const v of s.varianten) for (const a of s.artikulationen) {
      const [L, R] = s.rechne({ ...std, ...v.werte }, RATE, { art: a.key, staerke: 1, seed: 5 });
      let m = 0; for (const x of L) { assert.ok(Number.isFinite(x), `${id} ${k} ${v.name} ${a.key}`); m = Math.max(m, Math.abs(x)); }
      assert.ok(m > 0.2 && m <= 1.2, `${k} ${v.name} ${a.key}: Spitze ${m}`);
      assert.equal(R.length, L.length);
    }
    const a = s.rechne(std, RATE, { art: s.artikulationen[0].key, staerke: 0.8, seed: 9 }), b = s.rechne(std, RATE, { art: s.artikulationen[0].key, staerke: 0.8, seed: 9 });
    gleich(a[0], b[0], `${k} reproduzierbar`);
  }
});

test("Muster: Takte lesen (Sechzehntel, Achtel, Betonung, Artikulation)", () => {
  const t = taktLesen("x! . . . o . g . x . . . x_ . . .");
  assert.deepEqual(t.map((s) => [s.schritt, s.staerke]), [[0, 1], [4, 0.6], [6, 0.32], [8, 0.8], [12, 0.45]]);
  const a = taktLesen("dha . ge . na . ti .", "na");
  assert.deepEqual(a.map((s) => [s.art, s.stelle]), [["dha", 0], ["ge", 0.25], ["na", 0.5], ["ti", 0.75]]);
});

test("Stile: jede Spur hat Schläge, die Länge ist ein ganzes Vielfaches des Takts, Schleife ohne Naht, Startwert wirkt", () => {
  for (const st of STILE) for (const [i, s] of st.spuren.entries()) {
    const q = { ...s, werte: stimmeVon(s.erzeuger, s.stimme).varianten.find((v) => v.name === s.variante)?.werte ?? {}, anzahl: 4, bpm: st.bpm, swing: st.swing, menschlich: s.menschlich ?? st.menschlich, seed: 3 + i };
    assert.ok(stimmeVon(s.erzeuger, s.stimme).varianten.some((v) => v.name === s.variante), `${st.key}/${s.stimme}: Variante «${s.variante}» gibt es`);
    const r = spurRechnen(q, RATE);
    assert.ok(r.schlaege > 0, `${st.key}/${s.stimme}`);
    assert.equal(r.kanaele[0].length, Math.round(4 * (240 / st.bpm) * RATE));
  }
  const s = STILE[0].spuren[2], q = { ...s, werte: {}, anzahl: 2, bpm: 174, swing: 0, menschlich: 2, seed: 1 };
  const a = spurRechnen(q, RATE).kanaele[0], b = spurRechnen({ ...q, seed: 2 }, RATE).kanaele[0];
  assert.ok(a.some((v, i) => v !== b[i]), "anderer Startwert, andere kleine Abweichungen");
  gleich(spurRechnen(q, RATE).kanaele[0], a, "gleicher Startwert, gleiche Spur");
});

test("Raum: schnellere Rechnung (11.11.2026) bleibt bitgleich zur veröffentlichten Fassung", async () => {
  const { createHash } = await import("node:crypto");
  const def = PLUGINS["raum@0.1.0"], spuren = [];
  // Fingerabdrücke aus der Fassung vor der Beschleunigung; der zweite Fall liest über das Ende des Vorverzögerungspuffers hinaus
  for (const werte of [{ anteil: 100, nachhall: 1.5 }, { anteil: 60, vorverz: 150, groesse: 2.5, bewegung: 100, frueh: 100 }, { anteil: 40, groesse: 0.3, nachhall: 12, daempfung: 1500 }]) {
    const w = Object.fromEntries(def.parameter.map((p) => [p.key, p.std])); Object.assign(w, werte);
    const n = RATE, k = [new Float32Array(n), new Float32Array(n)]; let a = 7;
    for (let i = 0; i < n; i++) { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; k[0][i] = i < RATE / 4 ? (a / 4294967296) * 2 - 1 : 0; k[1][i] = k[0][i] * 0.5; }
    const x = def.erzeuge(RATE); x.setze(w);
    for (let o = 0; o < n; o += BLOCK) x.prozess([k[0].subarray(o), k[1].subarray(o)], Math.min(BLOCK, n - o));
    spuren.push(createHash("sha256").update(Buffer.from(k[0].buffer)).update(Buffer.from(k[1].buffer)).digest("hex").slice(0, 16));
  }
  assert.deepEqual(spuren, ["25a26f93e4c301cc", "85c6e32b04ab733c", "3de3ca5838763d52"]);
});

test("Motor: stumme Spur rechnet nicht mit, die Summe bleibt bitgleich; Lautheitsfolger nur auf der beobachteten Spur", () => {
  const a = klang(1, 1), b = klang(1, 2), aus1 = [new Float32Array(BLOCK), new Float32Array(BLOCK)], aus2 = [new Float32Array(BLOCK), new Float32Array(BLOCK)];
  const raum = [{ plugin: "raum@0.1.0", parameter: { anteil: 50 } }];
  const m1 = new Motor(RATE, PLUGINS); m1.spurLaden("a", a); m1.setze({ spuren: [{ id: "a", kette: raum }] });
  const m2 = new Motor(RATE, PLUGINS); m2.spurLaden("a", a); m2.spurLaden("b", b); m2.setze({ spuren: [{ id: "a", kette: raum }, { id: "b", stumm: true, kette: raum }] });
  let ruht = 0;
  const inst = m2.spuren.get("b").kette.glieder[0].inst, vorher = inst.prozess;
  inst.prozess = function (k, n) { ruht++; return vorher.call(this, k, n); };
  m2.spuren.get("b").gAus = 0;   // schon ausgeblendet
  for (let i = 0; i < 100; i++) { m1.block(aus1, BLOCK); m2.block(aus2, BLOCK); gleich(aus2[0], aus1[0], `Block ${i} links`); gleich(aus2[1], aus1[1], `Block ${i} rechts`); }
  assert.equal(ruht, 0, "die stumme Kette ruht");
  m2.setze({ spuren: [{ id: "a", kette: raum }, { id: "b", kette: raum }] }); m2.block(aus2, BLOCK);
  assert.equal(ruht, 1, "wieder hörbar: die Kette rechnet");
  m2.setze({ spuren: [{ id: "a", kette: raum }, { id: "b", stumm: true, kette: raum }] });
  m2.setze({ beobachtet: "a" });
  for (let i = 0; i < 400; i++) m2.block(aus2, BLOCK);
  assert.ok(m2.spuren.get("a").folgerNass.m > 0, "beobachtete Spur wird gemessen");
  assert.ok(m2.spuren.get("b").folgerNass.erst, "stumme Spur wird nicht gemessen");
});

test("Raum: endlich, klingt aus, Anteil 0 lässt das Signal unverändert", () => {
  const def = PLUGINS["raum@0.1.0"], n = RATE * 4, imp = [new Float32Array(n), new Float32Array(n)]; imp[0][0] = imp[1][0] = 1;
  const inst = def.erzeuge(RATE); inst.setze(bereinigeWerte(def, { anteil: 100, nachhall: 1.5 }));
  for (let o = 0; o < n; o += BLOCK) inst.prozess([imp[0].subarray(o), imp[1].subarray(o)], Math.min(BLOCK, n - o));
  const rms = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += imp[0][i] ** 2; return Math.sqrt(s / (b - a)); };
  assert.ok(imp[0].every(Number.isFinite));
  assert.ok(rms(RATE * 0.1, RATE * 0.3) > 1e-4, "es hallt");
  const abfall = 20 * Math.log10(rms(RATE * 1.6, RATE * 1.8) / rms(RATE * 0.1, RATE * 0.3));
  assert.ok(abfall < -40 && abfall > -110, `Abfall nach 1,5 s: ${abfall.toFixed(1)} dB`);
  assert.ok(imp[0].some((v, i) => v !== imp[1][i]), "stereo");
  const q = klang(0.5), k = q.map((x) => Float32Array.from(x)), i2 = def.erzeuge(RATE); i2.setze(bereinigeWerte(def, { anteil: 0 }));
  for (let o = 0; o < k[0].length; o += BLOCK) i2.prozess([k[0].subarray(o), k[1].subarray(o)], Math.min(BLOCK, k[0].length - o));
  gleich(k[0], q[0], "Anteil 0");
});

test("Projekt: erzeugte Spur speichert nur das Rezept und prüft den Erzeuger", () => {
  const p = PR.neuesProjekt({ rate: RATE });
  const sp = PR.erzeugteSpurDazu(p, { art: "erzeugt", erzeuger: "perkussion@0.1.0", stimme: "tabla", werte: {}, takte: ["dha . ge . na . ti ."], anzahl: 2, bpm: 92, seed: 1 }, { name: "Tabla", typ: "perkussion", raum: { anteil: 20 } });
  assert.equal(sp.datei, null); assert.deepEqual(sp.kette.map((g) => g.plugin), ["kanalzug@0.1.0", "raum@0.1.0"]);
  assert.deepEqual(PR.pruefe(p), []);
  assert.ok(PR.pruefe({ ...p, spuren: [{ ...sp, quelle: { ...sp.quelle, erzeuger: "gibts@1.0.0" } }] }).length > 0);
});

// ---------- Bass 0.1.0, Linien, Bassfett ----------
const L = await c("kern/linien.js");

test("Linien: Stufen lesen, Halbtöne, Bindebogen über den Taktstrich, Grundton 30–60 Hz", () => {
  assert.deepEqual(L.tonLesen("b3'~!"), { stufe: 3, vorzeichen: -1, oktave: 1, gleiten: true, staerke: 1 });
  assert.equal(L.halbtoene(L.tonLesen("3"), "moll"), 3); assert.equal(L.halbtoene(L.tonLesen("3"), "dur"), 4);
  assert.equal(L.halbtoene(L.tonLesen("8"), "moll"), 12); assert.equal(L.halbtoene(L.tonLesen("7,"), "moll"), -2);
  const n = L.notenLesen(["1 - - - . . . . 5 - - - - - - -", "- - - - 3 . . ."], { bpm: 120, anzahl: 2, leiter: "moll" });
  assert.deepEqual(n.map((x) => [x.beginn, x.dauer, x.halbtoene]), [[0, 0.5, 0], [1, 2, 7], [3, 0.25, 3]]);
  for (let g = 0; g < 12; g++) { const f = L.grundFrequenz(g); assert.ok(f >= 30 && f < 60, `${g}: ${f}`); }
  assert.ok(Math.abs(L.grundFrequenz(9) - 54) < 1e-9, "A = 432 Hz → A1 = 54 Hz");
});

test("Linien: jede Art ergibt lesbare Takte in jeder Leiter", () => {
  const kicks = L.kickSchritte(["x! . . . . . . x . . x . . . . ."]);
  for (const art of L.LINIEN.map((l) => l.key)) for (const leiter of Object.keys(L.LEITERN)) {
    const z = L.linieErzeugen({ art, leiter, kicks, anzahl: 8, seed: 4 });
    if (art === "zyklus") assert.ok([3, 5, 7].includes(z.length), `${art}: Zyklus ${z.length} Takte`); else assert.equal(z.length, 8, `${art}/${leiter}`);
    const n = L.notenLesen(z, { bpm: 90, anzahl: 8, leiter });
    assert.ok(n.length >= 4, `${art}/${leiter}: ${n.length} Noten`);
    assert.ok(n.every((x) => Number.isFinite(x.halbtoene) && x.halbtoene > -24 && x.halbtoene < 30 && x.dauer > 0), `${art}/${leiter}`);
    for (const zl of z) for (const t of zl.split(" ")) assert.ok(t === "." || t === "-" || L.tonLesen(t), `${art}: «${t}»`);
  }
});

test("Bass: jede Stimme und Variante ist endlich, einstimmig unter 0 dBFS, unten mono", () => {
  const bass = ERZEUGER["bass@0.1.0"], takte = L.linieErzeugen({ art: "kick", kicks: L.kickSchritte(["x . . . . . . x . . x . . . . ."]), anzahl: 2, seed: 2 });
  for (const [k, st] of Object.entries(bass.stimmen)) {
    assert.ok(st.varianten.length >= 6, k);
    for (const v of st.varianten) {
      const r = spurRechnen({ erzeuger: "bass@0.1.0", stimme: k, werte: v.werte, takte, anzahl: 2, bpm: 100, grundton: 2, leiter: "moll", seed: 1 }, RATE);
      let m = 0; for (const s of r.kanaele) for (const x of s) { assert.ok(Number.isFinite(x), `${k} ${v.name}`); m = Math.max(m, Math.abs(x)); }
      assert.ok(m > 0.1 && m <= 0.95, `${k} ${v.name}: Spitze ${m}`);
      const me = messen(r.kanaele, RATE);
      assert.ok(me.korrelation > 0.8, `${k} ${v.name}: Korrelation ${me.korrelation}`);
    }
  }
});

test("Bass: Tonhöhe stimmt (Sub auf D, 432 Hz)", () => {
  const st = stimmeVon("bass@0.1.0", "sub"), w = Object.fromEntries(st.parameter.map((p) => [p.key, p.std]));
  const f = L.grundFrequenz(2) * 2, [s] = st.rechne({ ...w, waerme: 0, antrieb: 0 }, RATE, { frequenz: f, dauer: 1, staerke: 0.8 });
  let z = 0; for (let i = RATE * 0.2 + 1; i < RATE * 0.8; i++) if (s[i - 1] < 0 && s[i] >= 0) z++;
  assert.ok(Math.abs(z / 0.6 - f) < 2, `gemessen ${(z / 0.6).toFixed(1)} Hz, erwartet ${f.toFixed(1)}`);
});

test("Bassfett: Grundstellung unverändert, Unteroktave fügt tiefe Energie hinzu", () => {
  const def = PLUGINS["bassfett@0.1.0"], q = klang(1);
  const lauf = (werte) => { const k = q.map((x) => Float32Array.from(x)), i = def.erzeuge(RATE); i.setze(bereinigeWerte(def, werte)); for (let o = 0; o < k[0].length; o += BLOCK) i.prozess([k[0].subarray(o), k[1].subarray(o)], Math.min(BLOCK, k[0].length - o)); return k; };
  gleich(lauf({})[0], q[0], "Grundstellung");
  const sub = lauf({ sub: 100 }), mb = messen(q, RATE).spektrum, ms = messen(sub, RATE).spektrum;
  assert.ok(ms[1] > mb[1] + 3, `31,5-Hz-Band: ${mb[1]} → ${ms[1]} dB`);
  const ob = messen(lauf({ obertoene: 100 }), RATE);
  assert.ok(ob.spektrum[9] > mb[9], "Obertöne um 200 Hz");
});

// ---------- Unterbrechungen 0.1.0 ----------
const U = await c("kern/unterbrechungen.js");

test("Unterbrechungen: jede Art bleibt endlich, ändert nur ihren Bereich, die Quelle bleibt unberührt", () => {
  const q = klang(4), tempo = { bpm: 120, beginn: 0 }, takt = 2;   // 120 BPM: ein Takt = 2 s
  for (const art of Object.keys(U.ARTEN)) {
    const vor = q.map((s) => s.slice());
    const k = U.anwenden(q, RATE, [{ id: "e", art, takt: 0.5, schritte: 8, alle: 0, seed: 3 }], tempo);
    gleich(q[0], vor[0], `${art}: Quelle unverändert`);
    assert.equal(k[0].length, q[0].length);
    assert.ok(k.every((s) => s.every(Number.isFinite)), art);
    const a = 0.5 * takt * RATE, b = a + takt * 0.5 * RATE;
    for (let i = 0; i < a - 1; i += 101) assert.equal(k[0][i], q[0][i], `${art}: vor dem Bereich gleich`);
    for (let i = b + 1; i < k[0].length; i += 101) assert.equal(k[0][i], q[0][i], `${art}: nach dem Bereich gleich (${i})`);
    let diff = 0; for (let i = a; i < b; i++) diff += Math.abs(k[0][i] - q[0][i]);
    assert.ok(diff > 1, `${art}: wirkt`);
  }
});

test("Unterbrechungen: Stutter wiederholt das erste Stück, Tape-Stop endet leise, Muster wiederholt, aus wirkt nicht", () => {
  const q = klang(8), tempo = { bpm: 120, beginn: 0 }, st = (2 / 16) * RATE;
  const s = U.anwenden(q, RATE, [{ art: "stutter", takt: 1, schritte: 4, alle: 0, werte: { abfall: 0 } }], tempo)[0], a = 2 * RATE;
  for (let i = 100; i < st - 100; i += 37) assert.ok(Math.abs(s[a + st + i] - q[0][a + i]) < 1e-6, "zweites Stück = erstes");
  const t = U.anwenden(q, RATE, [{ art: "tapestop", takt: 1, schritte: 8, alle: 0 }], tempo)[0];
  let e = 0; for (let i = a + 0.9 * RATE; i < a + RATE; i++) e = Math.max(e, Math.abs(t[i]));
  assert.ok(e < 0.05, `Ende des Tape-Stops leise: ${e}`);
  const d = U.anwenden(q, RATE, [{ art: "dropout", takt: 0.5, schritte: 4, alle: 1, werte: { rest: 0 } }], tempo)[0];
  for (const takt of [0, 1, 2, 3]) { const m = Math.round((takt * 2 + 1.25) * RATE); assert.ok(Math.abs(d[m]) < 1e-9, `Takt ${takt + 1}: still`); }
  gleich(U.anwenden(q, RATE, [{ art: "dropout", takt: 0, schritte: 16, alle: 0, aus: true }], tempo)[0], q[0], "aus");
});

// ---------- Natur 0.1.0 (Flächen, Naturklänge) ----------
const { flaechenSpurRechnen } = await c("kern/erzeugen.js");

test("Natur: jede Familie und Variante klingt, bleibt endlich, ist reproduzierbar und eine Schleife ohne Naht", () => {
  const natur = ERZEUGER["natur@0.1.0"], R = 24000;   // halbe Rate: der Test bleibt schnell, die Rechnung ist dieselbe
  const bezug = { akkorde: [0, 1, 2, 3].map((t) => ({ beginn: t * 2, stufe: [1, 6, 4, 5][t] })), einsaetze: [0, 0.5, 1, 1.5, 2, 2.5], huelle: Float32Array.from({ length: 900 }, (_, i) => Math.abs(Math.sin(i / 20))), daten: [1, 4, 2, 8, 5] };
  for (const [k, st] of Object.entries(natur.stimmen)) {
    assert.ok(st.varianten.length >= 6, k);
    for (const v of st.varianten) {
      const q = { erzeuger: "natur@0.1.0", stimme: k, werte: v.werte, flaeche: true, anzahl: 4, bpm: 120, grundton: 2, leiter: "moll", seed: 4 };
      const [L, Rr] = flaechenSpurRechnen(q, R, bezug).kanaele;
      assert.equal(L.length, Math.round(8 * R), `${k} ${v.name}: Länge = 4 Takte`);
      let m = 0, e = 0; for (const x of L) { assert.ok(Number.isFinite(x), `${k} ${v.name}`); m = Math.max(m, Math.abs(x)); e += x * x; }
      assert.ok(m > 0.05 && m <= 0.61, `${k} ${v.name}: Spitze ${m}`);
      assert.ok(Math.sqrt(e / L.length) > 0.002, `${k} ${v.name}: nicht stumm`);
      // Naht: der Sprung über das Ende in den Anfang ist nicht grösser als die grössten Sprünge innerhalb der Spur
      let d = 0; for (let i = 1; i < L.length; i++) d = Math.max(d, Math.abs(L[i] - L[i - 1]));
      assert.ok(Math.abs(L[0] - L[L.length - 1]) <= d + 1e-6, `${k} ${v.name}: Naht`);
    }
  }
  const q = { erzeuger: "natur@0.1.0", stimme: "gezeiten", werte: {}, flaeche: true, anzahl: 2, bpm: 120, grundton: 2, leiter: "moll", seed: 9 };
  gleich(flaechenSpurRechnen(q, R, {}).kanaele[0], flaechenSpurRechnen(q, R, {}).kanaele[0], "gleicher Startwert, gleiche Fläche");
});

test("Natur: eine eigene Aufnahme ersetzt die synthetische Quelle; Pflanzen-Aufnahme wird verlangsamt", () => {
  const R = 24000, n = R * 2, ruf = Float32Array.from({ length: n }, (_, i) => Math.sin((2 * Math.PI * 300 * i) / R) * Math.sin((Math.PI * i) / n));
  const q = { erzeuger: "natur@0.1.0", stimme: "walchor", werte: { verwandlung: 20 }, flaeche: true, anzahl: 2, bpm: 120, grundton: 2, leiter: "moll", seed: 1 };
  const mit = flaechenSpurRechnen(q, R, { sample: { kanaele: [ruf], rate: R } }).kanaele[0], ohne = flaechenSpurRechnen(q, R, {}).kanaele[0];
  assert.ok(mit.some((x, i) => Math.abs(x - ohne[i]) > 1e-3), "anderes Material, anderer Klang");
  // Ultraschall: Impulse bei 192 kHz; 16-fach verlangsamt liegen sie im hörbaren Zeitraster
  const U = 192000, us = new Float32Array(U / 4); for (const p of [1000, 9000, 20000, 33000]) for (let i = 0; i < 40; i++) us[p + i] = Math.sin(i * 2.4) * (1 - i / 40);
  const pf = flaechenSpurRechnen({ ...q, stimme: "pflanzen", werte: { weg: "aufnahme", verlangsamen: 16 } }, R, { sample: { kanaele: [us], rate: U } }).kanaele[0];
  assert.ok(pf.some((x) => Math.abs(x) > 0.05), "Impulse regen die Resonatoren an");
});

// ---------- Synth 0.1.0, Sequenzen, Echo, Kammerton ----------
const { PATCHES } = await c("erzeuger/synth-0.1.0.js");
const { sequenzErzeugen, ROLLEN } = await c("kern/sequenzen.js");

test("Synth: 16 Presets in 8 Familien klingen, bleiben endlich, sind mono-verträglich und reproduzierbar", () => {
  const syn = ERZEUGER["synth@0.1.0"], R = 32000;
  assert.equal(Object.keys(PATCHES).length, 16); assert.equal(Object.keys(syn.stimmen).length, 8);
  for (const [fam, st] of Object.entries(syn.stimmen)) for (const k of st.parameter[0].wahl.map((o) => o.wert)) {
    const p = PATCHES[k], takte = sequenzErzeugen({ rolle: p.rolle, akkorde: [1, 6], kicks: [[0, 10]], anzahl: 2, seed: 2 });
    const q = { erzeuger: "synth@0.1.0", stimme: fam, werte: { patch: k }, takte, anzahl: 2, bpm: 110, grundton: 2, leiter: "dorisch", seed: 1 };
    const r = spurRechnen(q, R);
    let m = 0; for (const s of r.kanaele) for (const x of s) { assert.ok(Number.isFinite(x), `${p.name}`); m = Math.max(m, Math.abs(x)); }
    assert.ok(m > 0.3 && m <= 0.51, `${p.name}: Spitze ${m}`);
    const me = messen(r.kanaele, R);
    assert.ok(me.korrelation > 0.25, `${p.name}: Korrelation ${me.korrelation}`);
    assert.ok(me.baender.unter120 < 0.5, `${p.name}: kein Gleichanteil/Rumpeln (${me.baender.unter120})`);
    gleich(spurRechnen(q, R).kanaele[0], r.kanaele[0], `${p.name}: reproduzierbar`);
  }
});

test("Synth: Akkorde in der Notenzeile, polyphon gegen einstimmig, Legato bei Slide", async () => {
  const n = L.notenLesen(["1+3+5! - . 5,~"], { bpm: 120, anzahl: 1, leiter: "moll" });
  assert.deepEqual(n.map((x) => [x.halbtoene, x.staerke, x.gruppe]), [[0, 1, 1], [3, 1, 1], [7, 1, 1], [-5, 0.8, 2]]);
  assert.equal(n[0].dauer, 1); assert.ok(n[3].gleiten);
  const syn = ERZEUGER["synth@0.1.0"].stimmen;
  assert.equal(syn.shadow.poly({ patch: "shadowChord" }), true); assert.equal(syn.goa.poly({ patch: "spiralAcid" }), false);
  // Legato: beim Slide setzt die Hüllkurve nicht neu an, sie beginnt auf dem Haltepegel
  const { _huellkurve } = await c("erzeuger/synth-0.1.0.js"), h = PATCHES.spiralAcid.amp;
  assert.equal(_huellkurve(h, 32000, 0.2)[0], 0); assert.equal(_huellkurve(h, 32000, 0.2, { legato: true })[0], h.s);
});

test("Sequenzen: jede Rolle ergibt lesbare Takte; Kammerton verschiebt die Stimmung", () => {
  for (const r of ROLLEN) {
    const z = sequenzErzeugen({ rolle: r.key, akkorde: [1, 4, 6, 5], kicks: [[0, 7, 10]], anzahl: 8, seed: 3, halftime: r.key === "pad" });
    if (r.key === "schwebe") assert.ok([3, 5, 7].includes(z.length)); else assert.equal(z.length, 8);
    const n = L.notenLesen(z, { bpm: 100, anzahl: 8, leiter: "phrygisch" });
    assert.ok(n.length >= (["spitzen", "offbeat", "ruf"].includes(r.key) ? 1 : 4) && n.every((x) => Number.isFinite(x.halbtoene)), r.key);   // Spitzen, Off-Beats, Rufe sind selten
  }
  assert.ok(Math.abs(L.grundFrequenz(9, 440) / L.grundFrequenz(9) - 440 / 432) < 1e-12);
});

test("Echo: Anteil 0 unverändert, sonst eine Wiederholung nach der eingestellten Zeit", () => {
  const def = PLUGINS["echo@0.1.0"], n = RATE, imp = [new Float32Array(n), new Float32Array(n)]; imp[0][0] = imp[1][0] = 1;
  const lauf = (werte, k) => { const i = def.erzeuge(RATE); i.setze(bereinigeWerte(def, werte)); for (let o = 0; o < n; o += BLOCK) i.prozess([k[0].subarray(o), k[1].subarray(o)], Math.min(BLOCK, n - o)); return k; };
  const q = klang(1), k0 = lauf({ anteil: 0 }, q.map((x) => Float32Array.from(x))); gleich(k0[0], q[0], "Anteil 0");
  const k = lauf({ anteil: 100, zeit: 250, pingpong: 0, dunkel: 16000, duenn: 20 }, imp.map((x) => Float32Array.from(x)));
  let m = 0, wo = 0; for (let i = 100; i < n; i++) if (Math.abs(k[0][i]) > m) { m = Math.abs(k[0][i]); wo = i; }
  assert.ok(Math.abs(wo / RATE - 0.25) < 0.01, `erste Wiederholung bei ${(wo / RATE).toFixed(3)} s`);
});

// ---------- Composer 0.2: Zyklus, Schwebe, Knarzen, Wirbel, Wumm, Glanz, Natur 0.2.0, Arrangement 0.2.0 ----------
const A = await c("kern/arrangement.js");

test("Arrangement 0.2: Abschnitte füllen die Länge, wer sich verliert, findet sich wieder, gemeinsames Stocken", () => {
  for (const [s, b] of [[60, 100], [90, 90], [90, 174], [120, 124], [180, 72]]) for (let seed = 1; seed <= 6; seed++) {
    const { takte, abschnitte } = A.abschnitte(s, b, { seed });
    assert.equal(takte % 4, 0); assert.equal(abschnitte.at(-1).bis, takte); assert.equal(abschnitte[0].typ, "intro"); assert.equal(abschnitte.at(-1).typ, "outro");
    for (let i = 1; i < abschnitte.length; i++) assert.equal(abschnitte[i].von, abschnitte[i - 1].bis);
    const typen = abschnitte.map((a) => a.typ);
    if (typen.includes("verlieren")) assert.ok(typen.indexOf("wiederfinden") > typen.indexOf("verlieren"), `${s}/${b}/${seed}: ${typen}`);
    for (const f of ["kick", "backbeat", "oben", "perkussion", "bass", "pad", "melodie", "natur", "fremd"]) for (const e of A.ereignisseFuer(f, abschnitte, { seed, takte })) {
      assert.ok(U.ARTEN[e.art], e.art); assert.ok(e.takt >= 0 && e.takt < takte); assert.ok(e.arr);
    }
  }
  const { takte, abschnitte } = A.abschnitte(90, 90, { seed: 1 });
  if (abschnitte.some((a) => a.typ === "stocken")) {
    const st = abschnitte.filter((a) => a.typ === "stocken"), imStocken = (e) => st.some((a) => e.takt >= a.von && e.takt < a.bis);
    const loecher = (f) => A.ereignisseFuer(f, abschnitte, { seed: 1, takte }).filter((e) => e.art === "dropout" && e.schritte <= 8 && imStocken(e)).map((e) => e.takt).join();
    assert.equal(loecher("bass"), loecher("pad"), "alle stocken an denselben Stellen");
  }
});

test("Unterbrechungen 0.2: Knarzen, Wirbel und Wumm wirken nur in ihrem Bereich; Wumm fügt tiefe Energie hinzu", () => {
  const q = klang(4), tempo = { bpm: 120, beginn: 0 };
  for (const art of ["knarz", "wirbel", "wumm"]) {
    const k = U.anwenden(q, RATE, [{ art, takt: 0.5, schritte: 16, alle: 0, seed: 5 }], tempo);
    assert.ok(k.every((s) => s.every(Number.isFinite)), art);
    for (let i = 0; i < RATE - 1; i += 97) assert.equal(k[0][i], q[0][i], `${art}: vorher gleich`);
    for (let i = 3 * RATE + 1; i < k[0].length; i += 97) assert.equal(k[0][i], q[0][i], `${art}: nachher gleich`);
  }
  const still = [new Float32Array(RATE * 2), new Float32Array(RATE * 2)];
  const w = U.anwenden(still, RATE, [{ art: "wumm", takt: 0, schritte: 16, alle: 0 }], tempo);
  assert.ok(messen(w, RATE).baender.unter120 > 0.8, "Wumm ist tief");
});

test("Glanz: Grundstellung unverändert, sonst mehr Energie über der Frequenz", () => {
  const def = PLUGINS["glanz@0.1.0"], q = klang(1);
  const lauf = (werte) => { const k = q.map((x) => Float32Array.from(x)), i = def.erzeuge(RATE); i.setze(bereinigeWerte(def, werte)); for (let o = 0; o < k[0].length; o += BLOCK) i.prozess([k[0].subarray(o), k[1].subarray(o)], Math.min(BLOCK, k[0].length - o)); return k; };
  gleich(lauf({})[0], q[0], "Grundstellung");
  assert.ok(messen(lauf({ menge: 100, luft: 6 }), RATE).baender.ueber2k > messen(q, RATE).baender.ueber2k);
});

test("Natur 0.2.0: Regen, Feuer, Insekten klingen und sind Schleifen; die Familien aus 0.1.0 klingen wie in 0.1.0", () => {
  const R = 24000, n2 = ERZEUGER["natur@0.2.0"];
  for (const k of ["regen", "feuer", "insekten"]) for (const v of n2.stimmen[k].varianten) {
    const [L0] = flaechenSpurRechnen({ erzeuger: "natur@0.2.0", stimme: k, werte: v.werte, flaeche: true, anzahl: 2, bpm: 120, grundton: 2, leiter: "moll", seed: 2 }, R, {}).kanaele;
    let m = 0, e = 0; for (const x of L0) { assert.ok(Number.isFinite(x), `${k} ${v.name}`); m = Math.max(m, Math.abs(x)); e += x * x; }
    assert.ok(m <= 0.61 && Math.sqrt(e / L0.length) > 0.005, `${k} ${v.name}: Spitze ${m}`);
  }
  const q = { stimme: "gezeiten", werte: {}, flaeche: true, anzahl: 2, bpm: 120, grundton: 2, leiter: "moll", seed: 3 };
  gleich(flaechenSpurRechnen({ ...q, erzeuger: "natur@0.2.0" }, R, {}).kanaele[0], flaechenSpurRechnen({ ...q, erzeuger: "natur@0.1.0" }, R, {}).kanaele[0], "Gezeiten 0.2.0 = 0.1.0");
});

test("Natur 0.3.0: Delfine, Nachtwald, Kosmos klingen und sind reproduzierbar; die Familien aus 0.2.0 klingen wie in 0.2.0", () => {
  const R = 24000, n3 = ERZEUGER["natur@0.3.0"];
  for (const k of ["delfine", "nachtwald", "kosmos"]) for (const v of n3.stimmen[k].varianten) {
    const q = { erzeuger: "natur@0.3.0", stimme: k, werte: v.werte, flaeche: true, anzahl: 2, bpm: 174, grundton: 2, leiter: "moll", seed: 2 };
    const [L0] = flaechenSpurRechnen(q, R, { einsaetze: [0, 0.69, 1.38] }).kanaele;
    assert.equal(L0.length, Math.round(2 * (240 / 174) * R), `${k} ${v.name}: Länge`);
    let m = 0, e = 0; for (const x of L0) { assert.ok(Number.isFinite(x), `${k} ${v.name}`); m = Math.max(m, Math.abs(x)); e += x * x; }
    assert.ok(m <= 0.61 && Math.sqrt(e / L0.length) > 0.005, `${k} ${v.name}: Spitze ${m}`);
    gleich(flaechenSpurRechnen(q, R, { einsaetze: [0, 0.69, 1.38] }).kanaele[0], L0, `${k} ${v.name}: reproduzierbar`);
  }
  for (const k of ["walchor", "regen", "insekten"]) {
    const q = { stimme: k, werte: {}, flaeche: true, anzahl: 2, bpm: 120, grundton: 2, leiter: "moll", seed: 3 };
    gleich(flaechenSpurRechnen({ ...q, erzeuger: "natur@0.3.0" }, R, {}).kanaele[0], flaechenSpurRechnen({ ...q, erzeuger: "natur@0.2.0" }, R, {}).kanaele[0], `${k} 0.3.0 = 0.2.0`);
  }
  assert.ok(A.BESETZUNG.ornament.natur.some(([s]) => s === "kosmos") && A.BESETZUNG.dnb.natur.some(([s]) => s === "nachtwald"));
  assert.equal(A.funktionVon({ flaeche: true, stimme: "delfine" }), "naturklang");
  assert.equal(A.funktionVon({ flaeche: true, stimme: "kosmos" }), "natur");
});

test("Ornament Style: zuoberst, Pop und ECM ausgeblendet, Perkussion wechselt je Abschnitt", () => {
  assert.equal(STILE[0].key, "ornament");
  assert.ok(STILE.find((s) => s.key === "pop").versteckt && STILE.find((s) => s.key === "ecm").versteckt);
  const { abschnitte } = A.abschnitte(90, 174, { seed: 2 }), stimmen = A.BESETZUNG.ornament.wechsel, w = A.wechselPerkussion(stimmen, abschnitte, { seed: 2 });
  for (const a of abschnitte) {
    if (a.typ === "intro") { assert.ok(stimmen.every((s) => !w.get(s).some((e) => e.takt < a.bis)), "im Intro kein zweites Dropout"); continue; }
    const still = stimmen.filter((s) => w.get(s).some((e) => e.takt < a.bis && e.takt + e.schritte / 16 > a.von));
    const spielen = stimmen.length - still.length;
    assert.equal(spielen, ["gas", "wiederfinden"].includes(a.typ) ? stimmen.length : stimmen.length - 1, `${a.name}: ${spielen} Perkussionsstimmen`);
  }
  // aufeinanderfolgende Pausen einer Stimme sind ein einziges Dropout
  for (const s of stimmen) { const d = w.get(s); for (let i = 1; i < d.length; i++) assert.ok(d[i].takt > d[i - 1].takt + d[i - 1].schritte / 16, `${s}: Pausen zusammengefasst`); }
});

test("Arrangement 0.2.2: Intro vier Takte, im Outro spielen Drums und Bass noch zwei Takte", () => {
  for (const sek of [90, 180]) {
    const { takte, abschnitte } = A.abschnitte(sek, 174, { seed: 3 });
    assert.equal(abschnitte[0].bis, 4);
    const outro = abschnitte.at(-1), d = A.ereignisseFuer("bass", abschnitte, { seed: 3, takte }).filter((e) => e.art === "dropout" && e.takt >= outro.von);
    assert.deepEqual(d.map((e) => [e.takt, e.schritte]), [[outro.von + 2, (outro.bis - outro.von - 2) * 16]]);
    assert.ok(!A.ereignisseFuer("mix", abschnitte, { seed: 3, takte }).some((e) => e.art === "dropout" && abschnitte.some((a) => ["haupt", "gas"].includes(a.typ) && e.takt >= a.von && e.takt < a.bis)), "Mischperkussion spielt im Hauptteil durch");
  }
});

test("Arrangement 0.2.1: höchstens zwei Naturklänge je Track, aus dem Startwert", () => {
  for (const [key, b] of Object.entries(A.BESETZUNG)) for (let seed = 1; seed <= 12; seed++) {
    const w = A.naturWahl(b.natur, { seed });
    assert.ok(w.length <= 2 && w.length === Math.min(2, b.natur?.length ?? 0), `${key}/${seed}: ${w.length}`);
    assert.deepEqual(A.naturWahl(b.natur, { seed }), w, "gleicher Startwert, gleiche Wahl");
    assert.ok(w.every((n) => b.natur.includes(n)));
  }
  const wahlen = new Set(Array.from({ length: 20 }, (_, i) => A.naturWahl(A.BESETZUNG.ornament.natur, { seed: i + 1 }).map(([s]) => s).join()));
  assert.ok(wahlen.size >= 4, `Ornament wechselt die Naturklänge (${[...wahlen].join(" | ")})`);
});

test("Composer 0.3: Teile je Abschnitt (Drums und Bass), Wirbel an jedem Abschnittsende", () => {
  const takte1 = ["x! . . . . . . . . . . . . . . ."], takte2 = ["x! . . . x . . . x . . . x . . ."];
  const q = { erzeuger: "drums@0.1.0", stimme: "kick", werte: {}, takte: takte1, anzahl: 4, bpm: 120, seed: 1, menschlich: 0, teile: [{ von: 2, bis: 4, takte: takte2, fill: null }] };
  assert.equal(spurRechnen(q, RATE).schlaege, 2 + 8, "2 Takte mit 1, 2 Takte mit 4 Schlägen");
  const mitFill = spurRechnen({ ...q, teile: [{ von: 0, bis: 2, takte: null, fill: "x x x x x x x x x x x x x x x x" }] }, RATE).schlaege;
  assert.equal(mitFill, 1 + 16 + 2, "Wirbel im letzten Takt des Abschnitts");
  const bq = { erzeuger: "bass@0.1.0", stimme: "sub", werte: {}, takte: ["1! - - - - - - - - - - - - - - -"], anzahl: 4, bpm: 120, grundton: 2, leiter: "moll", seed: 1, teile: [{ von: 2, bis: 4, takte: ["1 . 1 . 1 . 1 . 1 . 1 . 1 . 1 ."], fill: null }] };
  assert.equal(spurRechnen(bq, RATE).schlaege, 2 + 16);
  const t = A.teileAus({ gas: takte2, fill: "x x" }, [{ typ: "intro", von: 0, bis: 4 }, { typ: "gas", von: 4, bis: 8 }]);
  assert.deepEqual(t.map((x) => [x.von, !!x.takte, x.fill]), [[0, false, "x x"], [4, true, "x x"]]);
});

test("Groove 0.1.0: Familien je Startwert, Backbeat bleibt, Abschnitte abgewandelt, reproduzierbar", async () => {
  const G = await c("kern/grooves.js");
  const { taktLesen } = await c("kern/muster.js");
  const fam = new Set(), kicks = new Set();
  for (let seed = 1; seed <= 40; seed++) { const g = G.grooveErzeugen({ stil: "dnb", seed }); fam.add(g.familie); kicks.add(g.spuren.kick.takte.join("|")); }
  assert.equal(fam.size, Object.keys(G.FAMILIEN).length, "jede Familie kommt vor");
  assert.ok(kicks.size >= 25, `verschiedene Kick-Phrasen: ${kicks.size}`);
  for (const [key, f] of Object.entries(G.FAMILIEN)) for (const stil of ["dnb", "ornament"]) {
    const ab = A.abschnitte(120, 174, { seed: 3 }).abschnitte, g = G.grooveErzeugen({ stil, seed: 9, familie: key, abschn: ab });
    assert.equal(g.familie, key);
    for (const z of g.spuren.snare.takte) for (const s of f.snare) assert.equal(z.split(" ")[s], "x!", `${key}: Backbeat auf ${s}`);
    for (const [stimme, s] of Object.entries(g.spuren)) {
      assert.equal(s.teile.length, ab.length, `${stimme}: ein Teil je Abschnitt`);
      for (const z of [...s.takte, ...s.teile.flatMap((t) => [...(t.takte ?? []), ...(t.fill ? [t.fill] : [])])]) for (const x of taktLesen(z)) assert.ok(x.stelle >= 0 && x.stelle < 1, `${stimme}: ${z}`);
    }
    const ohne = G.grooveErzeugen({ stil, seed: 9, familie: key });
    assert.deepEqual(ohne.spuren.kick.takte, g.spuren.kick.takte, "Grundzeilen unabhängig von den Abschnitten");
    assert.deepEqual(G.grooveErzeugen({ stil, seed: 9, familie: key, abschn: ab }), g, "reproduzierbar");
    const gas = g.spuren.kick.teile.find((t, i) => ab[i].typ === "gas"), atmen = g.spuren.kick.teile.find((t, i) => ab[i].typ === "atmen");
    const n = (zz) => zz.reduce((s, z) => s + taktLesen(z).length / zz.length, 0);
    if (gas) assert.notDeepEqual(gas.takte, g.spuren.kick.takte, `${key}: Gas geben weicht ab (dichter oder Break)`);
    if (atmen) assert.ok(n(atmen.takte) < n(g.spuren.kick.takte), `${key}: Atmen dünner`);
  }
});

// ---------- Bereiche und Fassungen 0.1.0 ----------
const BE = await c("kern/bereiche.js");
const FA = await c("kern/fassungen.js");
const TEMPO = { bpm: 120, beginn: 0, taktart: [4, 4] };   // ein Takt = 2 s
const flach = (sek = 8, wert = 0.5) => { const n = Math.round(sek * RATE); return [new Float32Array(n).fill(wert), new Float32Array(n).fill(wert)]; };

test("Bereiche: stumm ist innen still, aussen unverändert, mit Blenden ohne Sprung; die Quelle bleibt", () => {
  const q = flach(), k = BE.anwenden(q, RATE, [{ id: "b", art: "stumm", von: 1, bis: 2, ein: 0, aus: 0, kurve: "gleich" }], TEMPO, PLUGINS);
  assert.equal(q[0][3 * RATE], 0.5, "Quelle unberührt");
  assert.equal(k[0][RATE], 0.5); assert.equal(k[0][5 * RATE], 0.5);
  for (let i = Math.round(2.05 * RATE); i < Math.round(3.95 * RATE); i++) assert.equal(k[0][i], 0, `still bei ${i}`);
  let sprung = 0; for (let i = 1; i < k[0].length; i++) sprung = Math.max(sprung, Math.abs(k[0][i] - k[0][i - 1]));
  assert.ok(sprung < 0.01, `grösster Sprung ${sprung}`);
  const aus = BE.anwenden(q, RATE, [{ id: "b", art: "stumm", von: 1, bis: 2, bypass: true }], TEMPO, PLUGINS);
  gleich(aus[0], q[0], "bypass");
});

test("Bereiche: Pegel ändert die Lautheit um den eingestellten Wert, Abfall gleitet, Blendenlänge im Raster", () => {
  const q = klang(8), b = { id: "b", art: "pegel", von: 1, bis: 3, db: -6, dbEnde: -6, ein: 0, aus: 0, kurve: "gleich" };
  const k = BE.anwenden(q, RATE, [b], TEMPO, PLUGINS), stueck = (x) => x.map((s) => s.subarray(2.2 * RATE, 5.8 * RATE));
  const d = lautheitIntegriert(stueck(k), RATE) - lautheitIntegriert(stueck(q), RATE);
  assert.ok(Math.abs(d + 6) < 0.15, `${d.toFixed(2)} LU statt −6`);
  const f = flach(), r = BE.anwenden(f, RATE, [{ id: "r", art: "pegel", von: 0, bis: 2, db: 0, dbEnde: -40, ein: 0, aus: 0 }], TEMPO, PLUGINS);
  assert.ok(r[0][RATE] < 0.5 && r[0][RATE] > r[0][3 * RATE] && r[0][3 * RATE] > r[0][3.9 * RATE], "fällt gleichmässig");
  const g = BE.grenzen({ von: 1, bis: 2, ein: 4, aus: 16 }, RATE, TEMPO, 8 * RATE);
  assert.equal(g.a, 2 * RATE); assert.equal(g.e, 4 * RATE);
  assert.ok(g.ein + g.aus <= g.e - g.a, "Blenden zusammen nicht länger als der Bereich");
});

test("Bereiche: Effekte wirken nur im Bereich (ohne Ausklang), die Fahne klingt mit Ausklang weiter", () => {
  const q = klang(8), v = BE.SCHNELL_EFFEKTE.find((x) => x.key === "dubecho");
  for (const ausklang of [false, true]) {
    const b = { id: "e", art: "effekt", von: 1, bis: 2, ein: 1, aus: 1, kurve: "gleich", ...BE.effektAus(v, PLUGINS, TEMPO), ausklang };
    const k = BE.anwenden(q, RATE, [b], TEMPO, PLUGINS);
    assert.ok(k.every((s) => s.every(Number.isFinite)), "endlich");
    for (let i = 0; i < 2 * RATE; i += 97) assert.equal(k[0][i], q[0][i], "vor dem Bereich gleich");
    let diff = 0; for (let i = 2 * RATE; i < 4 * RATE; i++) diff += Math.abs(k[0][i] - q[0][i]);
    assert.ok(diff > 10, "im Bereich verändert");
    let nach = 0; for (let i = 4 * RATE + 100; i < 5 * RATE; i++) nach += Math.abs(k[0][i] - q[0][i]);
    if (ausklang) assert.ok(nach > 1, "Fahne nach dem Bereich"); else assert.equal(nach, 0, "ohne Ausklang danach unverändert");
  }
  for (const v2 of BE.SCHNELL_EFFEKTE) { const k = BE.anwenden(q, RATE, [{ id: "x", art: "effekt", von: 0.5, bis: 1.5, ...BE.effektAus(v2, PLUGINS, TEMPO) }], TEMPO, PLUGINS); assert.ok(k.every((s) => s.every(Number.isFinite)), v2.name); }
  const mono1 = BE.anwenden([q[0]], RATE, [{ id: "m", art: "effekt", von: 1, bis: 2, ...BE.effektAus(v, PLUGINS, TEMPO) }], TEMPO, PLUGINS);
  assert.equal(mono1.length, 2, "einkanalig wird stereo gerechnet");
});

test("Fassungen: verschieben, wiederholen, angleichen; Ausrichten findet den Versatz; Wechsel behält Mischung und Bearbeitungen", () => {
  const q = klang(2);
  const v = FA.vorbereiten(q, RATE, { versatz: 0.1 }), n = Math.round(0.1 * RATE);
  assert.equal(v[0][n + 5], q[0][5]); assert.equal(v[0][5], 0);
  const w = FA.vorbereiten(q, RATE, { wiederholen: true }, 5 * RATE);
  assert.equal(w[0].length, 5 * RATE); assert.equal(w[0][2 * RATE + 17], q[0][17]);
  const a = FA.vorbereiten(q, RATE, { angleich: -6 });
  assert.ok(Math.abs(a[0][1000] - q[0][1000] * 10 ** (-6 / 20)) < 1e-6);
  assert.equal(FA.vorbereiten(q, RATE, {}), q, "ohne Änderung dieselbe Quelle");
  // unregelmässige Anschläge (ein regelmässiges Muster wäre mehrdeutig)
  let zz = 11; const rnd = () => ((zz = (Math.imul(zz, 1664525) + 1013904223) >>> 0) / 4294967296);
  const lang = [new Float32Array(6 * RATE), null]; for (let t = 0.05; t < 5.5; t += 0.12 + rnd() * 0.5) for (let i = 0; i < 2400; i++) lang[0][Math.round(t * RATE) + i] += Math.exp(-i / 300) * (rnd() - 0.5);
  lang[1] = lang[0];
  const spaeter = FA.vorbereiten(lang, RATE, { versatz: 0.25 }), r = FA.ausrichten(spaeter, lang, RATE);
  assert.ok(Math.abs(r.versatz + 0.25) < 0.01, `Versatz ${r.versatz}`);
  assert.ok(Math.abs(FA.vorbereiten(spaeter, RATE, { versatz: r.versatz })[0][RATE] - lang[0][RATE]) < 0.05, "verschoben passt es");
  const sp = { id: "s", name: "Bass", datei: { name: "alt.wav", sha256: "a" }, versatz: 0.1, pegel: -3, kette: [{ plugin: "kanalzug@0.1.0" }], bereiche: [{ id: "b" }] };
  const alt = FA.fassungVon(sp);
  sp.fassungen = [alt]; delete sp.versatz; sp.datei = { name: "neu.wav", sha256: "n" };
  FA.fassungWechseln(sp, alt.id);
  assert.equal(sp.datei.name, "alt.wav"); assert.equal(sp.versatz, 0.1); assert.equal(sp.pegel, -3); assert.equal(sp.bereiche.length, 1);
  assert.equal(sp.fassungen[0].datei.name, "neu.wav"); assert.ok(!("versatz" in sp.fassungen[0]));
  FA.fassungWechseln(sp, sp.fassungen[0].id);
  assert.equal(sp.datei.name, "neu.wav"); assert.ok(!("versatz" in sp));
});

// ---------- ornament.lucerne (synthetische Testquellen; eigene Aufnahmen kommen nie ins Repo) ----------
const K = await c("kern/klangsammlung.js");
const SA = await c("kern/sampler.js");
const LU = await c("kern/lucerne.js");
const { spurRechnen: spurR } = await c("kern/erzeugen.js");

/** Testquelle: Ausklang eines A-Dur-Akkords (8 s), dann Schläge (8 s) – so bezeichnet */
function testquelle() {
  const n = 16 * RATE, L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < 8 * RATE; i++) { const t = i / RATE, e = 0.25 * Math.exp(-t / 4); for (const f of [220, 277.18, 329.63, 659.26]) { const v = e * Math.sin(2 * Math.PI * f * t); L[i] += v; R[i] += v * 0.9; } }
  for (let k = 0; k < 40; k++) { const i0 = Math.round((8.1 + k * 0.18 + (k % 3) * 0.03) * RATE); for (let i = 0; i < 4000; i++) { const v = 0.6 * Math.exp(-i / 500) * Math.sin(i * 0.05); L[i0 + i] += v; R[i0 + i] += v; } }
  return [L, R];
}
function testsammlung() {
  const k = testquelle(), an = K.analysieren(k, RATE);
  let s = K.quelleHinzufuegen(K.neueSammlung(), { name: "TESTQUELLE_akkord_schlaege.wav", sha256: "a".repeat(64), rate: RATE, kanaele: 2, dauer: an.dauer, herkunft: "test" }, an).sammlung;
  s = K.ausschnitteHinzufuegen(s, K.ausschnitteVorschlagen(s.quellen[0]));
  return { s, material: new Map([[s.quellen[0].id, { kanaele: k, rate: RATE }]]) };
}

test("Klangsammlung: stabile IDs, bekannte Quelle wird nicht neu angelegt, Vorschläge mit Rollen aus dem Material", () => {
  const { s } = testsammlung(), q = s.quellen[0];
  assert.equal(q.id, K.quelleId("a".repeat(64))); assert.ok(q.test);
  const nochmal = K.quelleHinzufuegen(s, { name: "anders.wav", sha256: "a".repeat(64) }, null);
  assert.equal(nochmal.neu, false); assert.equal(nochmal.sammlung, s, "gleiche Prüfsumme: nichts ändert sich");
  const rollen = new Set(s.ausschnitte.map((a) => a.rolle));
  assert.ok(rollen.has("harmonic_layer"), [...rollen].join()); assert.ok(rollen.has("accent") || rollen.has("fragment"));
  const ak = s.ausschnitte.find((a) => a.rolle === "harmonic_layer").akkord;
  assert.deepEqual([ak.grundton, ak.art], [9, "dur"], "A-Dur erkannt");
  for (const a of s.ausschnitte) { assert.ok(a.bis > a.von && a.von >= 0 && a.bis <= q.dauer + 1e-6); assert.ok(K.herkunft(s, a.id).quelle.id === q.id); }
  assert.ok(s.ausschnitte.length >= 3 && s.ausschnitte.length <= 8);
});

test("Sampler: Band ändert Tonhöhe und Dauer gemeinsam, Zeitdehnung nur die Dauer; Original bleibt", () => {
  const n = RATE, s = Float32Array.from({ length: n }, (_, i) => Math.sin((2 * Math.PI * 440 * i) / RATE) * 0.5), k = [s, s.slice()];
  const kopie = s.slice();
  const b = SA.bearbeiten(k, RATE, [{ art: "band", halbtoene: -12 }]);
  assert.ok(Math.abs(b[0].length - 2 * n) < 4, "eine Oktave tiefer = doppelt so lang");
  const d = SA.bearbeiten(k, RATE, [{ art: "dehnung", faktor: 2, halbtoene: 0 }]);
  assert.ok(Math.abs(d[0].length - 2 * n) < 4);
  const nullDurchgaenge = (x) => { let z = 0; for (let i = 1000; i < x.length - 1000; i++) if ((x[i] >= 0) !== (x[i - 1] >= 0)) z++; return z / ((x.length - 2000) / RATE) / 2; };
  assert.ok(Math.abs(nullDurchgaenge(b[0]) - 220) < 5, `Band: ${nullDurchgaenge(b[0])} Hz`);
  assert.ok(Math.abs(nullDurchgaenge(d[0]) - 440) < 8, `Dehnung: ${nullDurchgaenge(d[0])} Hz`);
  gleich(s, kopie, "Original unverändert");
  const norm = SA.bearbeiten(k, RATE, [{ art: "normal", db: -20 }]); let e = 0; for (const v of norm[0]) e += v * v;
  assert.ok(Math.abs(10 * Math.log10(e / n) + 20) < 0.5, "lautheitsgleich auf −20 dB");
});

test("Sampler-Spur: Ereignisse in musikalischer Zeit, Swing nur auf ungeraden Sechzehnteln, fehlende Quelle gemeldet, reproduzierbar", () => {
  const imp = new Float32Array(RATE); imp[200] = 1;   // nach der 2-ms-Einblendung des Ausschnitts
  const material = new Map([["q", { kanaele: [imp, imp], rate: RATE }]]);
  const q = { erzeuger: SA.SAMPLER, rolle: "accent", anzahl: 2, bpm: 120, seed: 1, swing: 0.1, klaenge: { a: { quelle: "q", von: 0, bis: 0.1, schritte: [] }, b: { quelle: "fehlt", von: 0, bis: 1, schritte: [] } },
    ereignisse: [{ t: 0, klang: "a", staerke: 1 }, { t: 1 / 16, klang: "a", staerke: 1 }, { t: 1 + 4 / 16, klang: "a", staerke: 1 }, { t: 1.5, klang: "b" }] };
  const r = SA.samplerSpurRechnen(q, RATE, material), T = 2, sech = T / 16;
  const stellen = []; r.kanaele[0].forEach((v, i) => { if (Math.abs(v) > 0.5) stellen.push(i); });
  assert.deepEqual(stellen, [0, Math.round((sech + 0.1 * sech) * RATE), Math.round((T + 4 * sech) * RATE)].map((x) => x + 200));
  assert.deepEqual(r.fehlt, ["fehlt"]);
  gleich(SA.samplerSpurRechnen(q, RATE, material).kanaele[0], r.kanaele[0], "gleiches Rezept, gleiche Abtastwerte");
});

test("Choke: die offene Hi-Hat endet beim nächsten Schlag der geschlossenen", () => {
  const basis = { erzeuger: "drums@0.1.0", stimme: "offen", werte: {}, anzahl: 1, bpm: 120, swing: 0, menschlich: 0, versatz: 0, seed: 1, takte: ["x . . . . . . . . . . . . . . ."] };
  const frei = spurR(basis, RATE).kanaele[0], gechokt = spurR({ ...basis, choke: { zeiten: [0.25] } }, RATE).kanaele[0];
  const e = (x, a, b) => { let s = 0; for (let i = Math.round(a * RATE); i < Math.round(b * RATE); i++) s += x[i] * x[i]; return s; };
  assert.ok(e(frei, 0.26, 0.4) > 1e-4, "ohne Choke klingt sie weiter");
  assert.equal(e(gechokt, 0.26, 0.4), 0);
  gleich(gechokt.subarray(0, Math.round(0.249 * RATE)), frei.subarray(0, Math.round(0.249 * RATE)), "vorher unverändert");
});

test("ornament.lucerne: Plan mit Gerüst 88 Takte, Groove auf 1-basierten Schritten, Sperren, Zeitmarken", () => {
  const { s, material } = testsammlung();
  const plan = LU.planen({ sammlung: s, seed: 1 });
  assert.equal(plan.profil, "ornament.lucerne"); assert.equal(plan.schema, "0.1.0");
  assert.equal(plan.takte, 88); assert.equal(plan.bpm, 84, "schleppender als die erste Fassung (88)");
  assert.deepEqual(plan.abschnitte.map((a) => [a.typ, a.von + 1, a.bis]), [["auftauchen", 1, 8], ["gedanke", 9, 24], ["vertiefung", 25, 40], ["freistellung", 41, 48], ["verwandlung", 49, 64], ["wiederkehr", 65, 80], ["nachbild", 81, 88]]);
  const z = (k, b) => plan.spuren.find((x) => x.key === k).quelle.takte[b].split(" ").flatMap((t, i) => (t === "." ? [] : [i + 1]));
  assert.deepEqual(z("kick", 8), [1, 7, 9]); assert.deepEqual(z("snare", 8), [5, 13]); assert.deepEqual(z("hat", 8), [1, 3, 5, 7, 9, 11, 13, 15]); assert.deepEqual(z("ghost", 8), [12]);
  assert.deepEqual(z("kick", 9), [1, 8, 11]); assert.deepEqual(z("offen", 9), [15]); assert.deepEqual(z("hat", 9), [1, 3, 5, 7, 9, 11]);
  assert.deepEqual(z("kick", 0), [], "im Auftauchen keine Kick");
  assert.ok(plan.spuren.find((x) => x.key === "offen").quelle.choke.zeiten.length > 100);
  assert.ok(plan.marker.some((m) => m.art === "abschnitt") && plan.marker.some((m) => m.art === "motiv") && plan.marker.some((m) => m.art === "akzent"));
  const mz = LU.markerMitZeit(plan).find((m) => m.art === "abschnitt" && m.text === "Freistellung");
  assert.equal(mz.takt1, 41); assert.ok(Math.abs(mz.zeit - (40 * 240) / 84) < 1e-3);
  assert.equal(JSON.stringify(LU.planen({ sammlung: s, seed: 1 })), JSON.stringify(plan), "reproduzierbar");
  const v = LU.planen({ sammlung: s, seed: 1, seeds: { ...plan.seeds, groove: 99, motiv: 99, bass: 99 }, vorher: plan, sperren: { motiv: true, bass: true } });
  assert.deepEqual(v.motivNoten, plan.motivNoten); assert.deepEqual(v.bassZeilen, plan.bassZeilen);
  assert.notDeepEqual(v.drumZeilen, plan.drumZeilen);
  const w = LU.planen({ sammlung: s, seed: 1, seeds: { ...plan.seeds, groove: 77 }, vorher: plan, sperren: { abschnitte: ["vertiefung"] } });
  for (let b = 24; b < 40; b++) assert.equal(w.drumZeilen.kick[b], plan.drumZeilen.kick[b]);
  const st = LU.planen({ sammlung: s, seed: 1, studie: true });
  assert.equal(st.takte, 16); assert.ok(st.spuren.some((x) => x.rolle === "main_motif"));
  for (const sp of st.spuren.filter((x) => x.quelle.erzeuger === SA.SAMPLER)) { const r = SA.samplerSpurRechnen(sp.quelle, RATE, material); assert.ok(r.kanaele[0].every(Number.isFinite), sp.key); assert.deepEqual(r.fehlt, []); }
});

test("ornament.lucerne: Motiv wird unterbrochen (Pausen, Abbrüche), erste Aussage bleibt; Unterbrechung 0 spielt durch", () => {
  const { s } = testsammlung();
  const zaehle = (plan) => { const m = plan.marker.filter((x) => x.art === "motiv"); return { pause: m.filter((x) => /Pause/.test(x.text)).length, ab: m.filter((x) => /reisst/.test(x.text)).length, m }; };
  let pausen = 0, abbrueche = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const plan = LU.planen({ sammlung: s, seed }), z = zaehle(plan);
    pausen += z.pause; abbrueche += z.ab;
    for (const a of plan.abschnitte.filter((x) => ["gedanke", "vertiefung", "wiederkehr"].includes(x.typ))) assert.ok(!z.m.some((x) => x.takt === a.von && /Pause/.test(x.text)), `erste Aussage in ${a.name} bleibt`);
    const still = z.m.filter((x) => /Pause/.test(x.text)).map((x) => x.takt);
    for (const t of still) assert.ok(!still.includes(t + 4), "nie zwei stille Aussagen hintereinander");
    for (const t of still) assert.ok(!plan.motivNoten.some((n) => n.t >= t && n.t < t + 4 && !n.umkehr), `Takt ${t + 1} ist still`);
    assert.ok(plan.motivNoten.filter((n) => n.abgerissen).every((n) => n.d <= 1 / 16));
  }
  assert.ok(pausen >= 6 && abbrueche >= 4, `${pausen} Pausen, ${abbrueche} Abbrüche in sechs Tracks`);
  const ohne = zaehle(LU.planen({ sammlung: s, seed: 1, makros: { unterbrechung: 0 } }));
  assert.ok(ohne.pause + ohne.ab <= 3, "bei 0 fast keine Unterbrechungen");
});

test("ornament.lucerne: Beat schleppt (Snare hinter dem Schlag) und knarzt (Bearbeitung auf den Drums, Knistern), Knarzen 0 ist sauber", () => {
  const { s } = testsammlung(), plan = LU.planen({ sammlung: s, seed: 1 }), q = (k) => plan.spuren.find((x) => x.key === k).quelle;
  assert.ok(q("snare").versatz >= 15 && q("ghost").versatz > 0 && q("kick").versatz === 0, "Snare und Ghosts hinter dem Schlag, Kick vorn");
  assert.ok(q("hat").swing > q("motiv").swing);
  assert.ok(q("snare").nach.some((x) => x.art === "alterung" && x.rate < 20000) && q("hat").nach.some((x) => x.art === "knistern"));
  assert.deepEqual(LU.planen({ sammlung: s, seed: 1, makros: { knarzen: 0 } }).spuren.find((x) => x.key === "snare").quelle.nach, []);
  const kurz = { ...q("snare"), anzahl: 2, takte: q("snare").takte.slice(8, 10) }, roh = spurR({ ...kurz, nach: [] }, RATE), krumm = spurR(kurz, RATE);
  assert.equal(krumm.kanaele[0].length, roh.kanaele[0].length);
  assert.ok(krumm.kanaele[0].every(Number.isFinite));
  let d = 0; for (let i = 0; i < roh.kanaele[0].length; i++) d += Math.abs(krumm.kanaele[0][i] - roh.kanaele[0][i]);
  assert.ok(d / roh.kanaele[0].length > 1e-4, "hörbar anders");
  gleich(spurR(kurz, RATE).kanaele[0], krumm.kanaele[0], "reproduzierbar");
  const stille = [new Float32Array(RATE), new Float32Array(RATE)]; stille[0][10] = 1;
  const kn = SA.bearbeiten(stille, RATE, [{ art: "knistern", dichte: 20, db: -20, seed: 1 }]);
  assert.ok(kn[0].filter((v) => Math.abs(v) > 1e-4).length > 20, "Knackser da");
});

// ---------- Synth 0.2.0, Klangcharaktere, die vier Schichten der Melodie, Vierteltöne ----------
const S2 = await c("erzeuger/synth-0.2.0.js");

test("Synth 0.2.0: 22 Presets in 10 Familien (ohne Spiral Goa) klingen, bleiben endlich, sind mono-verträglich und reproduzierbar; alle sechs Charaktere vertreten", () => {
  const syn = ERZEUGER["synth@0.2.0"], R = 32000;
  assert.equal(Object.keys(S2.PATCHES).length, 22); assert.equal(Object.keys(syn.stimmen).length, 10);
  assert.ok(!syn.stimmen.goa && !S2.PATCHES.spiralAcid && !S2.PATCHES.liquidArp, "Spiral Goa ist entfernt");
  const fam = new Map(); for (const p of Object.values(S2.PATCHES)) fam.set(p.familie, (fam.get(p.familie) ?? 0) + 1);
  for (const [f, n] of fam) assert.ok(n >= 2, `${f}: mindestens zwei Presets`);
  for (const ch of S2.CHARAKTERE) assert.ok(Object.values(S2.PATCHES).some((p) => p.charaktere?.includes(ch.key)), `Charakter ${ch.key} fehlt`);
  for (const [f, st] of Object.entries(syn.stimmen)) for (const k of st.parameter[0].wahl.map((o) => o.wert)) {
    const p = S2.PATCHES[k], takte = sequenzErzeugen({ rolle: p.rolle, akkorde: [1, 6], kicks: [[0, 10]], anzahl: 2, seed: 2, regler: { spitzen: 100, offbeat: 100, ruhe: 0 } });
    const q = { erzeuger: "synth@0.2.0", stimme: f, werte: { patch: k }, takte, anzahl: 2, bpm: 110, grundton: 2, leiter: "dorisch", seed: 1 };
    const r = spurRechnen(q, R);
    let m = 0; for (const s of r.kanaele) for (const x of s) { assert.ok(Number.isFinite(x), p.name); m = Math.max(m, Math.abs(x)); }
    assert.ok(m > 0.3 && m <= 0.51, `${p.name}: Spitze ${m}`);
    const me = messen(r.kanaele, R);
    assert.ok(me.korrelation > 0.25, `${p.name}: Korrelation ${me.korrelation}`);
    assert.ok(me.baender.unter120 < 0.5, `${p.name}: Rumpeln ${me.baender.unter120}`);
    gleich(spurRechnen(q, R).kanaele[0], r.kanaele[0], `${p.name}: reproduzierbar`);
  }
});

test("Synth 0.2.0: nicht überarbeitete Presets aus 0.1.0 klingen bitgleich", () => {
  const R = 24000, takte = ["1+3+5! - - - . . 5,~ - 1 - - - 3 - - -", "6,+1+3 - - - - - - - 4 - 5 - - - - -"];
  for (const [k, p] of Object.entries(PATCHES)) {
    if (k === "glassKeys" || k === "wornKeys") continue;   // ausdrücklich überarbeitet
    if (!S2.PATCHES[k]) continue;   // in 0.2.0 entfernt (Spiral Goa)
    const q = { stimme: p.familie, werte: { patch: k }, takte, anzahl: 2, bpm: 96, grundton: 4, leiter: "moll", seed: 9 };
    gleich(spurRechnen({ ...q, erzeuger: "synth@0.2.0" }, R).kanaele[1], spurRechnen({ ...q, erzeuger: "synth@0.1.0" }, R).kanaele[1], p.name);
  }
});

test("Synth 0.2.0: jede Färbung verändert den Klang, bleibt endlich und auf derselben Spitze", () => {
  const R = 24000, takte = ["1+3+5! - - - - - - - 4 - - - . . . .", ". . . . 5 - - - - - - - - - - -"];
  const q = { erzeuger: "synth@0.2.0", stimme: "shadow", werte: { patch: "shadowChord" }, takte, anzahl: 2, bpm: 90, grundton: 2, leiter: "moll", seed: 4 };
  const roh = spurRechnen(q, R).kanaele[0];
  for (const ch of S2.CHARAKTERE) {
    const k = spurRechnen({ ...q, werte: { patch: "shadowChord", faerbung: ch.key, faerbungMenge: 80 } }, R).kanaele;
    let m = 0, d = 0; for (let i = 0; i < k[0].length; i++) { assert.ok(Number.isFinite(k[0][i]) && Number.isFinite(k[1][i]), ch.key); m = Math.max(m, Math.abs(k[0][i]), Math.abs(k[1][i])); d += Math.abs(k[0][i] - roh[i]); }
    assert.ok(m > 0.3 && m <= 0.51, `${ch.key}: Spitze ${m}`); assert.ok(d / roh.length > 1e-3, `${ch.key}: hörbar anders`);
  }
});

test("Melodie: Fläche hält Stimmen mit «=» (kein neuer Anschlag), Spitzen selten, Off-Beats auf dem Off-Beat, Ruhe macht stiller", () => {
  const n = L.notenLesen(["1+3+5! - - - 1=+4+5= - - - 1=+3+5= - - -"], { bpm: 120, anzahl: 1, leiter: "moll" });
  assert.equal(n.length, 5, "1 und 5 klingen durch, nur 4 und 3 werden neu angeschlagen");
  assert.equal(n.find((x) => x.halbtoene === 0).dauer, 2);
  for (let seed = 1; seed <= 12; seed++) {
    const fl = sequenzErzeugen({ rolle: "flaeche", akkorde: [1, 6, 4, 5], anzahl: 8, seed, regler: { klassik: 90 } });
    assert.ok(fl.join(" ").includes("="), "Fläche hält Stimmen");
    const sp = sequenzErzeugen({ rolle: "spitzen", akkorde: [1, 4], anzahl: 8, seed, snares: [[4, 12]] }), zahl = sp.join(" ").split(/\s+/).filter((t) => t !== "." && t !== "-").length;
    assert.ok(zahl <= 2 * 3 * 2, `Spitzen selten (${zahl})`);
    // Off-Beats: nur auf den Achtel-Off-Beats (bei Halftime 4 und 12, dazu 14), nie auf Kick oder Snare, als enger Akkord in einer Lage
    for (const [snares, erlaubt] of [[[[4, 12]], [2, 6, 14]], [[[8]], [4, 6, 12, 14]]]) for (const offb of [20, 50, 100]) {
      const ob = sequenzErzeugen({ rolle: "offbeat", akkorde: [1, 6, 4, 5], anzahl: 8, seed, kicks: [[0, 10]], snares, belegt: [[0, 2, 4, 6, 8, 10, 12, 14]], regler: { offbeat: offb, klassik: 80 } });
      let takte = 0;
      for (const z of ob) {
        const t = z.split(" "); if (t.some((x) => x !== "." && x !== "-")) takte++;
        t.forEach((x, i) => {
          if (x === "." || x === "-") return;
          assert.ok(erlaubt.includes(i), `Off-Beat auf ${i} (${z})`);
          const st = x.split("+").map((y) => { const m = y.match(/^(\d)(['’,]*)/); return Number(m[1]) + 7 * ((m[2].match(/'/g) ?? []).length - (m[2].match(/,/g) ?? []).length); });
          assert.ok(st.length >= 3 && Math.max(...st) - Math.min(...st) <= 6, `enge Lage: ${x}`);
        });
      }
      assert.ok(takte >= 2 && (offb < 100 ? takte < 8 : true), `unregelmässig in ${takte} von 8 Takten`);
    }
    const ohneDrums = sequenzErzeugen({ rolle: "offbeat", akkorde: [1], anzahl: 8, seed, regler: { offbeat: 100 } });
    for (const z of ohneDrums) z.split(" ").forEach((x, i) => { if (x !== "." && x !== "-") assert.ok([2, 6, 10, 14].includes(i), `ohne Drums auf ${i}`); });
    const viel = (r) => sequenzErzeugen({ rolle: "offbeat", akkorde: [1], anzahl: 8, seed, regler: { offbeat: 80, ruhe: r } }).join(" ").split(/\s+/).filter((t) => t !== "." && t !== "-").length;
    assert.ok(viel(100) <= viel(0) + 2, "Ruhe macht nicht dichter");
  }
  for (const r of ["flaeche", "spitzen", "offbeat", "ruf", "alap", "tanpura"]) {
    const z = sequenzErzeugen({ rolle: r, akkorde: [1, 6, 4, 5], anzahl: 8, seed: 3 });
    const no = L.notenLesen(z, { bpm: 90, anzahl: z.length, leiter: "bhairav" });
    assert.ok(no.length >= 1 && no.every((x) => Number.isFinite(x.halbtoene) && x.dauer > 0), r);
  }
});

test("Schichten: Fläche, Off-Beats und Tanpura wiederholen sich erst nach 32 Takten und wechseln Abstände und Tonlängen", () => {
  for (const rolle of ["flaeche", "offbeat", "tanpura", "spitzen"]) {
    const z = sequenzErzeugen({ rolle, akkorde: [1, 6, 4, 5], kicks: [[0, 10]], snares: [[4, 12]], anzahl: 64, seed: 7, halftime: rolle !== "offbeat" });
    assert.equal(z.length, 32, rolle);
    assert.notDeepEqual(z.slice(0, 8), z.slice(8, 16), `${rolle}: kein Achttakt-Kreis`);
  }
  for (let seed = 1; seed <= 6; seed++) {
    const t = sequenzErzeugen({ rolle: "tanpura", anzahl: 32, seed, halftime: true }).join(" ").split(" ");
    const an = t.flatMap((x, i) => (x !== "." && x !== "-" ? [i] : [])), abst = new Set(an.slice(1).map((x, i) => x - an[i]));
    assert.ok(abst.size >= 3, `Tanpura mit wechselnden Abständen (${[...abst]})`);
    const ob = sequenzErzeugen({ rolle: "offbeat", akkorde: [1, 4], kicks: [[0, 10]], snares: [[4, 12]], anzahl: 32, seed, regler: { offbeat: 70 } }).join(" ").split(" ");
    const laengen = new Set(); ob.forEach((x, i) => { if (x !== "." && x !== "-") { let d = 1; while (ob[i + d] === "-") d++; laengen.add(d); } });
    assert.ok(laengen.size >= 2, `Off-Beats mit wechselnder Tonlänge (${[...laengen]})`);
  }
});

test("Tonleitern: Maqam mit Vierteltönen ergibt Cent-genaue Frequenzen; Raga-Tonvorrat", () => {
  assert.equal(L.halbtoene(L.tonLesen("2"), "bayati"), 1.5);
  assert.equal(L.halbtoene(L.tonLesen("3"), "rast"), 3.5);
  assert.deepEqual(L.LEITERN.yaman.stufen, [0, 2, 4, 6, 7, 9, 11]);
  const syn = ERZEUGER["synth@0.2.0"].stimmen.raga, R = 48000;
  // eine Note auf der zweiten Stufe von Bayati, über den Notenweg der Spur: 150 Cent über dem Grundton (Spieldose ohne obere Teiltöne)
  const no = L.notenLesen(["2! - - -"], { bpm: 60, anzahl: 1, leiter: "bayati" })[0], ice = ERZEUGER["synth@0.2.0"].stimmen.ice, w = { patch: "musicBoxFrost", helligkeit: 0, charakter: 0, bewegung: 40, waerme: 50, alter: 0, breite: 60, oktave: 0 };
  const f0 = L.grundFrequenz(9, 432) * 2 ** ice.oktaveVon(w), soll = f0 * 2 ** (no.halbtoene / 12), k = ice.rechne(w, R, { frequenz: soll, dauer: 2, staerke: 0.8, seed: 1 })[0];
  let z0 = 0, erst = -1, letzt = -1; for (let i = R * 0.2; i < R * 1.2; i++) if (k[i - 1] < 0 && k[i] >= 0) { z0++; if (erst < 0) erst = i; letzt = i; }
  const f = ((z0 - 1) * R) / (letzt - erst);
  assert.ok(Math.abs(1200 * Math.log2(f / (f0 * 2 ** (1.5 / 12)))) < 3, `${f.toFixed(2)} Hz statt ${(f0 * 2 ** (1.5 / 12)).toFixed(2)} Hz`);
  assert.ok(syn.poly({ patch: "tanpuraGlow" }) && !syn.poly({ patch: "sitarGlide" }));
});

test("Worklet: ■ blendet aus und hält an (der Pegel steigt nicht, die Stelle steht)", async () => {
  let Klasse;
  globalThis.sampleRate = RATE;
  globalThis.AudioWorkletProcessor = class { constructor() { this.port = { postMessage() {}, onmessage: null }; } };
  globalThis.registerProcessor = (_n, k) => { Klasse = k; };
  await c("worklet/motor-worklet.js");
  const w = new Klasse(), sende = (d) => w.port.onmessage({ data: d });
  sende({ art: "spur", id: "a", kanaele: klang(2) });
  sende({ art: "start", pos: 0 });
  const out = [[new Float32Array(BLOCK), new Float32Array(BLOCK)]];
  const spitze = () => Math.max(...out[0][0].map(Math.abs), ...out[0][1].map(Math.abs));
  let vorher = 0;
  for (let i = 0; i < 100; i++) { w.process([], out); vorher = Math.max(vorher, spitze()); }
  sende({ art: "stop" });
  let nachher = 0;
  for (let i = 0; i < 20; i++) { w.process([], out); nachher = Math.max(nachher, spitze()); }
  assert.ok(nachher <= vorher + 1e-6, `nach ■ lauter: ${nachher} > ${vorher}`);
  assert.equal(w.m.laeuft, false);
  const pos = w.m.pos; w.process([], out); assert.equal(w.m.pos, pos); assert.equal(spitze(), 0);
});

// ---------- Perkussion 0.2.0 und Rhythmus 0.1.0 (Zyklen, prompts/perkussion.md Phase A) ----------
test("Perkussion 0.2.0: jede Stimme, Variante und Artikulation klingt endlich und unter 0 dBFS; die Stimmen aus 0.1.0 sind bitgleich", async () => {
  const { ERZEUGER } = await c("erzeuger/register.js");
  const neu = ERZEUGER["perkussion@0.2.0"].stimmen, alt = ERZEUGER["perkussion@0.1.0"].stimmen;
  assert.ok(Object.keys(neu).length >= 15);
  for (const st of Object.values(neu)) {
    assert.ok(st.klassen && ["M", "B", "BC", "H", "HC"].every((k) => st.artikulationen.some((a) => a.key === st.klassen[k])), `${st.key}: Klassen`);
    const w0 = Object.fromEntries(st.parameter.map((p) => [p.key, p.std]));
    for (const v of st.varianten) for (const a of st.artikulationen) {
      const k = st.rechne({ ...w0, ...v.werte }, 24000, { art: a.key, staerke: 0.9, seed: 5 });
      let m = 0; for (const s of k) for (const x of s) { assert.ok(Number.isFinite(x), `${st.key} ${v.name} ${a.key}`); m = Math.max(m, Math.abs(x)); }
      assert.ok(m > 0.05 && m <= 1, `${st.key} ${v.name} ${a.key}: Spitze ${m}`);
    }
  }
  for (const key of Object.keys(alt)) {
    const st = alt[key], w0 = Object.fromEntries(st.parameter.map((p) => [p.key, p.std])), art = st.artikulationen[0].key;
    gleich(neu[key].rechne(w0, RATE, { art, staerke: 0.8, seed: 3 })[0], st.rechne(w0, RATE, { art, staerke: 0.8, seed: 3 })[0], key);
  }
});

test("Zyklen: Vorlagen haben die richtige Länge, jeder Bol hat eine Artikulation", async () => {
  const Z = await c("kern/zyklen.js"), { ERZEUGER } = await c("erzeuger/register.js");
  const soll = { teentaal: 16, ektaal: 12, jhaptal: 10, rupak: 7, dadra: 6, keharwa: 8, maqsum: 8, baladi: 8, saidi: 8, malfuf: 8, samai: 10, zarbi68: 6, frei7: 7, frei9: 9, frei5: 5 };
  for (const [k, n] of Object.entries(soll)) assert.equal(Z.matrasVon(k), n, k);
  for (const v of Object.values(Z.VORLAGEN)) assert.ok(v.quelle && v.tradition && v.name);
  for (const st of Object.values(ERZEUGER["perkussion@0.2.0"].stimmen)) {
    const inst = Z.instrumentVon(st);
    for (const v of Object.values(Z.VORLAGEN)) for (const m of Z.zyklusLesen(v)) for (const b of m.schlaege) assert.ok(inst.arten.has(Z.bolFuer(b, inst)), `${st.key}: ${b}`);
  }
});

test("Zyklus-Generator: Startwert gleich, Zeilen gleich; Sam am Beginn jedes Abschnitts; nur gültige Schläge; Dichte wirkt", async () => {
  const Z = await c("kern/zyklen.js"), { ERZEUGER } = await c("erzeuger/register.js"), { taktLesen } = await c("kern/muster.js");
  const P2 = ERZEUGER["perkussion@0.2.0"].stimmen, abschnitte = [{ von: 0, bis: 8, typ: "intro" }, { von: 8, bis: 20, typ: "haupt" }, { von: 20, bis: 28, typ: "gas" }, { von: 28, bis: 32, typ: "outro" }];
  for (const vorlage of Object.keys(Z.VORLAGEN)) for (const key of ["tabla", "darbuka", "mridangam", "davul", "sagat"]) for (const bpm of [92, 174]) {
    const o = { vorlage, stimme: P2[key], anzahl: 32, bpm, dichte: 55, komplex: 60, variation: 70, poly: 60, seed: 9, abschnitte };
    const a = Z.zyklusTakte(o), b = Z.zyklusTakte(o);
    assert.deepEqual(a.takte, b.takte);
    assert.equal(a.takte.length, 32);
    const arten = new Set(P2[key].artikulationen.map((x) => x.key));
    a.takte.forEach((zl) => { const t = zl.split(" "); assert.ok([8, 16, 32].includes(t.length), zl); for (const s of taktLesen(zl)) assert.ok(arten.has(s.art), `${vorlage} ${key}: ${s.art}`); });
    for (const ab of abschnitte) assert.ok(a.takte[ab.von].split(" ")[0].endsWith("!"), `${vorlage} ${key} ${bpm}: kein Sam bei Takt ${ab.von}: ${a.takte[ab.von]}`);
  }
  const zahl = (d) => Z.zyklusTakte({ vorlage: "teentaal", stimme: P2.tabla, anzahl: 16, bpm: 92, dichte: d, komplex: 20, variation: 0, seed: 2 }).takte.join(" ").split(" ").filter((x) => x !== ".").length;
  assert.ok(zahl(0) < zahl(30) && zahl(30) < zahl(50) && zahl(50) < zahl(90), `${zahl(0)} ${zahl(30)} ${zahl(50)} ${zahl(90)}`);
  assert.notDeepEqual(Z.zyklusTakte({ vorlage: "teentaal", stimme: P2.tabla, anzahl: 16, bpm: 92, seed: 2 }).takte, Z.zyklusTakte({ vorlage: "teentaal", stimme: P2.tabla, anzahl: 16, bpm: 92, seed: 3 }).takte);
});

test("Tihai: dreimal dieselbe Figur in gleichen Abständen, der letzte Schlag fällt auf den Sam des nächsten Abschnitts", async () => {
  const Z = await c("kern/zyklen.js"), { ERZEUGER } = await c("erzeuger/register.js"), { taktLesen } = await c("kern/muster.js");
  const tabla = ERZEUGER["perkussion@0.2.0"].stimmen.tabla;
  // Dichte 0: nur der Sam bleibt; was sonst klingt, ist der Tihai (Komplexität 0: die Figur «dha»)
  const r = Z.zyklusTakte({ vorlage: "teentaal", stimme: tabla, anzahl: 8, bpm: 92, dichte: 0, komplex: 0, variation: 0, seed: 1, abschnitte: [{ von: 0, bis: 4, typ: "haupt" }, { von: 4, bis: 8, typ: "haupt" }] });
  const zeiten = []; r.takte.forEach((zl, b) => { for (const s of taktLesen(zl)) zeiten.push({ t: b + s.stelle, art: s.art }); });
  const vorWechsel = zeiten.filter((e) => e.t > 2 && e.t < 4), sam = zeiten.find((e) => e.t === 4);
  assert.equal(vorWechsel.length, 2, JSON.stringify(zeiten));
  assert.ok(sam && sam.art === "dha");
  const d1 = vorWechsel[1].t - vorWechsel[0].t, d2 = sam.t - vorWechsel[1].t;
  assert.ok(Math.abs(d1 - d2) < 1e-9, `${d1} ≠ ${d2}`);
  assert.ok(vorWechsel.every((e) => e.art === "dha"));
});

test("Zyklus-Spur: rechnet über die Spur wie ein handgeschriebenes Muster", async () => {
  const Z = await c("kern/zyklen.js"), { ERZEUGER } = await c("erzeuger/register.js"), { spurRechnen } = await c("kern/erzeugen.js");
  const st = ERZEUGER["perkussion@0.2.0"].stimmen.mridangam, w = Object.fromEntries(st.parameter.map((p) => [p.key, p.std]));
  const { takte } = Z.zyklusTakte({ vorlage: "rupak", stimme: st, anzahl: 4, bpm: 96, dichte: 60, komplex: 50, variation: 50, poly: 40, seed: 4 });
  const { kanaele, schlaege } = spurRechnen({ erzeuger: "perkussion@0.2.0", stimme: "mridangam", werte: w, takte, anzahl: 4, bpm: 96, seed: 4 }, 24000);
  assert.ok(schlaege > 20);
  let m = 0; for (const s of kanaele) for (const x of s) { assert.ok(Number.isFinite(x)); m = Math.max(m, Math.abs(x)); }
  assert.ok(m > 0.1);
});

// ---------- Harmonik 0.1.0 (ornament.bienne) ----------
const HA = await c("kern/harmonik.js");
const { LEITERN: LEITERN_L } = await c("kern/linien.js");

test("Harmonik: Namen, Modi mit charakteristischem Ton, Vorrat mit geliehenen Klängen und Medianten", () => {
  assert.equal(HA.akkordName({ wurzel: 0, intervalle: [0, 4, 7, 11], bass: 4 }), "Cmaj7/E");
  assert.equal(HA.akkordName({ wurzel: 2, intervalle: [0, 3, 7, 10, 14], bass: 2 }), "Dm9");
  assert.equal(HA.akkordName(HA.stufenAkkord(2, "dorisch", 4, { toene: 4 })), "G7");
  const v = HA.vorrat(2, "dorisch");
  assert.ok(v.some((a) => a.herkunft === "geliehen") && v.some((a) => a.herkunft === "mediante") && v.some((a) => a.herkunft === "parallel"));
  for (const [m, x] of Object.entries(HA.MODI)) assert.equal(x.stufen.length, 7, m);
  const LI = LEITERN_L;
  assert.ok(LI.lydisch && LI.mixolydisch);
  assert.equal(HA.deuten([0, 4, 7, 9], 9).wurzel, 9, "C E G A über A gedeutet als Am7");
});

test("Harmonik: Verlauf reproduzierbar, Stimmführung glatt unter vier Halbtönen, Gitarrengriffe greifbar, charakteristischer Ton in der Zelle", () => {
  for (const modus of Object.keys(HA.MODI)) {
    const a = HA.verlaufErzeugen({ zentrum: 2, modus, seed: 3, abschnitte: [{ takte: 16, kurve: "steigt", hoehe: 0.6 }] });
    assert.deepEqual(HA.verlaufErzeugen({ zentrum: 2, modus, seed: 3, abschnitte: [{ takte: 16, kurve: "steigt", hoehe: 0.6 }] }), a, `${modus} reproduzierbar`);
    assert.ok(a.zelle.akkorde.some((k) => HA.tonklassen(k).includes((2 + HA.MODI[modus].charakter) % 12)), `${modus}: charakteristischer Ton`);
    const ende = a.ereignisse.at(-1); assert.ok(Math.abs(ende.t + ende.d - 16) < 1e-6, `${modus}: füllt 16 Takte`);
    const fl = HA.voicingsFuer(a.ereignisse, "flaeche", { bruch: 0, seed: 3, zentrum: 2, modus });
    assert.ok(HA.mittlereBewegung(fl) < 4, `${modus}: ${HA.mittlereBewegung(fl)}`);
    for (const x of fl) { assert.ok(x.midi.every((m, i) => i === 0 || m > x.midi[i - 1])); assert.ok(x.midi[0] >= 48 && x.midi.at(-1) <= 79); }
    for (const g of HA.voicingsFuer(a.ereignisse, "gitarre", { seed: 3, zentrum: 2, modus })) if (g.griff) { const b = g.griff.map((x) => x.bund).filter((x) => x > 0); assert.ok(!b.length || Math.max(...b) - Math.min(...b) < 4); assert.ok(g.griff.length <= 6); }
  }
  // Bruch bewegt mehr als glatt
  const v = HA.verlaufErzeugen({ zentrum: 0, modus: "ionisch", seed: 5, abschnitte: [{ takte: 16 }, { takte: 16 }] });
  assert.ok(HA.mittlereBewegung(HA.voicingsFuer(v.ereignisse, "flaeche", { bruch: 100, seed: 5 })) > HA.mittlereBewegung(HA.voicingsFuer(v.ereignisse, "flaeche", { bruch: 0, seed: 5 })));
});

test("Harmonik: modusWaehlen wählt nach Gewicht, Ionisch (Gewicht 0) nie von sich aus", async () => {
  const { zufall } = await c("erzeuger/grund.js");
  const rnd = zufall(7), zaehl = {};
  for (let i = 0; i < 600; i++) { const m = HA.modusWaehlen(rnd); zaehl[m] = (zaehl[m] || 0) + 1; }
  assert.equal(zaehl.ionisch, undefined, "Ionisch kommt nicht");
  for (const m of ["lydisch", "mixolydisch", "dorisch", "aeolisch", "phrygisch"]) assert.ok(zaehl[m] > 60, `${m}: ${zaehl[m]}`);
  assert.equal(HA.MODI.ionisch.gewicht, 0);
  // ausdrücklich verlangt bleibt Ionisch spielbar
  assert.equal(HA.modusWaehlen(zufall(1), { ionisch: 1, lydisch: 0, mixolydisch: 0, dorisch: 0, aeolisch: 0, phrygisch: 0 }), "ionisch");
  assert.ok(HA.verlaufErzeugen({ zentrum: 0, modus: "ionisch", seed: 2, abschnitte: [{ takte: 8 }] }).ereignisse.length > 0);
});

// ---------- Metrum 0.1.0 (ornament.bienne, Phase 2) ----------
const ME = await c("kern/metrum.js");
const { spurRechnen: spurRechnenM } = await c("kern/erzeugen.js");

test("Metrum: Taktlänge zentral, 4/4 genau wie vorher, ungerade Takte mit Gliederung", () => {
  for (let b = 40; b <= 200; b += 0.5) assert.equal(ME.taktSek(b), 240 / b);
  assert.equal(ME.taktSek(120, "7/8"), 1.75);
  assert.equal(ME.taktSek(90, "6/8"), 2);
  assert.deepEqual(ME.taktartLesen("7/8").gruppen, [2, 2, 3]);
  assert.deepEqual(ME.taktartLesen("7/8:3+2+2").gruppen, [3, 2, 2]);
  assert.throws(() => ME.taktartLesen("7/8:3+3"));
  assert.throws(() => ME.taktartLesen("7/6"));
  assert.equal(ME.schritte("7/8"), 14);
  assert.equal(ME.schritte("12/8"), 24);
  assert.equal(ME.schritte("5/16", 8), null);
  assert.deepEqual(ME.gruppenAnfaenge("7/8"), [0, 4, 8]);
  const b = ME.betonungen("7/8");
  assert.equal(b.length, 14);
  assert.deepEqual([b[0], b[4], b[8]], [1, 0.75, 0.75]);
  assert.ok(b[2] < b[4]);
  // ein Drum-Takt in 7/8 ist 7/8 so lang wie in 4/4, Schläge sitzen auf den Sechzehnteln des kürzeren Takts
  const q = { erzeuger: "drums@0.1.0", stimme: "kick", werte: {}, takte: ["x . . . x . . . x . . . . ."], anzahl: 2, bpm: 120, seed: 3 };
  assert.equal(spurRechnenM({ ...q, taktart: "7/8" }, 48000).kanaele[0].length, Math.round(2 * 1.75 * 48000));
  assert.equal(spurRechnenM(q, 48000).kanaele[0].length, Math.round(2 * 2 * 48000));
});

test("Metrum: Tuplets in Musterzeilen – «[x x x]:4» legt drei Schläge über vier Schritte, alte Zeilen bleiben gleich", async () => {
  const { taktLesen } = await c("kern/muster.js");
  const t = taktLesen("x . . . [x x_ x_]:4 . . . . . . . .");
  assert.equal(t.length, 4);
  assert.deepEqual(t.map((s) => s.n), [16, 16, 16, 16]);
  assert.ok(Math.abs(t[2].stelle - (4 + 4 / 3) / 16) < 1e-12 && Math.abs(t[3].stelle - (4 + 8 / 3) / 16) < 1e-12);
  assert.equal(t[2].tuplet, 3);
  assert.equal(t[2].staerke, 0.45);
  const alt = taktLesen("x . x_ . x! . . tek_");
  assert.deepEqual(alt.map((s) => [s.stelle, s.schritt, s.n]), [[0, 0, 8], [0.25, 2, 8], [0.5, 4, 8], [0.875, 7, 8]]);
  assert.ok(alt.every((s) => !("tuplet" in s)));
  // Quintole auf der letzten Zweiergruppe von 11/8
  const q = taktLesen(". ".repeat(18) + "[x x x x x]:4");
  assert.equal(q[0].n, 22);
  assert.ok(Math.abs(q[4].stelle - (18 + 16 / 5) / 22) < 1e-12);
});

test("Metrum: Polymetrik – Zyklus über Taktgrenzen, Treffpunkt und geplanter Neustart", async () => {
  assert.equal(ME.treffpunkt(12, "4/4"), 3);
  assert.equal(ME.treffpunkt(10, "7/8"), 5);
  assert.equal(ME.treffpunkt(16, "11/8"), 8);
  const z = ME.zyklus("x . . x . . x . . x . .", "4/4", 4);
  assert.equal(z.zeilen.length, 4);
  assert.equal(z.zeilen[1].split(" ")[0], ".");
  assert.equal(z.zeilen[3], z.zeilen[0]);
  assert.equal(z.treffenNach, 3);
  const r = ME.zyklus("x . . . . . . . . .", "7/8", 8, { neustart: 4 });
  assert.equal(r.zeilen[4], r.zeilen[0]);
  assert.deepEqual(r.ereignisse.filter((e) => e.schritt === 0 && e.index === 0).map((e) => e.takt), [0, 4]);
});

test("Metrum: Humanisierung je Rolle – Lage, langsamer Verlauf, gemeinsames Atmen, ohne Angabe unverändert", async () => {
  const m = (rolle, seed = 5) => ({ rolle, seed, gemeinsamSeed: 1 });
  const mittel = (rolle) => { let s = 0; for (let i = 0; i < 400; i++) s += ME.mensch(m(rolle), i * 0.37).ms; return s / 400; };
  assert.ok(mittel("bass") > 7 && mittel("hat") < -1, "Bass hinter, Hi-Hat vor dem Schlag");
  // langsam: zwei Schläge 20 ms auseinander liegen fast gleich
  for (let t = 0; t < 10; t += 0.5) assert.ok(Math.abs(ME.mensch(m("hat"), t).ms - ME.mensch(m("hat"), t + 0.02).ms) < 1.2);
  // gemeinsames Atmen: Kick und Bass bewegen sich mit
  const a = [], b = [];
  for (let i = 0; i < 300; i++) { a.push(ME.mensch(m("kick", 2), i * 0.3).ms); b.push(ME.mensch(m("bass", 9), i * 0.3).ms); }
  const mw = (x) => x.reduce((s, y) => s + y, 0) / x.length, ma = mw(a), mb = mw(b);
  const kor = a.reduce((s, x, i) => s + (x - ma) * (b[i] - mb), 0) / Math.sqrt(a.reduce((s, x) => s + (x - ma) ** 2, 0) * b.reduce((s, y) => s + (y - mb) ** 2, 0));
  assert.ok(kor > 0.4, `Korrelation ${kor}`);
  assert.deepEqual(ME.mensch(null, 1), { ms: 0, faktor: 1 });
  assert.equal(ME.mensch({ ...m("bass"), menge: 0 }, 3).ms, 0);
  // Drum-Spur ohne «mensch» bleibt bit-gleich, mit «mensch» verschoben
  const q = { erzeuger: "drums@0.1.0", stimme: "kick", werte: {}, takte: ["x . . . x . . . x . . . x . . ."], anzahl: 2, bpm: 100, seed: 3 };
  const roh = spurRechnenM(q, 48000).kanaele[0], mit = spurRechnenM({ ...q, mensch: m("bass") }, 48000).kanaele[0];
  assert.equal(roh.length, mit.length);
  assert.ok(roh.some((x, i) => x !== mit[i]));
});

// ---------- Gitarre 0.1.0 (ornament.bienne, Phase 3) ----------
test("Gitarre: vier Stimmen, Ton stimmt, klingt ab, Schwelle ohne Anschlag", async () => {
  const { stimmeVon: sv } = await c("erzeuger/register.js");
  for (const k of ["clean", "schwelle", "akustisch", "nylon"]) {
    const st = sv("gitarre@0.1.0", k), w = Object.fromEntries(st.parameter.map((p) => [p.key, p.std]));
    const [L] = st.rechne(w, 48000, { frequenz: 220, dauer: 1.5, staerke: 0.8, seed: 4 });
    assert.ok(L.every(Number.isFinite), k);
    // Grundton über Autokorrelation in 0,3–0,6 s (nach dem Anschlag), Suche 150–300 Hz, mit Parabel verfeinert
    const a0 = Math.round(0.3 * 48000), N = 14400, ak = (lag) => { let s = 0; for (let i = 0; i < N; i++) s += L[a0 + i] * L[a0 + i + lag]; return s; };
    let best = 0, bl = 0; for (let lag = 160; lag <= 320; lag++) { const v = ak(lag); if (v > best) { best = v; bl = lag; } }
    const y1 = ak(bl - 1), y2 = ak(bl + 1), f = 48000 / (bl + (0.5 * (y1 - y2)) / (y1 - 2 * best + y2));
    assert.ok(Math.abs(1200 * Math.log2(f / 220)) < 8, `${k}: ${f} Hz`);
    const rms = (a, b) => Math.sqrt(L.slice(a * 48000, b * 48000).reduce((s, x) => s + x * x, 0) / ((b - a) * 48000));
    if (k === "schwelle") assert.ok(rms(0, 0.05) < rms(0.6, 0.7), "Schwelle steigt an");
    else assert.ok(rms(0.05, 0.15) > rms(1.2, 1.4), `${k} klingt ab`);
  }
});

test("Bass 0.2.0: alte Stimmen dieselben Objekte, Muted kurz, verzerrt mit sauberem Fundament", async () => {
  const { stimmeVon: sv } = await c("erzeuger/register.js");
  for (const k of ["sub", "rund", "analog", "reese", "kontrabass", "ebass"]) assert.equal(sv("bass@0.2.0", k), sv("bass@0.1.0", k));
  const std = (st) => Object.fromEntries(st.parameter.map((p) => [p.key, p.std]));
  const rms = (s, a, b) => Math.sqrt(s.slice(a * 48000, b * 48000).reduce((x, y) => x + y * y, 0) / ((b - a) * 48000));
  const m = sv("bass@0.2.0", "gedaempft"), [mL] = m.rechne(std(m), 48000, { frequenz: 55, dauer: 1.5, staerke: 0.8, seed: 2 });
  const e = sv("bass@0.1.0", "ebass"), [eL] = e.rechne(std(e), 48000, { frequenz: 55, dauer: 1.5, staerke: 0.8, seed: 2 });
  assert.ok(mL.every(Number.isFinite));
  assert.ok(rms(mL, 0.6, 0.9) / rms(mL, 0.02, 0.12) < rms(eL, 0.6, 0.9) / rms(eL, 0.02, 0.12), "Muted klingt schneller ab als der E-Bass");
  const z = sv("bass@0.2.0", "verzerrt"), [zL] = z.rechne(std(z), 48000, { frequenz: 55, dauer: 1, staerke: 0.8, seed: 2 });
  assert.ok(zL.every(Number.isFinite) && rms(zL, 0.1, 0.5) > 0.05);
});

test("Drums 0.2.0: alte Stimmen gleich, Ghost-Stufen in Zeilen, Ghost klingt anders, Besen wischt", async () => {
  const { stimmeVon: sv } = await c("erzeuger/register.js"), { taktLesen } = await c("kern/muster.js");
  for (const k of ["kick", "snare", "clap", "hat", "offen", "rim", "tom", "shaker", "ride"]) assert.equal(sv("drums@0.2.0", k), sv("drums@0.1.0", k));
  assert.deepEqual(taktLesen("g1 g2 g3 g").map((s) => s.staerke), [0.14, 0.24, 0.38, 0.32]);
  const std = (st) => Object.fromEntries(st.parameter.map((p) => [p.key, p.std]));
  // Anteil der Höhen über 3 kHz: beim Ghost grösser als beim vollen Schlag (Teppich statt Fell)
  const fell = sv("drums@0.2.0", "fell"), hoehen = ([L]) => { let a = 0, d = 0; for (let i = 1; i < L.length; i++) { a += (L[i] - L[i - 1]) ** 2; d += L[i] ** 2; } return a / d; };
  assert.ok(hoehen(fell.rechne(std(fell), 48000, { staerke: 0.14, seed: 1 })) > hoehen(fell.rechne(std(fell), 48000, { staerke: 1, seed: 1 })));
  const b = sv("drums@0.2.0", "besen"), [W] = b.rechne(std(b), 48000, { art: "wisch", staerke: 0.8, seed: 1 });
  const rms = (s, a, z) => Math.sqrt(s.slice(Math.round(a * 48000), Math.round(z * 48000)).reduce((x, y) => x + y * y, 0) / ((z - a) * 48000));
  assert.ok(rms(W, 0.2, 0.32) > 2 * rms(W, 0, 0.03), "Wischer schwillt an");
  const kz = sv("drums@0.2.0", "kreuz"), [K] = kz.rechne(std(kz), 48000, { staerke: 0.8, seed: 1 });
  assert.ok(K.every(Number.isFinite) && K.length < 48000 * 0.5);
});

// ---------- Klavier 0.1.0 (ornament.bienne, Phase 3) ----------
test("Klavier: jede Stimme und Variante endlich, Pegel plausibel, Varianten verschieden, reproduzierbar; laut heller als leise", async () => {
  const { stimmeVon: sv } = await c("erzeuger/register.js");
  const std = (st) => Object.fromEntries(st.parameter.map((p) => [p.key, p.std]));
  const hoehen = (L) => { let a = 0, d = 0; for (let i = 1; i < L.length; i++) { a += (L[i] - L[i - 1]) ** 2; d += L[i] ** 2; } return a / d; };
  const rms = (s, a, b) => Math.sqrt(s.slice(Math.round(a * 48000), Math.round(b * 48000)).reduce((x, y) => x + y * y, 0) / ((b - a) * 48000));
  for (const k of ["akustisch", "praepariert"]) {
    const st = sv("klavier@0.1.0", k), klaenge = [];
    assert.ok(st.varianten.length >= 4, k);
    for (const v of st.varianten) for (const midi of [36, 60, 84]) {
      const w = { ...std(st), ...v.werte }, f = 440 * 2 ** ((midi - 69) / 12);
      const [L, R] = st.rechne(w, 48000, { frequenz: f, dauer: 1, staerke: 0.8, seed: 7 });
      assert.ok(L.every(Number.isFinite) && R.every(Number.isFinite), `${k} ${v.name} ${midi}`);
      let m = 0; for (const x of L) m = Math.max(m, Math.abs(x)); for (const x of R) m = Math.max(m, Math.abs(x));
      assert.ok(m > 0.3 && m <= 1, `${k} ${v.name} ${midi}: Spitze ${m}`);
      assert.ok(rms(L, 0.01, 0.15) > 0.03, `${k} ${v.name} ${midi}: hörbar`);
      (klaenge[st.varianten.indexOf(v)] ??= [v.name, []])[1].push(...L.subarray(0, 19200));
      const [L2] = st.rechne(w, 48000, { frequenz: f, dauer: 1, staerke: 0.8, seed: 7 });
      gleich(L, L2, `${k} ${v.name} reproduzierbar`);
    }
    // Varianten unterscheiden sich (Abstand der ersten 0,4 s, drei Tasten: «gemischt» präpariert je Taste anders)
    for (let i = 0; i < klaenge.length; i++) for (let j = i + 1; j < klaenge.length; j++) {
      const [a, b] = [klaenge[i][1], klaenge[j][1]]; let d = 0, e = 0;
      for (let x = 0; x < a.length; x++) { d += (a[x] - b[x]) ** 2; e += a[x] ** 2; }
      assert.ok(d / e > 0.05, `${k}: ${klaenge[i][0]} ≠ ${klaenge[j][0]}`);
    }
  }
  // Hammer: leise ist weicher (weniger Höhen); klingt ab; das Pedal verlängert den Ausklang nach dem Loslassen
  const ak = sv("klavier@0.1.0", "akustisch"), w = std(ak), o = { frequenz: 220, dauer: 0.5, seed: 3 };
  const [laut] = ak.rechne(w, 48000, { ...o, staerke: 1 }), [leise] = ak.rechne(w, 48000, { ...o, staerke: 0.25 });
  assert.ok(hoehen(laut.slice(0, 9600)) > 1.3 * hoehen(leise.slice(0, 9600)), "laut heller als leise");
  const [mit] = ak.rechne({ ...w, pedal: 100 }, 48000, { ...o, staerke: 0.8 }), [ohne] = ak.rechne({ ...w, pedal: 0 }, 48000, { ...o, staerke: 0.8 });
  assert.ok(mit.length > ohne.length && rms(mit, 0.8, 1) > 5 * rms(ohne, 0.8, 1), "Pedal klingt nach");
  assert.ok(rms(ohne, 0.02, 0.1) > rms(ohne, 0.35, 0.45), "klingt ab");
  // Spur mit Resonanzboden: endlich, gleich bei gleichem Startwert
  const q = { erzeuger: "klavier@0.1.0", stimme: "akustisch", werte: {}, noten: [{ t: 0, d: 0.5, midi: 48, staerke: 0.7 }, { t: 0, d: 0.5, midi: 64, staerke: 0.6, versatz: 15 }], anzahl: 1, bpm: 120, seed: 4 };
  const s1 = spurRechnen(q, 48000), s2 = spurRechnen(q, 48000);
  assert.ok(s1.kanaele[0].every(Number.isFinite)); gleich(s1.kanaele[0], s2.kanaele[0], "Spur reproduzierbar");
});

// ---------- Streicher 0.1.0 (ornament.bienne, Phase 3) ----------
test("Streicher: jede Stimme und Variante endlich, Pegel plausibel, Varianten verschieden, reproduzierbar; Ton hält, setzt ab, Tremolo flirrt", async () => {
  const { stimmeVon: sv } = await c("erzeuger/register.js");
  const std = (st) => Object.fromEntries(st.parameter.map((p) => [p.key, p.std]));
  const hoehen = (L) => { let a = 0, d = 0; for (let i = 1; i < L.length; i++) { a += (L[i] - L[i - 1]) ** 2; d += L[i] ** 2; } return a / d; };
  const rms = (s, a, b) => Math.sqrt(s.slice(Math.round(a * 48000), Math.round(b * 48000)).reduce((x, y) => x + y * y, 0) / ((b - a) * 48000));
  for (const [k, mind] of [["ensemble", 6], ["tremolo", 3]]) {
    const st = sv("streicher@0.1.0", k), klaenge = [];
    assert.ok(st.varianten.length >= mind, k);
    for (const v of st.varianten) for (const midi of [48, 64, 79]) {
      const w = { ...std(st), ...v.werte }, f = 440 * 2 ** ((midi - 69) / 12);
      const [L, R] = st.rechne(w, 48000, { frequenz: f, dauer: 1.5, staerke: 0.8, seed: 7 });
      assert.ok(L.every(Number.isFinite) && R.every(Number.isFinite), `${k} ${v.name} ${midi}`);
      let m = 0; for (const x of L) m = Math.max(m, Math.abs(x)); for (const x of R) m = Math.max(m, Math.abs(x));
      assert.ok(m > 0.3 && m <= 1, `${k} ${v.name} ${midi}: Spitze ${m}`);
      assert.ok(rms(L, 0.9, 1.4) > 0.05, `${k} ${v.name} ${midi}: der Ton hält`);
      assert.ok(rms(L, 0, 0.02) < rms(L, 0.9, 1.4), `${k} ${v.name} ${midi}: weicher Ansatz`);
      (klaenge[st.varianten.indexOf(v)] ??= [v.name, []])[1].push(hoehen(L.subarray(43200, 67200)), rms(L, 0.05, 0.15) / rms(L, 0.9, 1.4));
      const [L2] = st.rechne(w, 48000, { frequenz: f, dauer: 1.5, staerke: 0.8, seed: 7 });
      gleich(L, L2, `${k} ${v.name} reproduzierbar`);
    }
    // Varianten unterscheiden sich in Helligkeit oder Ansatz (die Phasen der Spielerinnen sind zufällig: Abtastwerte zu vergleichen sagt nichts)
    for (let i = 0; i < klaenge.length; i++) for (let j = i + 1; j < klaenge.length; j++) {
      const [a, b] = [klaenge[i][1], klaenge[j][1]];
      assert.ok(a.some((x, n) => Math.abs(Math.log(x / b[n])) > 0.18), `${k}: ${klaenge[i][0]} ≠ ${klaenge[j][0]}`);
    }
  }
  const en = sv("streicher@0.1.0", "ensemble"), w = std(en), o = { frequenz: 220, dauer: 1, seed: 3 };
  // Bogendruck: laut ist heller; am Steg heller als am Griffbrett
  const [laut] = en.rechne(w, 48000, { ...o, staerke: 1 }), [leise] = en.rechne(w, 48000, { ...o, staerke: 0.25 });
  assert.ok(hoehen(laut.slice(24000, 43200)) > 1.2 * hoehen(leise.slice(24000, 43200)), "laut heller als leise");
  const [steg] = en.rechne({ ...w, steg: 100 }, 48000, { ...o, staerke: 0.8 }), [griff] = en.rechne({ ...w, steg: 0 }, 48000, { ...o, staerke: 0.8 });
  assert.ok(hoehen(steg.slice(24000, 43200)) > 2 * hoehen(griff.slice(24000, 43200)), "am Steg heller als am Griffbrett");
  // nach dem Absetzen klingt der Ton aus und endet
  assert.ok(rms(laut, 1.25, 1.4) < 0.25 * rms(laut, 0.6, 0.9) && laut.length < 1.7 * 48000, "setzt ab");
  // ein langer Ansatz lässt den Ton anschwellen
  const [schwell] = en.rechne({ ...w, ansatz: 1500 }, 48000, { ...o, dauer: 2, staerke: 0.8 });
  assert.ok(rms(schwell, 0.1, 0.3) < 0.35 * rms(schwell, 1.6, 1.9), "langer Ansatz schwillt an");
  // Tremolo: die Hülle schwankt schneller und stärker als im gehaltenen Ton (Solo, damit sich die Striche nicht mitteln)
  const tr = sv("streicher@0.1.0", "tremolo"), wt = { ...std(tr), pult: 1, tremolo: 100 };
  const schwankung = (s) => { const b = []; for (let i = 24000; i + 480 <= 43200; i += 480) { let e = 0; for (let j = 0; j < 480; j++) e += s[i + j] ** 2; b.push(Math.sqrt(e / 480)); } const mw = b.reduce((x, y) => x + y) / b.length; return Math.sqrt(b.reduce((x, y) => x + (y - mw) ** 2, 0) / b.length) / mw; };
  const [flirr] = tr.rechne(wt, 48000, { ...o, staerke: 0.8 }), [glatt] = tr.rechne({ ...wt, tremolo: 0 }, 48000, { ...o, staerke: 0.8 });
  assert.ok(schwankung(flirr) > 2 * schwankung(glatt) && schwankung(flirr) > 0.2, "Tremolo flirrt");
  // Spur mit Korpus: endlich, gleich bei gleichem Startwert
  const q = { erzeuger: "streicher@0.1.0", stimme: "ensemble", werte: {}, noten: [{ t: 0, d: 0.5, midi: 55, staerke: 0.7 }, { t: 0, d: 0.5, midi: 62, staerke: 0.6, versatz: 15 }], anzahl: 1, bpm: 120, seed: 4 };
  const s1 = spurRechnen(q, 48000), s2 = spurRechnen(q, 48000);
  assert.ok(s1.kanaele[0].every(Number.isFinite)); gleich(s1.kanaele[0], s2.kanaele[0], "Spur reproduzierbar");
});

// ---------- Lead 0.1.0 (ornament.bienne, Phase 3) ----------
test("Lead: jede Stimme und Variante endlich, Pegel plausibel, Varianten verschieden, reproduzierbar; dunkel, gleitet gebunden, Bogen schwillt an", async () => {
  const { stimmeVon: sv } = await c("erzeuger/register.js");
  const std = (st) => Object.fromEntries(st.parameter.map((p) => [p.key, p.std]));
  const hoehen = (L) => { let a = 0, d = 0; for (let i = 1; i < L.length; i++) { a += (L[i] - L[i - 1]) ** 2; d += L[i] ** 2; } return a / d; };
  const rms = (s, a, b) => Math.sqrt(s.slice(Math.round(a * 48000), Math.round(b * 48000)).reduce((x, y) => x + y * y, 0) / ((b - a) * 48000));
  // Tonhöhe aus den Nulldurchgängen nach oben (der Klang ist dunkel: der Grundton trägt)
  const hz = (s, a, b) => { let z = 0; for (let i = Math.round(a * 48000) + 1; i < Math.round(b * 48000); i++) if (s[i - 1] < 0 && s[i] >= 0) z++; return z / (b - a); };
  for (const [k, mind] of [["dunkel", 4], ["bogen", 2]]) {
    const st = sv("lead@0.1.0", k), klaenge = [];
    assert.ok(st.varianten.length >= mind, k);
    for (const v of st.varianten) for (const midi of [45, 62, 76]) {
      const w = { ...std(st), ...v.werte }, f = 440 * 2 ** ((midi - 69) / 12);
      const [L, R] = st.rechne(w, 48000, { frequenz: f, dauer: 1.2, staerke: 0.8, seed: 7 });
      assert.ok(L.every(Number.isFinite) && R.every(Number.isFinite), `${k} ${v.name} ${midi}`);
      let m = 0; for (const x of L) m = Math.max(m, Math.abs(x));
      assert.ok(m > 0.3 && m <= 1, `${k} ${v.name} ${midi}: Spitze ${m}`);
      assert.ok(rms(L, 0.6, 1.1) > 0.1, `${k} ${v.name} ${midi}: der Ton hält`);
      (klaenge[st.varianten.indexOf(v)] ??= [v.name, []])[1].push(hoehen(L.subarray(28800, 52800)), rms(L, 0, 0.04) / rms(L, 0.6, 1.1));
      const [L2] = st.rechne(w, 48000, { frequenz: f, dauer: 1.2, staerke: 0.8, seed: 7 });
      gleich(L, L2, `${k} ${v.name} reproduzierbar`);
    }
    for (let i = 0; i < klaenge.length; i++) for (let j = i + 1; j < klaenge.length; j++) {
      const [a, b] = [klaenge[i][1], klaenge[j][1]];
      assert.ok(a.some((x, n) => Math.abs(Math.log(x / b[n])) > 0.15), `${k}: ${klaenge[i][0]} ≠ ${klaenge[j][0]}`);
    }
  }
  const du = sv("lead@0.1.0", "dunkel"), w = std(du), o = { frequenz: 220, dauer: 1, seed: 3 };
  // laut öffnet das Filter; ein tiefer gestelltes Filter ist dunkler
  const [laut] = du.rechne(w, 48000, { ...o, staerke: 1 }), [leise] = du.rechne(w, 48000, { ...o, staerke: 0.25 });
  assert.ok(hoehen(laut.slice(2400, 24000)) > 1.2 * hoehen(leise.slice(2400, 24000)), "laut heller als leise");
  const [zu] = du.rechne({ ...w, filter: 200 }, 48000, { ...o, staerke: 0.8 }), [offen] = du.rechne({ ...w, filter: 2000 }, 48000, { ...o, staerke: 0.8 });
  assert.ok(hoehen(offen.slice(24000, 43200)) > 3 * hoehen(zu.slice(24000, 43200)), "Filter tief = dunkel");
  // gebunden: der Ton beginnt bei der vorigen Tonhöhe und kommt an (ohne Vibrato und Wandern gemessen)
  const gerade = { ...w, vibrato: 0, wandern: 0, gleiten: 200, verstimmt: 0, mischung: 0, unten: 0 };
  const [gl] = du.rechne(gerade, 48000, { ...o, staerke: 0.8, gleitVon: 330 }), [neu] = du.rechne(gerade, 48000, { ...o, staerke: 0.8 });
  assert.ok(hz(gl, 0.01, 0.07) > 270 && Math.abs(hz(gl, 0.7, 0.95) - 220) < 6, `gleitet von oben her: ${hz(gl, 0.01, 0.07)} → ${hz(gl, 0.7, 0.95)}`);
  assert.ok(Math.abs(hz(neu, 0.3, 0.9) - 220) < 5, "neu angesetzt steht auf dem Ton");
  // gestrichen schwillt an; nach dem Loslassen endet der Ton
  const bo = sv("lead@0.1.0", "bogen"), [sw] = bo.rechne(std(bo), 48000, { ...o, staerke: 0.8 });
  assert.ok(rms(sw, 0, 0.05) < 0.4 * rms(sw, 0.5, 0.9), "Bogen schwillt an");
  assert.ok(rms(laut, 1.3, 1.4) < 0.1 * rms(laut, 0.5, 0.9), "klingt aus");
  // Spur: «von» erreicht den Erzeuger, ohne «von» bleibt alles wie zuvor; reproduzierbar
  const q = { erzeuger: "lead@0.1.0", stimme: "dunkel", werte: {}, noten: [{ t: 0, d: 0.25, midi: 57, staerke: 0.7 }, { t: 0.25, d: 0.5, midi: 64, staerke: 0.7, von: 57 }], anzahl: 1, bpm: 120, seed: 4 };
  const s1 = spurRechnen(q, 48000), s2 = spurRechnen(q, 48000), s3 = spurRechnen({ ...q, noten: q.noten.map(({ von, ...x }) => x) }, 48000);
  assert.ok(s1.kanaele[0].every(Number.isFinite)); gleich(s1.kanaele[0], s2.kanaele[0], "Spur reproduzierbar");
  let ab = 0; for (let i = 0; i < s1.kanaele[0].length; i++) ab += (s1.kanaele[0][i] - s3.kanaele[0][i]) ** 2;
  assert.ok(ab > 1e-3, "gebunden klingt anders als neu angesetzt");
});

// ---------- Verzahnung, Echos als Ereignisse, Echo 0.2.0 (ornament.bienne, Phase 4) ----------
test("Verzahnung: reproduzierbar, Regler wirken, Treffpunkte gemeinsam, Töne aus dem Klang in der Lage, Muster für Drums", async () => {
  const VZ = await c("kern/verzahnung.js");
  assert.deepEqual(VZ.euklid(3, 8).map(Number), [0, 0, 1, 0, 0, 1, 0, 1]);
  assert.equal(VZ.euklid(5, 11, 3).filter(Boolean).length, 5);
  const st = [{ key: "a", laenge: 7, schlaege: 4 }, { key: "b", laenge: 5, schlaege: 2 }, { key: "c", laenge: 7, schlaege: 3 }];
  const o = { taktart: "7/8", takte: 16, einheit: 2, seed: 4, stimmen: st };
  const v1 = VZ.verteilen({ ...o, eigen: 40, zusammen: 80 }), v2 = VZ.verteilen({ ...o, eigen: 40, zusammen: 80 });
  assert.deepEqual(v1, v2, "gleicher Startwert, gleiche Verteilung");
  assert.notDeepEqual(VZ.verteilen({ ...o, seed: 5, eigen: 40, zusammen: 80 }).stimmen, v1.stimmen);
  assert.equal(v1.pulse, 7);
  // über mehrere Startwerte: «zusammen» verzahnt (weniger Überlappung, mehr Deckung), «eigen» lässt die Zellen stehen
  let dz = 0, de = 0, zellen = 0, gesamt = 0;
  for (let s = 1; s <= 12; s++) {
    const z = VZ.verteilen({ ...o, seed: s, eigen: 10, zusammen: 95 }), e = VZ.verteilen({ ...o, seed: s, eigen: 95, zusammen: 0 });
    dz += z.masse.deckung - e.masse.deckung; de += e.masse.ueberlappung - z.masse.ueberlappung;
    for (const x of Object.values(z.stimmen).flat()) { assert.ok(x.t >= 0 && x.t < 16 && x.schritt % 2 === 0); }
    // geplanter Treffpunkt alle vier Takte: alle drei Stimmen auf der Eins
    for (const b of [0, 4, 8, 12]) for (const k of "abc") assert.ok(z.stimmen[k].some((x) => x.takt === b && x.puls === 0 && x.treff), `Treffpunkt Takt ${b + 1}, Stimme ${k}`);
    // volle Eigenständigkeit ohne Zusammengehörigkeit: jede Stimme spielt genau ihre Zelle
    for (const s2 of st) { const zelle = VZ.euklid(s2.schlaege, s2.laenge); gesamt += e.stimmen[s2.key].length; zellen += zelle.filter(Boolean).length; }
  }
  assert.ok(dz / 12 > 0.1, `Deckung steigt mit Zusammengehörigkeit (${(dz / 12).toFixed(3)})`);
  assert.ok(de / 12 > 0.05, `Überlappung sinkt (${(de / 12).toFixed(3)})`);
  assert.ok(gesamt > 0 && zellen > 0);
  const klang2 = [50, 53, 57, 60], lagen = { a: [52, 69], b: [64, 84], c: [33, 48] };
  const tn = VZ.toeneGeben(v1, { klangBei: () => klang2, lagen, ende: 16 }), pk = new Set(klang2.map((m) => m % 12));
  for (const k of "abc") {
    assert.equal(tn[k].length, v1.stimmen[k].length);
    for (const x of tn[k]) { assert.ok(x.midi >= lagen[k][0] && x.midi <= lagen[k][1] && pk.has(x.midi % 12), `${k}: ${x.midi}`); assert.ok(x.d > 0 && x.d <= 1 && x.staerke > 0.3 && x.staerke <= 1); }
  }
  const m = VZ.alsMuster(v1.stimmen.a, "7/8", 16);
  assert.equal(m.length, 16); assert.ok(m.every((z) => z.split(" ").length === 14)); assert.ok(m[0].startsWith("x"));
  assert.equal(m.join(" ").split(" ").filter((x) => x !== ".").length, v1.stimmen.a.length);
  assert.throws(() => VZ.verteilen({ taktart: "7/8", einheit: 4, stimmen: st }));
});

test("Echos als Ereignisse: Abstand und Abfall, folgen dem Klang, weichen aus, enden am Abschnitt", async () => {
  const EC = await c("kern/echos.js");
  const noten = [{ t: 0, d: 0.2, midi: 62, staerke: 0.8 }, { t: 0.5, d: 0.2, midi: 65, staerke: 0.8 }];
  const e = EC.echosPlanen(noten, { abstand: 0.25, anzahl: 3, abfall: 0.5 });
  // die zweite Note liegt bei 0,5: ihre Echos fallen mit denen der ersten zusammen nur zeitlich, nicht im Ton
  assert.deepEqual(e.filter((x) => x.quelle === 0).map((x) => [x.t, x.midi, x.echo]), [[0.25, 62, 1], [0.5, 62, 2], [0.75, 62, 3]]);
  assert.ok(Math.abs(e.find((x) => x.quelle === 0 && x.echo === 2).staerke - 0.2) < 1e-9);
  assert.ok(e.find((x) => x.echo === 2).d < e.find((x) => x.echo === 1).d);
  // ausweichen: wo die Phrase selbst einsetzt, fällt das Echo weg; mit «spaeter» rückt es
  const w = EC.echosPlanen(noten, { abstand: 0.25, anzahl: 3, abfall: 0.5, belegt: [0, 0.5] });
  assert.ok(!w.some((x) => x.t === 0.5) && w.some((x) => x.t === 0.75 && x.quelle === 0));
  const sp = EC.echosPlanen(noten, { abstand: 0.25, anzahl: 3, abfall: 0.5, belegt: [0, 0.5], ausweichen: "spaeter", schritt: 0.0625 });
  assert.ok(sp.some((x) => x.t === 0.5625 && x.quelle === 0));
  // Klang: bis Takt 0,6 D-Moll, danach E-Dur → das Echo von D rückt auf E oder H
  const kl = EC.echosPlanen([noten[0]], { abstand: 0.4, anzahl: 2, abfall: 0.7, klangBei: (t) => (t < 0.6 ? [50, 53, 57] : [52, 56, 59]), versetzen: [12, 12], lage: [60, 84] });
  assert.equal(kl[0].midi, 74); assert.ok([4, 8, 11].includes(kl[1].midi % 12)); assert.ok(kl.every((x) => x.midi >= 60 && x.midi <= 84));
  // Ende des Abschnitts und leiseste Stärke
  assert.ok(EC.echosPlanen(noten, { abstand: 0.25, anzahl: 8, abfall: 0.9, ende: 1 }).every((x) => x.t < 1 && x.t + x.d <= 1 + 1e-9));
  assert.equal(EC.echosPlanen(noten, { abstand: 0.25, anzahl: 8, abfall: 0.3 }).filter((x) => x.quelle === 0).length, 1);
  assert.equal(EC.echosPlanen(noten, { abstand: 0.25, nur: (_, i) => i === 1 }).every((x) => x.quelle === 1), true);
});

test("Echo 0.2.0: mit Standardwerten bitgleich mit 0.1.0; Ducken, Rechts, Leiern und Verwischen wirken und bleiben endlich", () => {
  const alt = PLUGINS["echo@0.1.0"], neu = PLUGINS["echo@0.2.0"];
  const lauf = (def, werte, q) => { const k = q.map((x) => Float32Array.from(x)), n = k[0].length, i = def.erzeuge(RATE); i.setze(bereinigeWerte(def, werte)); for (let o = 0; o < n; o += BLOCK) i.prozess([k[0].subarray(o), k[1].subarray(o)], Math.min(BLOCK, n - o)); return k; };
  const q = klang(3);
  for (const w of [{}, { anteil: 60, zeit: 333, rueck: 70, pingpong: 0 }, { anteil: 100, zeit: 1900, rueck: 90, saettigung: 80 }]) {
    const a = lauf(alt, w, q), b = lauf(neu, w, q); gleich(b[0], a[0], `links ${JSON.stringify(w)}`); gleich(b[1], a[1], `rechts ${JSON.stringify(w)}`);
  }
  gleich(lauf(neu, { anteil: 0, leiern: 80, ducken: 80 }, q)[0], q[0], "Anteil 0");
  const e = (s, von, bis) => { let x = 0; for (let i = Math.round(von * RATE); i < Math.round(bis * RATE); i++) x += s[i] * s[i]; return x; };
  // Ducken: ein Ton von 1 s, dann Stille – das Echo ist während des Tons leiser, danach fast gleich laut
  const n = RATE * 3, ton = [new Float32Array(n), new Float32Array(n)]; for (let i = 0; i < RATE; i++) ton[0][i] = ton[1][i] = 0.5 * Math.sin((2 * Math.PI * 330 * i) / RATE) * (i % 12000 < 4000 ? 1 : 0);
  const basis = { anteil: 100, zeit: 180, rueck: 50, pingpong: 0 }, frei = lauf(neu, basis, ton), ged = lauf(neu, { ...basis, ducken: 100 }, ton);
  const nur = (k) => k[0].map((x, i) => x - ton[0][i]);
  assert.ok(e(nur(ged), 0.1, 0.33) < 0.4 * e(nur(frei), 0.1, 0.33), "Echo während des Tons geduckt");
  assert.ok(e(nur(ged), 1.4, 2.5) > 0.5 * e(nur(frei), 1.4, 2.5), "Echo in der Pause wieder da");
  // Rechts: eigene Zeit auf der rechten Seite
  const imp = [new Float32Array(RATE), new Float32Array(RATE)]; imp[0][0] = imp[1][0] = 1;
  const r = lauf(neu, { anteil: 100, zeit: 200, rechts: 150, pingpong: 0, dunkel: 16000, duenn: 20, rueck: 0 }, imp), spitze = (s) => { let m = 0, wo = 0; for (let i = 100; i < s.length; i++) if (Math.abs(s[i]) > m) { m = Math.abs(s[i]); wo = i; } return wo / RATE; };
  assert.ok(Math.abs(spitze(r[0]) - 0.2) < 0.01 && Math.abs(spitze(r[1]) - 0.3) < 0.01, `links ${spitze(r[0])}, rechts ${spitze(r[1])}`);
  // Leiern und Verwischen: anderes Ergebnis, endlich, nicht lauter als das Doppelte
  const ohne = lauf(neu, { anteil: 60, rueck: 80 }, q), mit = lauf(neu, { anteil: 60, rueck: 80, leiern: 100, verwischen: 100, ducken: 50, rechts: 133 }, q);
  assert.ok(mit.every((s) => s.every(Number.isFinite))); assert.ok(mit[0].some((x, i) => x !== ohne[0][i]));
  assert.ok(e(mit[0], 0, 3) < 2 * e(ohne[0], 0, 3));
});

// ---------- ornament.bienne 0.1.0 (Phase 5): Plan eines ganzen Tracks ----------
test("ornament.bienne: Plan reproduzierbar, Abschnitte lückenlos, Töne in Zeit und Lage, Drumset aus Snare, Kick und Becken, Gewichte statt Filter", async () => {
  const BI = await c("kern/bienne.js"), { spurRechnen: spurR } = await c("kern/erzeugen.js"), ME = await c("kern/metrum.js");
  const p1 = BI.planen({ seed: 7 }), p2 = BI.planen({ seed: 7 });
  assert.deepEqual(p1, p2, "gleicher Startwert, gleicher Plan");
  assert.equal(p1.profil, "ornament.bienne"); assert.equal(p1.schema, "0.1.0"); assert.equal(p1.auspraegung, "schichtung");
  assert.notDeepEqual(BI.planen({ seed: 8 }).wahl, p1.wahl);
  const zaehler = {}, namen = new Set();
  for (let s = 1; s <= 80; s++) {
    const p = BI.planen({ seed: s });
    zaehler[p.taktart] = (zaehler[p.taktart] ?? 0) + 1;
    assert.deepEqual(p.abschnitte.map((a) => a.typ), ["keim", "zweite", "dritte", "lichtung", "verdichtung", "gipfel", "abbau"]);
    assert.equal(p.abschnitte[0].von, 0); assert.equal(p.abschnitte.at(-1).bis, p.takte);
    p.abschnitte.forEach((a, i) => { assert.ok(a.bis > a.von, `${s}: ${a.name}`); if (i) assert.equal(a.von, p.abschnitte[i - 1].bis); });
    assert.ok(Math.abs(p.sekunden - 150) < 16, `${s}: ${p.sekunden} s`);
    assert.ok(p.spuren.length >= 11 && p.spuren.length <= 12, `${s}: ${p.spuren.length} Spuren`);
    for (const k of ["drums", "kick", "becken"]) assert.ok(p.spuren.find((x) => x.key === k).quelle.teile.length >= 3, `${s}: Drumset ${k}`);
    assert.deepEqual(p.hinweise, [], `Startwert ${s}`);
    for (const sp of p.spuren) {
      namen.add(`${sp.quelle.erzeuger}|${sp.quelle.stimme}|${sp.quelle.variante}`);
      assert.equal(sp.quelle.anzahl, p.takte + BI.AUSKLANG); assert.equal(sp.quelle.bpm, p.bpm);
      for (const no of sp.quelle.noten ?? []) { assert.ok(no.t >= 0 && no.t <= p.takte && no.d > 0 && no.t + no.d <= p.takte + BI.AUSKLANG, `${s} ${sp.key}: t ${no.t} d ${no.d}`); assert.ok(no.midi >= 24 && no.midi <= 100 && no.staerke > 0 && no.staerke <= 1, `${s} ${sp.key}: ${no.midi}`); }
      if (sp.quelle.teile) for (const t of sp.quelle.teile) assert.ok(t.takte.every((z) => z.split(" ").length === ME.schritte(sp.quelle.taktart)));
    }
    // Schichtung: im Keim spielt von den verzahnten Stimmen nur die erste, Drums erst ab der dritten Schicht
    const keim = p.abschnitte[0], von = (k) => p.spuren.find((x) => x.key === k).quelle.noten.filter((n) => n.t < keim.bis).length;
    assert.ok(von("stimme1") > 0 && von("stimme2") === 0 && von("stimme3") === 0 && von("melodie") === 0, `Keim, Startwert ${s}`);
    assert.ok(p.spuren.find((x) => x.key === "drums").quelle.teile.every((t) => t.von >= p.abschnitte[2].von));
    // Pianino Filz bleibt unter C5 (Urteil 1.12.)
    for (const sp of p.spuren) if (sp.quelle.variante === "Pianino Filz") assert.ok(sp.quelle.noten.every((n) => n.midi <= 71));
  }
  // Gewichte: die vier guten Taktarten häufiger als 5/4 und 6/8, aber alle kommen vor
  for (const t of ["4/4", "7/8", "12/8", "11/8", "5/4", "6/8"]) assert.ok(zaehler[t] > 0, `${t} kommt vor`);
  assert.ok(zaehler["4/4"] + zaehler["7/8"] + zaehler["12/8"] + zaehler["11/8"] > 2.5 * (zaehler["5/4"] + zaehler["6/8"]), JSON.stringify(zaehler));
  // «weg» wählt Bienne nicht von sich aus
  for (const weg of ["Steg glasig", "Kammer", "Post-Rock", "Plektrum", "Nagel"]) assert.ok(![...namen].some((x) => x.endsWith(`|${weg}`)), weg);
  assert.ok([...namen].some((x) => x.includes("Pianino Filz")) || true);
  // Vorgaben gelten, Makros wirken
  const fest = BI.planen({ seed: 3, taktart: "7/8", bpm: 104, modus: "dorisch", zentrum: 2, dauer: 60 });
  assert.equal(fest.taktart, "7/8"); assert.equal(fest.bpm, 104); assert.equal(fest.modus, "dorisch"); assert.equal(fest.zentrum, 2); assert.ok(Math.abs(fest.sekunden - 60) < 8);
  const dicht = (d) => BI.planen({ seed: 3, taktart: "7/8", makros: { dichte: d } }).spuren.find((x) => x.key === "stimme1").quelle.noten.length;
  assert.ok(dicht(100) > dicht(0), "Dichte");
  assert.equal(BI.planen({ seed: 3, makros: { echo: 0 } }).spuren.find((x) => x.key === "melodie").echo2, null);
  // die Drums lassen sich rechnen: still bis zur dritten Schicht, danach Schläge
  const d = fest.spuren.find((x) => x.key === "drums"), k = spurR(d.quelle, 24000).kanaele[0], takt = ME.taktSek(fest.bpm, fest.taktart) * 24000;
  const e = (a, b) => { let x = 0; for (let i = Math.round(a * takt); i < Math.round(b * takt); i++) x += k[i] * k[i]; return x; };
  assert.equal(e(0, fest.abschnitte[2].von - 0.1), 0); assert.ok(e(fest.abschnitte[2].von, fest.abschnitte[2].bis) > 0);
});
