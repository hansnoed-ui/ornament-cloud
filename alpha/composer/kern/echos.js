// Echos als Ereignisse (ornament.bienne, Phase 4): ein Echo ist hier keine Verzögerung auf der Spur, sondern eine geplante Note. Sie
// weiss darum, was ein Plugin nicht wissen kann: welcher Klang zur Zeit der Wiederholung gilt (das Echo folgt der Harmonie), wo andere
// Stimmen einsetzen (es weicht aus), wo der Abschnitt endet (es hört dort auf) – und sie kann von einem anderen Instrument gespielt
// werden als der Ton, den sie wiederholt. Kein Klang, nur Noten (Zeit in Takten), fest durch die Eingabe.

export const ECHOS_VERSION = "0.1.0";

/**
 * noten: [{ t, d, midi, staerke }] → Echo-Noten [{ t, d, midi, staerke, echo (1, 2, …), quelle (Index) }].
 * o: { abstand (Takte), anzahl (Standard 3), abfall (Stärke je Wiederholung, Standard 0,6), kuerzen (Dauer je Wiederholung, 0,85),
 *      versetzen ([Halbtöne je Wiederholung], z. B. [0, 12, 12]), klangBei(t) → MIDI-Töne (das Echo rückt auf den nächsten Ton des
 *      Klangs), lage ([tief, hoch]), belegt ([Zeiten in Takten], dort setzt eine andere Stimme ein), toleranz (Takte, Standard 1/64),
 *      ausweichen ("weg" lässt die Wiederholung aus, "spaeter" schiebt sie um «schritt» Takte), schritt, ende (Takt, danach kein Echo),
 *      leiseste (Standard 0,08), nur(note, index) → false lässt eine Note ohne Echo }
 */
export function echosPlanen(noten, o = {}) {
  const anzahl = o.anzahl ?? 3, abfall = o.abfall ?? 0.6, kuerzen = o.kuerzen ?? 0.85, tol = o.toleranz ?? 1 / 64, belegt = [...(o.belegt ?? [])].sort((x, y) => x - y);
  const frei = (t) => !belegt.some((b) => Math.abs(b - t) <= tol), out = new Map();
  noten.forEach((no, q) => {
    if (o.nur && !o.nur(no, q)) return;
    for (let k = 1; k <= anzahl; k++) {
      let t = no.t + k * o.abstand; const staerke = (no.staerke ?? 0.8) * abfall ** k;
      if (staerke < (o.leiseste ?? 0.08)) break;
      if (!frei(t)) { if (o.ausweichen === "spaeter" && o.schritt && frei(t + o.schritt)) t += o.schritt; else continue; }
      if (o.ende != null && t >= o.ende - 1e-9) break;
      let midi = no.midi + (o.versetzen?.[Math.min(k, o.versetzen.length) - 1] ?? 0);
      if (o.klangBei) {
        const pk = new Set(o.klangBei(t).map((m) => ((m % 12) + 12) % 12));
        if (pk.size) for (let d = 0; d < 7; d++) { if (pk.has((((midi + d) % 12) + 12) % 12)) { midi += d; break; } if (pk.has((((midi - d) % 12) + 12) % 12)) { midi -= d; break; } }
      }
      if (o.lage) { while (midi < o.lage[0]) midi += 12; while (midi > o.lage[1]) midi -= 12; }
      const d = Math.max(0.02, Math.min(no.d * kuerzen ** k, o.ende != null ? o.ende - t : Infinity)), schluessel = `${Math.round(t * 9600)}|${midi}`, alt = out.get(schluessel);
      if (!alt || alt.staerke < staerke) out.set(schluessel, { t, d, midi, staerke, echo: k, quelle: q });   // zwei Echos auf demselben Ton: das lautere bleibt
    }
  });
  return [...out.values()].sort((x, y) => x.t - y.t || x.midi - y.midi);
}
