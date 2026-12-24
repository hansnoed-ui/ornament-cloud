// «Stand 365»: Zahlen und Übungstexte unverändert aus 365/daten/, dazu drei Angaben aus dem Projektordner «Therapie und Praxis».
// Aufnahmen der Website: aufnahmen.mjs (vorher von Hand laufen lassen). Die Musik liegt nicht im Repository, siehe README.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const hier = (p) => new URL(p, import.meta.url);
const lies = (n) => JSON.parse(readFileSync(hier(`../../../../365/daten/${n}.json`), "utf8"));
const liste = lies("liste");
const abteilungen = lies("taxonomie")[0].abteilungen.map((a) => a.id);
const uebung = (k) => {
  const kopf = liste.find((x) => x.k === k), d = lies(kopf.a), x = Array.isArray(d) ? d.find((e) => e.k === k) : d[k];
  return { titel: kopf.t, schritte: x.ablauf };
};
// je Übung: Nummer der Abteilung, ab 100 für die 365 Hauptübungen; geordnet nach Abteilung
const punkte = liste.map((x) => abteilungen.indexOf(x.a) + (x.nr <= 365 ? 100 : 0)).sort((a, b) => (a % 100) - (b % 100) || b - a);
if (punkte.filter((p) => p >= 100).length !== 365) throw new Error("Es sind nicht 365 Hauptübungen");
if (punkte.length !== 77 * 88) throw new Error(`Das Raster 77 × 88 passt nicht zu ${punkte.length} Übungen`);

mkdirSync(hier("data/"), { recursive: true });
writeFileSync(hier("data/stand.json"), JSON.stringify({
  punkte, abteilungen,
  uebung: uebung("KST-BM-10"),   // «Zeichnung auf der Haut» (bis 24.12.2026, 15:43 UTC: SKM-M02; Christian wünschte eine andere Übung)
  neu: uebung("kw-127").schritte[0],
  alt: "Mit den Fingern ein Fenster bilden.",   // kw-127, Schritt 1 in interventionen-365/interventionen.json (22.12.2026)
  buecher: { alle: 382, gelesen: 231 },          // recherche/buecher/grosse-leseliste.md (23.12.2026)
}));
