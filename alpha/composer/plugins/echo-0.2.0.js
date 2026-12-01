// Echo 0.2.0 – das Echo aus 0.1.0 mit vier neuen Reglern für ornament.bienne: «Leiern» (die Bandgeschwindigkeit schwankt, jede
// Wiederholung schwimmt etwas in der Tonhöhe), «Ducken» (das Echo tritt zurück, solange das Signal selbst spielt, und kommt in den
// Pausen hervor), «Verwischen» (Allpässe im Rückkopplungsweg: jede Wiederholung weicher, am Ende fast Hall) und «Rechts» (die rechte
// Seite hat eine eigene Zeit, in Prozent der linken: 150 = punktiert gegen gerade). Stehen alle vier auf ihrem Standard (0, 0, 0, 100),
// rechnet es Abtastwert für Abtastwert dasselbe wie 0.1.0 (Test). Nach der Veröffentlichung nicht mehr verändern.

import { SVF } from "../erzeuger/grund.js";

class Allpass {
  constructor(n) { this.b = new Float32Array(n); this.i = 0; }
  schritt(x, g) { const y = this.b[this.i], v = x + y * g; this.b[this.i] = v; this.i = (this.i + 1) % this.b.length; return y - v * g; }
}

export default {
  id: "echo", version: "0.2.0", name: "Echo", kurz: "EC",
  beschreibung: "Dub- und Bandecho: Rückkopplung mit Filtern, Sättigung, Ping-Pong; dazu Leiern, Ducken, Verwischen und eine eigene Zeit rechts.",
  parameter: [
    { key: "anteil", name: "Anteil", gruppe: "Echo", min: 0, max: 100, std: 20, einheit: "%", schritt: 1 },
    { key: "zeit", name: "Zeit", gruppe: "Echo", min: 20, max: 2000, std: 375, einheit: "ms", skala: "log", hilfe: "beim Anlegen aus dem Tempo: punktierte Achtel" },
    { key: "rueck", name: "Rückkopplung", gruppe: "Echo", min: 0, max: 95, std: 45, einheit: "%" },
    { key: "rechts", name: "Rechts", gruppe: "Echo", min: 50, max: 200, std: 100, einheit: "%", schritt: 1, hilfe: "Zeit der rechten Seite in Prozent der linken" },
    { key: "ducken", name: "Ducken", gruppe: "Echo", min: 0, max: 100, std: 0, einheit: "%", hilfe: "das Echo tritt zurück, solange das Signal spielt" },
    { key: "dunkel", name: "Tiefpass", gruppe: "Farbe", min: 800, max: 16000, std: 3500, einheit: "Hz", skala: "log", hilfe: "jede Wiederholung dunkler" },
    { key: "duenn", name: "Hochpass", gruppe: "Farbe", min: 20, max: 1000, std: 180, einheit: "Hz", skala: "log", hilfe: "jede Wiederholung dünner: der Bass bleibt klar" },
    { key: "pingpong", name: "Ping-Pong", gruppe: "Farbe", min: 0, max: 1, std: 1, einheit: "", schritt: 1 },
    { key: "saettigung", name: "Band", gruppe: "Farbe", min: 0, max: 100, std: 20, einheit: "%", hilfe: "Sättigung im Rückkopplungsweg" },
    { key: "leiern", name: "Leiern", gruppe: "Farbe", min: 0, max: 100, std: 0, einheit: "%", hilfe: "die Bandgeschwindigkeit schwankt" },
    { key: "verwischen", name: "Verwischen", gruppe: "Farbe", min: 0, max: 100, std: 0, einheit: "%", hilfe: "jede Wiederholung weicher, am Ende fast Hall" },
  ],
  latenz: () => 0,
  erzeuge(rate) {
    const N = Math.ceil(4.3 * rate), b = [new Float32Array(N), new Float32Array(N)], lp = [new SVF(), new SVF()], hp = [new SVF(), new SVF()];
    const ap = [[0.0071, 0.0113], [0.0079, 0.0127]].map((z) => z.map((s) => new Allpass(Math.round(s * rate))));
    let w = null, pos = 0, d = 1, dr = 1, glatt = 0, glattR = 0, huelle = 0, lauf = 0;
    const steigt = 1 - Math.exp(-1 / (0.004 * rate)), faellt = 1 - Math.exp(-1 / (0.28 * rate));
    const lesen = (s, x) => { const j = Math.floor(x), f = x - j, i0 = ((j % N) + N) % N, i1 = (i0 + 1) % N; return s[i0] * (1 - f) + s[i1] * f; };
    return {
      setze(werte) {
        w = werte; d = Math.max(1, Math.round((w.zeit / 1000) * rate)); dr = Math.max(1, Math.round((w.zeit / 1000) * ((w.rechts ?? 100) / 100) * rate));
        lp.forEach((f) => f.setze(w.dunkel, 0.6, rate)); hp.forEach((f) => f.setze(w.duenn, 0.6, rate)); if (!glatt) { glatt = d; glattR = dr; }
      },
      prozess(k, n) {
        if (!w || w.anteil === 0) return { reduktion: 0 };
        const [L, R] = k, fb = w.rueck / 100, nass = w.anteil / 100, sat = 1 + (w.saettigung / 100) * 3, sn = Math.tanh(sat), pp = w.pingpong >= 0.5;
        const leiern = ((w.leiern ?? 0) / 100) * 0.006, duck = (w.ducken ?? 0) / 100, wisch = ((w.verwischen ?? 0) / 100) * 0.7, gleich = (w.rechts ?? 100) === 100;
        for (let i = 0; i < n; i++) {
          glatt += (d - glatt) * 0.0005;   // Zeitänderungen gleiten (wie ein Bandecho), kein Knacken
          let xl = pos - glatt, xr = xl;
          if (!gleich) { glattR += (dr - glattR) * 0.0005; xr = pos - glattR; }
          if (leiern) { const t = lauf++ / rate, m = leiern * (0.65 * Math.sin(6.2832 * 0.53 * t) + 0.35 * Math.sin(6.2832 * 4.7 * t + 1.3)); xl -= glatt * m; xr -= (gleich ? glatt : glattR) * m * 0.9; }
          const yl = lesen(b[0], xl), yr = lesen(b[1], xr);
          let rl = Math.tanh(hp[0].schritt(lp[0].schritt(yl).tief).hoch * sat) / sn, rr = Math.tanh(hp[1].schritt(lp[1].schritt(yr).tief).hoch * sat) / sn;
          if (wisch) { rl = ap[0][1].schritt(ap[0][0].schritt(rl, wisch), wisch); rr = ap[1][1].schritt(ap[1][0].schritt(rr, wisch), wisch); }
          const p = pos % N;
          if (pp) { b[0][p] = (L[i] + R[i]) * 0.5 + rr * fb; b[1][p] = rl * fb; } else { b[0][p] = L[i] + rl * fb; b[1][p] = R[i] + rr * fb; }
          let g = nass;
          if (duck) { const e = Math.max(Math.abs(L[i]), Math.abs(R[i])); huelle += (e - huelle) * (e > huelle ? steigt : faellt); g = nass * (1 - duck * Math.min(1, huelle * 5)); }
          L[i] += yl * g; R[i] += yr * g; pos++;
        }
        return { reduktion: 0 };
      },
    };
  },
};
