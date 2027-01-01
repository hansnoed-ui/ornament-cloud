// Die Werkstatt bleibt die einzige Instanz, die das Projektformat liest und schreibt.
// Im Studio bleibt die Originaldatei erhalten. Die Zusammenfassung ist kein zweites Projektformat.
import { entpacke, ENDUNG, HOECHSTENS } from "../kern/archiv.js?v=1";

export async function projektLesen(datei) {
  if (!datei.name.toLowerCase().endsWith(ENDUNG)) throw new Error("Bitte ein .ornalab.zip aus der Werkstatt auswählen.");
  if (datei.size > HOECHSTENS) throw new Error("Das LAB-Archiv ist zu gross.");
  const { projekt: p, fehlt } = await entpacke(new Uint8Array(await datei.arrayBuffer()));
  if (fehlt.length) throw new Error("Im Archiv fehlen Medien: " + fehlt.slice(0, 3).join(", "));
  return {
    id: p.id,
    titel: String(p.titel || "Ohne Titel"),
    version: p.formatVersion,
    ergebnisse: p.ergebnisse.length,
    schritte: p.knoten.length,
    entscheidungen: p.entscheidungen.length,
  };
}
export function projektText(p) {
  return (
    p.titel +
    " · Format " +
    p.version +
    " · Schritte: " +
    p.schritte +
    " · Ergebnisse: " +
    p.ergebnisse +
    " · Entscheidungen: " +
    p.entscheidungen
  );
}
