// ornament.bienne ohne Browser: einen ganzen Track aus kern/bienne.js planen, rechnen und mischen.
//   node tools/composer-bienne.mjs plan [seed]                    nur den Plan zeigen (Wahl, Abschnitte, Verzahnung)
//   node tools/composer-bienne.mjs track <ziel-ordner> [seeds …]   je Startwert ein Track (WAV, MP3, Plan als JSON), Standard 1 2 3
// Umgebung: BIENNE_DAUER (Sekunden, Standard 150), BIENNE_TAKTART, BIENNE_BPM, BIENNE_MODUS. Mischung auf −14 LUFS.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const root = new URL("../alpha/", import.meta.url);
const imp = (p) => import(new URL(p, root).href);
const BI = await imp("composer/kern/bienne.js");
const { spurRechnen } = await imp("composer/kern/erzeugen.js");
const { rendern } = await imp("composer/kern/rendern.js");
const { PLUGINS } = await imp("composer/plugins/register.js");
const { standardWerte } = await imp("composer/kern/plugin.js");
const { messen } = await imp("composer/kern/messen.js");
const PR = await imp("composer/kern/projekt.js");
const { wavSchreiben } = await imp("lab/kern/klangwerk.js");
const RATE = 48000;

const eingabe = (seed) => ({ seed, dauer: Number(process.env.BIENNE_DAUER ?? 150), ...(process.env.BIENNE_TAKTART ? { taktart: process.env.BIENNE_TAKTART } : {}), ...(process.env.BIENNE_BPM ? { bpm: Number(process.env.BIENNE_BPM) } : {}), ...(process.env.BIENNE_MODUS ? { modus: process.env.BIENNE_MODUS } : {}) });
function zeigen(plan) {
  console.log(`Startwert ${plan.seed}: ${plan.wahl.taktart}, ${plan.bpm} BPM, ${plan.wahl.zentrum} ${plan.modus}, ${plan.takte} Takte, ${plan.sekunden} s`);
  console.log(`  Stimmen: ${plan.wahl.stimmen.join(" · ")}\n  Bass ${plan.wahl.bass} · Drums ${plan.wahl.drums} · Melodie ${plan.wahl.melodie} (Lichtung ${plan.wahl.antwort}) · oben ${plan.wahl.oben ?? "–"} · Echo ${plan.wahl.echo}`);
  console.log(`  ${plan.abschnitte.map((a) => `${a.name} ${a.von + 1}–${a.bis}`).join(" → ")}`);
  for (const m of plan.masse) console.log(`  ${m.abschnitt.padEnd(15)} ${m.stimmen.length} Stimmen, Deckung ${m.deckung}, Überlappung ${m.ueberlappung}, Treffpunkte ${m.treffpunkte}`);
  console.log(`  Töne: ${plan.spuren.map((s) => `${s.key} ${s.quelle.noten?.length ?? "Muster"}`).join(", ")}`);
  for (const h of plan.hinweise) console.log(`  ! ${h}`);
}

const [modus, ziel, ...rest] = process.argv.slice(2);
if (modus === "plan") zeigen(BI.planen(eingabe(Number(ziel ?? 1))));
else if (modus === "track") {
  mkdirSync(ziel, { recursive: true });
  for (const seed of rest.length ? rest.map(Number) : [1, 2, 3]) {
    const plan = BI.planen(eingabe(seed)), t0 = Date.now(); zeigen(plan);
    const p = PR.neuesProjekt({ rate: RATE }); p.kammerton = plan.kammerton;
    const spuren = [];
    for (const s of plan.spuren) {
      const t1 = Date.now(), k = spurRechnen(s.quelle, RATE);
      const sp = PR.erzeugteSpurDazu(p, s.quelle, { name: s.name, typ: s.typ, pegel: s.pegel, pan: s.pan, raum: s.raum });
      if (s.echo2) sp.kette.splice(s.raum ? sp.kette.length - 1 : sp.kette.length, 0, { plugin: "echo@0.2.0", parameter: { ...standardWerte(PLUGINS["echo@0.2.0"]), ...s.echo2 } });
      spuren.push({ id: sp.id, kanaele: k.kanaele });
      console.log(`  ${s.key}: ${k.schlaege} Ereignisse, ${((Date.now() - t1) / 1000).toFixed(1)} s`);
    }
    let r = await rendern({ rate: RATE, plugins: PLUGINS, spuren, zustand: PR.motorZustand(p), stems: false });
    for (let k = 0; k < 3; k++) { const d = -14 - messen(r.summe, RATE).lufs; if (Math.abs(d) < 0.2) break; p.master.pegel = Math.max(-24, Math.min(18, p.master.pegel + d)); r = await rendern({ rate: RATE, plugins: PLUGINS, spuren, zustand: PR.motorZustand(p), stems: false }); }
    const name = `ornament-bienne-schichtung-${seed}`, datei = join(ziel, `${name}.wav`), m = messen(r.summe, RATE);
    writeFileSync(datei, wavSchreiben(r.summe, RATE, { bits: "24" }));
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", datei, "-c:a", "libmp3lame", "-b:a", "224k", datei.replace(/\.wav$/, ".mp3")]);
    writeFileSync(join(ziel, `${name}.json`), JSON.stringify({ ...plan, spuren: plan.spuren.map((s) => ({ key: s.key, name: s.name, pegel: s.pegel, toene: s.quelle.noten?.length ?? null })), messung: m }, null, 1));
    console.log(`  → ${name}: ${m.dauer} s, ${m.lufs} LUFS, ${m.tp} dBTP, gerechnet in ${Math.round((Date.now() - t0) / 1000)} s`);
  }
} else console.log("node tools/composer-bienne.mjs plan [seed] | track <ziel-ordner> [seeds …]");
