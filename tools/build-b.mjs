// Neubau /b/: erzeugt alle Seiten unter b/ aus den Daten (Zettel aus src/data/, ORNA und ORMA aus src/doppelspalt/ und src/orma/,
// Werke aus src/art/werke.json, Beiträge aus social-media/daten/eintraege.json) und den eigenen Texten in src/b/inhalt.mjs.
// Die Fäden zwischen den Inhalten kommen aus src/b/jev.json (tools/build-b-jev.mjs) und aus gemeinsamen Personen der Zettel.
// Kopiert b.css und b.js, schreibt den Block B:START/END in sitemap.xml. Vorschaukarten: tools/b-kacheln.mjs, Werkstatt-PDFs: tools/build-b-pod.mjs.
// Seit 20. Oktober 2026 zweisprachig (Wunsch: «die ganze Seite auf Englisch übersetzen und ganz oben neben dem Logo dezent die Wahl d (deutsch) und
// e (english) anbieten»): jede Seite entsteht zweimal, unter /b/ aus src/b/inhalt.mjs und unter /b/en/ aus src/b/inhalt.en.mjs, die Wörter der
// Oberfläche aus src/b/ui.mjs, die Zettel aus der englischen Fassung des Zettelkastens. Gleiche Pfade in beiden Sprachen; der Schalter «d · e» neben
// dem Signet führt auf dieselbe Seite in der anderen Sprache. Die Vorschaukarten und die Werkstatt gibt es nur einmal (deutsch).
//
//   node tools/build-b.mjs
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, existsSync, readdirSync } from "node:fs";
import * as DE from "../src/b/inhalt.mjs";
import * as EN from "../src/b/inhalt.en.mjs";
import * as ZH from "../src/b/inhalt.zh.mjs";
import { UI } from "../src/b/ui.mjs";
import { ladeZettel, ladeZettelkasten, ladeOrma, ladeWerke, ladeBeitraege, ladeOmna, ladeKonstellationen, ladePersonen, ladeRegister, ladeVeroeffentlichungen } from "./b-daten.mjs";
import { pruefsumme } from "./build-b-jev.mjs";
import { zeichen } from "../src/b/zeichen.mjs";
import { FOTOS, AUSSTELLUNG, PRINTS } from "../src/b/fotos.mjs";
import { createHash } from "node:crypto";
import { baueWerke, verkaufsWerke, baueErfassen } from "./b-werke.mjs";

const ROOT = new URL("../", import.meta.url);
const AUS_DE = new URL("b/", ROOT);
// Hauptnavigation: seit 5. November 2026 zuvorderst «Animations» (/animations/, neues Fenster), Wunsch: «ich möchte es zuvorderst auf der hauptseite (vor Zettel)».
// Gleich dahinter seit 8. November 2026 «Multiverse» (/multiverse/, neues Fenster), Wunsch: «nimm das multiverse ins hauptmenu der seite».
// Seit 5. November 2026 stehen Angebot, Werke und Zuletzt unter «Über» (aufklappbar wie «Beta», mit der Seite «Über» zuoberst);
// Wunsch: «Nimm Angebote, zuletzt und werke mal unter "über"».
// Seit 13. November 2026 steht «Werke» wieder für sich, zwischen «Über» und «Atelier» (Christian: «die werke können mittlerweile schon wieder raus
// aus dem untermenu bei "über". zb zwischen über und atelier»).
// Seit 10. Dezember 2026 ohne «Zuletzt» (Christian: «Weg kann auch: zuletzt (unter: über)»): «Über» ist wieder ein einfacher Menüpunkt, die Seite
// /zuletzt/ wird weiter erzeugt und bleibt über ihre Adresse erreichbar. Wieder ins Menü: "zuletzt/" hier anhängen.
const UNTER_UEBER = ["ueber/"];
// Seit 13. November 2026 (Entscheid von Christian: «Künstler zuerst», Paket «Schaufenster»): das Hauptmenü zeigt die drei Türen und sonst nichts –
// Hören, Zettel, Apps, Raster, Angebot, Über (mit Werke und Zuletzt), Atelier. Animations, Multiverse, Lab, Das 3. Rad und Gamma stehen nicht mehr
// im Menü, sondern auf der Seite «Atelier» (b/atelier/, aus src/register.json); «Beta» gibt es im Menü nicht mehr, «Raster» und «Angebot» stehen
// wieder für sich. Das ersetzt die Wünsche vom 5. und 8. November 2026 (Animations zuvorderst, Multiverse im Hauptmenü, Raster unter Beta).
// «Zettel» steht seit dem Abend des 13. November 2026 nicht mehr im Menü: der Zettelkasten wohnt im Atelier unter «Denken» (Christian: «so bauen»).
// Die Werke sind vorerst nicht verlinkt (9. Dezember 2026, Christian: «den link zu den werken vorerst unsichtbar auf der seite»): kein Punkt im Menü,
// kein Abschnitt auf der Startseite, kein Verweis auf «Sehen» und auf der Fehlerseite. Die Seiten unter /werke/ bleiben, wie sie sind, und sind über
// ihre Adresse erreichbar. Wieder sichtbar: WERKE_SICHTBAR = true.
const WERKE_SICHTBAR = false;
// Die Reels der Serie «Zettelkasten» (27. Dezember 2026, Christian: «dass die fertigen reels dann jeweils auf eine reel-Seite bei ornament.cloud präsentierst
// und dazu einen eigenen Menupnkt machst», «vorerst deutsch»): Seite /reels/ und Menüpunkt entstehen erst, wenn src/b/reels.json einen Eintrag hat.
// REELS_DATEI=… baut eine Vorschau aus einer anderen Liste; so nie committen. Anleitung: docs/reels.md
const REELS = JSON.parse(readFileSync(process.env.REELS_DATEI || new URL("../src/b/reels.json", import.meta.url), "utf8")).reels
  .map((r) => { const m = /^z(0[1-9]|[1-4]\d)[abc]$/.exec(r.id); if (!m) throw new Error(`reels.json: Kennung ${r.id}`); return { ...r, zettel: +m[1], film: `/b/reels/filme/${r.id}.mp4?v=${r.fassung || 1}` }; })
  .sort((a, b) => b.datum.localeCompare(a.datum) || b.id.localeCompare(a.id));
const HAUPT = ["angebot/", "theorie/", "apps/", ...(WERKE_SICHTBAR ? ["werke/"] : [])];   // seit 8. Dezember 2026: Angebot, Theorie, Werkzeuge (apps/), Werke, Über; Hören und Atelier stehen im Fuss
// «Hören» steht am Schluss des Menüs, nach «Atelier» (Christian am selben Nachmittag: «Nimm das hören an den schluss»)
// Menü seit dem Nachmittag des 13. November 2026 (Christian: «Im menu steht immer noch hören als erstes», und genauer: «Das meinte ich nicht wegen
// "hören", sondern, dass das sehen nicht dabei ist»): Sehen, Hören, Zettel, Apps, Angebot, Über (mit Werke und Zuletzt), Atelier. «Sehen» ist eine
// eigene Seite (b/sehen/; die Reihenfolge sonst wie vorher, «Es ist nicht falsch sortiert»), das Gegenstück zu «Hören»: der Film aus Animations, Fotografien, die Filme der Bild-Apps, die zwei Räder.
// Die Prüfraster sind seit demselben Tag nicht mehr öffentlich (Christian: «Nimm die Prüfraster mal von der Website. Ich möchte weiterhin zugriff haben,
// aber sie nicht öffentlich einsehbar haben»): ihre Seiten unter b/raster/ werden weiter erzeugt, aber mit noindex, ohne Eintrag in Menü, Startseite,
// Fäden, Dialog und Sitemap. Wer die Adresse kennt, erreicht sie; ein Passwortschutz wäre ein eigener Schritt auf dem Webspace.
// Wieder öffentlich: RASTER_OEFFENTLICH = true.
const RASTER_OEFFENTLICH = false;
const V = 83;                                     // Versionsmarke für b.css und b.js (?v=), bei Änderungen hochzählen
const BASIS = "https://ornament.cloud";
// Dateipfad im Repo → Adresse der Seite (seit 16. November 2026 liegt der Neubau an der Wurzel, die Dateien bleiben unter b/): «b/zettel/» → «zettel/»
const zuAdresse = (pfad) => String(pfad).replace(/^b\//, "");
const HEUTE = new Date().toISOString().slice(0, 10);
const INHALT = { de: DE, en: EN, zh: ZH };
// Chinesisch (7. Dezember 2026, Christian: «einige wichtigen bereiche der ornament.cloud hauptseite auf chinesich»): nur diese Seiten entstehen unter
// /zh/ (Dateien b/zh/); Links auf andere Seiten führen dort auf die englische Fassung. Der Schalter neben dem Signet zeigt «中» nur auf diesen Seiten.
// Am selben Morgen dazu der Zettelkasten (Christian: «A plus Zettelkasten»), die Zettel aus src/data/zu-seiner-zeit.zh.json.
const ZH_SEITEN = ["", "ueber/", "angebot/", "sehen/", "werke/", "zettel/"];
const hatZh = (pfad) => ZH_SEITEN.includes(pfad) || /^(angebot|zettel)\/[a-z0-9-]+\/$/.test(pfad);

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const attr = esc;
const kachelName = (pfad) => (pfad.replace(/\/$/, "").replace(/\//g, "-") || "start");
/** Beschreibung für Suchmaschinen: ein oder zwei Sätze, höchstens 200 Zeichen */
const beschreibung = (t) => { const s = t.split(/(?<=\.)\s/); return s[1] && (s[0] + " " + s[1]).length <= 200 ? s[0] + " " + s[1] : s[0].slice(0, 200); };
const personAus = (citation) => citation.split(",")[0].trim();

/* ---------- Daten, die in beiden Sprachen gleich sind ---------- */
const orma = ladeOrma();
const werke = ladeWerke();
const echteWerke = verkaufsWerke(werke);   // seit 2. Dezember 2026 mit eigener Werkseite unter /werke/<slug>/ (tools/b-werke.mjs)
// Versionsmarke aus dem Inhalt einer Datei (21. Oktober 2026: das neu gerechnete Beispielvideo von PHORMA II kam nicht an, weil Browser die alte
// Datei unter derselben Adresse behielten); ändert sich nur, wenn sich die Datei ändert
const MARKEN = new Map();
const mitMarke = (pfad) => { if (!MARKEN.has(pfad)) MARKEN.set(pfad, createHash("sha256").update(readFileSync(new URL(pfad, ROOT))).digest("hex").slice(0, 10)); return `/${pfad}?v=${MARKEN.get(pfad)}`; };   // Muster (muster: true) kommen nie in den Neubau (20. Oktober 2026: «die Beispiel-Werke von der Seite Werke entfernen»)
const beitraege = ladeBeitraege();
const register = ladeRegister();
const musik = ladeVeroeffentlichungen();   // nur die mit "oeffentlich": true, neueste zuerst
const fotoMass = JSON.parse(readFileSync(new URL("src/b/fotos.json", ROOT), "utf8"));   // Masse der Vorlagen (tools/b-fotos.mjs)
const zeitText = (sek) => `${Math.floor(sek / 60)}:${String(Math.round(sek % 60)).padStart(2, "0")}`;
const omnaUebungen = ladeOmna();
const konstellationen = ladeKonstellationen();
const namen = ladePersonen();
let jev = null;
try {
  const j = JSON.parse(readFileSync(new URL("src/b/jev.json", ROOT), "utf8"));
  if (j.pruefsumme === pruefsumme(ladeZettel("de"), orma)) jev = j; else console.warn("jev.json passt nicht zur Prüfsumme – Fäden ohne jev (tools/build-b-jev.mjs neu laufen lassen)");
} catch { console.warn("kein src/b/jev.json – Fäden ohne jev"); }
const beste = (p, n = 1) => Object.entries(p || {}).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, w]) => ({ k, w }));
const jevZettel = (n) => jev?.zettel?.[n] || {};

// das Signet: die Re-entry-Schlaufe der Videos (r = b + a·cos t) mit dem Punkt
const signetPfad = (() => {
  const LA = 1, LB = 0.45, LK = 1.2, LOFF = -0.84, N = 120;
  const pts = Array.from({ length: N + 1 }, (_, i) => { const t = (i / N) * Math.PI * 2, r = LB + LA * Math.cos(t); return [LK * r * Math.cos(t) + LOFF, LK * r * Math.sin(t)]; });
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2, sp = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const m = 22 / sp;
  const bild = ([x, y]) => [(17 + (x - mx) * m).toFixed(2), (12 + (y - my) * m).toFixed(2)];
  const d = pts.map((p, i) => (i ? "L" : "M") + bild(p).join(" ")).join("") + "Z";
  const punkt = bild(pts[Math.round(N * 0.42)]);
  return { d, punkt };
})();
// der Punkt läuft die Schlaufe entlang (SMIL; startet nur ohne «weniger Bewegung», b.js ruft beginElement): die Bahn relativ zum Punkt
const SIGNET_BAHN = signetPfad.d.replace(/([ML])([\d.]+) ([\d.]+)/g, (m, b, x, y) => `${b}${(+x - signetPfad.punkt[0]).toFixed(2)} ${(+y - signetPfad.punkt[1]).toFixed(2)}`);
// Schalter hell/dunkel im Kopf (8. Dezember 2026): ein Kreis, halb gefüllt; src/b/thema.js schaltet und merkt sich die Wahl.
// Seit 10. Dezember 2026 ist hell der Standard (Christian: «bitte die helle version der website als default»): die Seiten kommen mit
// data-theme="light", hellem theme-color und den dunklen Bildquellen auf media="not all"; thema.js nimmt das nur bei gespeichertem «dunkel» zurück.
const THEMA_KNOPF = (T) => `<button class="thema" type="button" aria-pressed="true" aria-label="${T.thema}" title="${T.thema}"><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="6.3"/><path d="M8 1.7a6.3 6.3 0 0 1 0 12.6z"/></svg></button>`;
const SIGNET = `<svg viewBox="0 0 34 24" aria-hidden="true" focusable="false"><path class="schlaufe" d="${signetPfad.d}"/><circle class="punkt" cx="${signetPfad.punkt[0]}" cy="${signetPfad.punkt[1]}" r="2.2"><animateMotion class="lauf" begin="indefinite" dur="16s" repeatCount="indefinite" path="${SIGNET_BAHN}"/></circle></svg>`;
const ICON = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 24"><path d="${signetPfad.d}" fill="none" stroke="#000" stroke-width="1.8"/><circle cx="${signetPfad.punkt[0]}" cy="${signetPfad.punkt[1]}" r="2.6" fill="#1d3fd6"/></svg>`)}`;

// weiche Trennstellen für die Zellen des Felds (Chromium ohne Wörterbuch trennt sonst nicht; die Stellen nach Duden)
const TRENNUNG = { Beobachter: "Beob&shy;achter", Verspätung: "Ver&shy;spätung", Gedächtnis: "Ge&shy;dächtnis", Erinnerung: "Erin&shy;nerung", Vergessen: "Ver&shy;gessen", Geschichte: "Ge&shy;schichte", Erwartung: "Erwar&shy;tung", Verantwortung: "Verant&shy;wortung", Anerkennung: "Aner&shy;kennung", Berührung: "Berüh&shy;rung", Irritation: "Irri&shy;tation", Wahrnehmung: "Wahr&shy;nehmung", Übersetzung: "Über&shy;setzung", Koppelung: "Koppe&shy;lung", Ausstellung: "Aus&shy;stellung", Information: "Infor&shy;mation", Wahrscheinlichkeit: "Wahrschein&shy;lichkeit", Anschluss: "An&shy;schluss", Publikum: "Publi&shy;kum", Algorithmus: "Algo&shy;rithmus", Empfehlung: "Empfeh&shy;lung", Plattform: "Platt&shy;form", Identität: "Iden&shy;tität", Möglichkeit: "Möglich&shy;keit", Kontingenz: "Kontin&shy;genz", Unterbrechung: "Unter&shy;brechung", 
  // Englisch (22. Oktober 2026, Rückmeldung: «bei der englischen Fassung des Zettelkastens passen einige Begriffe nicht in die Felder» – The Connection,
  // Remembering, Forgetting, The Algorithm, The Recommendation liefen hinaus): eine Stelle je Wort, zwei nur bei den längsten
  Responsibility: "Respon&shy;sibility", Recognition: "Recog&shy;nition", Interruption: "Inter&shy;ruption", Probability: "Proba&shy;bility",
  Recommendation: "Recom&shy;menda&shy;tion", Contingency: "Contin&shy;gency", Possibility: "Possi&shy;bility", Translation: "Trans&shy;lation",
  Perception: "Percep&shy;tion", Expectation: "Expec&shy;tation", Exhibition: "Exhi&shy;bition", Connection: "Connec&shy;tion", Remembering: "Remem&shy;bering",
  Forgetting: "Forget&shy;ting", Algorithm: "Algo&shy;rithm", Observer: "Obser&shy;ver", Boundary: "Bound&shy;ary", Audience: "Audi&shy;ence", Material: "Mate&shy;rial",
  Identity: "Iden&shy;tity", Coupling: "Cou&shy;pling", Platform: "Plat&shy;form" };
// das letzte Wort als Ganzes auf die nächste Zeile (sonst trennte der Browser «The Ad-dress», «Die Ver-spätung», obwohl das Wort auf der eigenen
// Zeile Platz hätte); nur wenn es auch dort zu lang ist, gilt die Trennstelle; Wörter ab 11 und ab 14 Zeichen etwas kleiner (b.css: .feld a .t .w)
const weich = (titel) => esc(titel).replace(/\S+$/, (w) => `<span class="w${w.length >= 14 ? " sehr-lang" : w.length >= 11 ? " lang" : ""}">${TRENNUNG[w] || w}</span>`);

/** Das Signet in Bewegung (tools/b-app-bilder.mjs schreibt das Ruhebild; b/tafeln-leben.js lässt es leben) */
const SIGNET_TAFEL = `<figure class="tafel-lebt signet-tafel" data-tafel="signet"><picture><source srcset="/b/bilder/signet/signet-dunkel.svg" media="not all"><img src="/b/bilder/signet/signet.svg" alt="Das Signet von ornament.cloud, gezeichnet: die Re-entry-Schlaufe mit dem Punkt, der sie abläuft" width="1200" height="1200"></picture></figure>`;
/** Das Bild einer App: die gezeichnete Tafel (tools/b-app-bilder.mjs), hell oder dunkel nach dem Modus des Geräts */
/** Bild-Apps, deren Kachel einen Ausschnitt aus dem Beispielfilm zeigt (b/bilder/apps/filme/<slug>.mp4 und .jpg) */
const KACHEL_FILME = new Set(["the-fictory", "phorma-i", "phorma-ii", "phorma-iii"]);
function appBild(a, extra = "") {
  return `<picture><source srcset="/${attr(a.bildDunkel)}" media="not all"><img src="/${attr(a.bild)}" alt="${attr(a.bildAlt)}" width="1200" height="1200"${extra}></picture>`;
}

const sitemapSeiten = [];   // b/… und b/en/… für die Sitemap
const kachelSeiten = { de: [], en: [], zh: [] };    // je Sprache: die Vorschaukarten liegen unter b/kacheln/ und b/en/kacheln/ (tools/b-kacheln.mjs)

/* ========== Eine Sprache ========== */
function bau(sprache) {
  const T = UI[sprache], I = INHALT[sprache];
  const { SEITE, APPS, RASTER, ANGEBOTE, PRODUKTE, UEBER, ZEIGEN, ZEIGEN_FILM, DENKEN, WERKZEUGE, WELT, THEORIE, MUSTER } = I;
  const B = T.praefix;                                   // Adresse der Seiten: "/" oder "/en/" (bis 16. November 2026 "/b/" und "/b/en/")
  const D = `/${T.ordner}`;                              // Ort der Dateien: "/b/" oder "/b/en/" (Vorschaukarten); .htaccess liefert die Seiten von dort aus
  const AUS = new URL(T.ordner, ROOT);
  const kasten = ladeZettelkasten(sprache);
  const zettel = ladeZettel(sprache);
  const istDe = sprache === "de", istZh = sprache === "zh";

  /** umgekehrt: die Zettel, die zu einem Stück am besten passen */
  const zettelZu = (art, slug, n = 3) => zettel.map((z) => ({ z, w: jevZettel(z.number)[art]?.[slug] || 0 })).filter((x) => x.w > 0).sort((a, b) => b.w - a.w).slice(0, n).map((x) => x.z);

  // Resonanzen: Zettel, die dieselbe Person nennen (die Zitate sind in beiden Sprachen gleich)
  const personen = new Map();
  for (const z of zettel) for (const r of z.references) { const p = personAus(r.citation); (personen.get(p) || personen.set(p, []).get(p)).push(z.number); }
  const resonanz = (z) => {
    const treffer = new Map();
    for (const r of z.references) { const p = personAus(r.citation); for (const n of personen.get(p) || []) if (n !== z.number) (treffer.get(n) || treffer.set(n, []).get(n)).push(p); }
    return [...treffer.entries()].sort((a, b) => b[1].length - a[1].length || a[0] - b[0]).map(([n, p]) => ({ z: zettel[n - 1], personen: p }));
  };
  const allePaare = [];
  for (const z of zettel) for (const r of resonanz(z)) if (r.z.number > z.number) allePaare.push([z.number, r.z.number, r.personen.length]);
  allePaare.sort((a, b) => b[2] - a[2] || a[0] - b[0]);
  // für die Startseite: die stärksten Paare, aber jede Zelle höchstens zweimal, damit das Ornament das ganze Feld erreicht
  const startPaare = [];
  const zaehl = new Map();
  for (const [a, b] of allePaare) { if ((zaehl.get(a) || 0) >= 2 || (zaehl.get(b) || 0) >= 2) continue; startPaare.push([a, b]); zaehl.set(a, (zaehl.get(a) || 0) + 1); zaehl.set(b, (zaehl.get(b) || 0) + 1); if (startPaare.length >= 18) break; }
  // für die Übersicht der Zettel: jede Zelle höchstens dreimal, sonst wird das Feld ein Spinnennetz
  const indexPaare = [];
  { const z = new Map(); for (const [a, b] of allePaare) { if ((z.get(a) || 0) >= 3 || (z.get(b) || 0) >= 3) continue; indexPaare.push([a, b]); z.set(a, (z.get(a) || 0) + 1); z.set(b, (z.get(b) || 0) + 1); } }

  const appVon = (slug) => APPS.find((a) => a.slug === slug);
  const rasterVon = (slug) => RASTER.find((r) => r.slug === slug);
  const angebotVon = (slug) => ANGEBOTE.find((a) => a.slug === slug);
  const ormaVon = (id) => orma.find((k) => k.id === id);

  /* ---------- Bausteine ---------- */
  /** Das kleine Feld (7 × 7 Punkte) führt zurück zum grossen (20. Oktober 2026, Wunsch: «der Klick auf dieses Symbol [soll] wieder zum grossen Zettelkasten-Raster zurückführen») */
  function feldchen(n, nah = []) {
    const titel = T.feldchen(n);
    return `<a class="feldchen" href="${B}zettel/${n ? "#feld" : ""}" aria-label="${attr(titel)}" title="${attr(titel)}">${zettel.map((z) => `<i${z.number === n ? ' class="hier"' : nah.includes(z.number) ? ' class="nah"' : ""}></i>`).join("")}</a>`;
  }
  /** die Anleitung zum Feld: mit Zeiger «fahre über», ohne Zeiger (Telefon) «tippe an, noch einmal öffnet» – b.css blendet je nach (hover) ein */
  const feldHinweis = T.feldHinweis;

  /** Das Feld 7 × 7 als Links; Zeilen sind die Zyklen */
  function feld({ gross = false, klein = false, aktuell = null, paare = startPaare, still = false } = {}) {
    return `<div class="feld-rahmen" data-faeden="${attr(JSON.stringify(paare))}"${still ? " data-still" : ""}>
  <nav class="feld${gross ? " gross" : ""}${klein ? " klein" : ""}" aria-label="${attr(T.feldAria)}">${zettel.map((z) => `<a href="${B}zettel/${z.slug}/" data-n="${z.number}"${z.number === aktuell ? ' aria-current="page"' : ""} title="${attr(z.title)}"><span class="n">${z.number}</span><span class="t">${weich(z.title)}</span></a>`).join("")}</nav>
  <svg class="feld-faeden" aria-hidden="true" focusable="false"></svg>
  <div class="feld-zeile" aria-hidden="true">${kasten.movement.map((m) => `<span>${esc(m)}</span>`).join("")}</div>
</div>`;
  }

  function faeden(liste, { wie } = {}) {
    const eintraege = liste.filter(Boolean);
    if (!eintraege.length) return "";
    return `<section class="faeden" aria-labelledby="faeden-titel"><div class="spalte">
  <h2 id="faeden-titel">${esc(T.faeden)}</h2>
  <p class="wie">${esc(wie || T.faedenWie(jev))}</p>
  <ul>${eintraege.map((f) => `<li><a href="${attr(f.href)}"><span class="art">${zeichen(f.artId)}${esc(T.art[f.artId])}</span><span class="was">${esc(f.was)}${f.klein ? `<small${f.deutsch && !istDe ? ' lang="de"' : ""}>${esc(f.klein)}</small>` : ""}</span></a></li>`).join("")}</ul>
</div></section>`;
  }

  const fZettel = (z, klein) => ({ artId: "zettel", href: `${B}zettel/${z.slug}/`, was: `${z.number} · ${z.title}`, klein: klein ?? z.bottom_line });
  const fApp = (a) => a && { artId: "app", href: `${B}apps/${a.slug}/`, was: a.name, klein: a.kurz };
  const fRaster = (r) => RASTER_OEFFENTLICH && r && { artId: "raster", href: `${B}raster/${r.slug}/`, was: r.name, klein: r.kurz };
  // «Produkte» öffnet in den Angebotslisten zuerst die Prints-Seite (22. November 2026, Christian); sie ist deutsch, englisch bleibt die Leistung
  const angebotZiel = (a) => istDe && a.slug === "produkte" ? "/references/webdesign/prints/?von=angebot" : `${B}angebot/${a.slug}/`;
  const fAngebot = (a) => a && { artId: "angebot", href: `${B}angebot/${a.slug}/`, was: a.name, klein: a.kurz };
  const fOrma = (k) => k && { artId: "konstellation", href: `/portfolio/nebeneinander-nacheinander/?pair=${k.id}`, was: `${k.kuenstler} × ${k.theoretiker}${T.konstellationDeutsch}`, klein: k.frage, deutsch: true };

  /** Eine App als Kachel: immer quadratisch. Seit 30. Oktober 2026 lebt das Bild («diese App-Bilder etwas sehr langweilig»): die Bild-Apps zeigen
   *  10 Sekunden aus ihrem Beispielfilm (b/bilder/apps/filme/, quadratisch, stumm; PHORMA III die Traube, Wunsch vom selben Tag, tools/phorma-beispiele.mjs), die übrigen ihre Tafel in Bewegung
   *  (b/tafeln-leben.js spielt beides nur, solange es im Bild ist, nie bei reduzierter Bewegung) */
  function appKachel(a) {
    const bild = KACHEL_FILME.has(a.slug)
      ? `<span class="bild quadrat"><video class="kachel-film" muted loop playsinline preload="none" poster="${attr(mitMarke(`b/bilder/apps/filme/${a.slug}.jpg`))}" width="480" height="480" aria-label="${attr(a.bildAlt)}"><source src="${attr(mitMarke(`b/bilder/apps/filme/${a.slug}.mp4`))}" type="video/mp4"></video></span>`
      : `<span class="bild quadrat kachel-lebt" data-tafel="${attr(a.slug)}">${appBild(a, ' loading="lazy"')}</span>`;
    return `<a class="stueck" href="${B}apps/${a.slug}/">${bild}<h3>${zeichen(a.zeichen)}${esc(a.name)}</h3><p>${esc(a.kurz)}</p></a>`;
  }

  /** ein Beispielvideo mit Versionsmarke an Film und Poster */
  const video = (b) => `<video controls muted loop playsinline preload="metadata" poster="${attr(mitMarke(b.bild))}" width="${b.mass?.[0] || 1080}" height="${b.mass?.[1] || 1350}">${b.webm ? `<source src="${attr(mitMarke(b.webm))}" type="video/webm">` : ""}<source src="${attr(mitMarke(b.datei))}" type="video/mp4"></video>`;

  /** Beispiele: was aus einer App herauskommt (Bildpaar vorher/nachher, Video, Texte aus ORNA, ORMA und OMNA COLOR – auf Englisch als «texte» übersetzt im Inhalt) */
  function beispiele(a, { kurz = false } = {}) {
    const b = a.beispiele; if (!b) return "";
    if (Array.isArray(b)) {
      // mehrere Stücke: die Filme nebeneinander in einer Reihe, dann das Bildpaar; kurz (Galerie): nur das erste
      if (kurz) return beispiele({ ...a, beispiele: b[0] }, { kurz });
      const teile = []; let filme = [];
      const reihe = () => { if (filme.length) teile.push(filme.length > 1 ? `<div class="filme">${filme.join("")}</div>` : filme[0]); filme = []; };
      for (const x of b) { const s = beispiele({ ...a, beispiele: x }); if (x.art === "video") filme.push(s); else { reihe(); teile.push(s); } }
      reihe();
      return teile.join("");
    }
    if (b.art === "paar") return `<figure class="paar"><span class="bild"><img src="/${attr(b.vorher)}" alt="${attr(T.vorher)}" loading="lazy"></span><span class="pfeil" aria-hidden="true"></span><span class="bild"><img src="/${attr(b.nachher)}" alt="${attr(T.nachher + a.name)}" loading="lazy"></span><figcaption>${esc(b.text)}</figcaption></figure>`;
    if (b.art === "video") return `<figure class="beispiel-video${(b.mass?.[0] || 0) > (b.mass?.[1] || 1) ? " quer" : ""}">${video(b)}<figcaption>${esc(b.text)}</figcaption></figure>`;
    if (b.art === "orna") return `<div class="beispiel-texte">${b.ids.slice(0, kurz ? 1 : 3).map((id) => { const k = konstellationen.find((x) => x.id === id); return k ? `<article class="konstellation"><h3>${esc(namen[k.artistId])} × ${esc(namen[k.theoristId])}</h3><p>${esc(k.text)}</p><p class="frage">${esc(k.question)}</p><p class="klein"><a href="/portfolio/nebeneinander-nacheinander/?pair=${attr(k.id)}">${esc(T.imRad)}</a></p></article>` : ""; }).join("")}</div>`;
    if (b.art === "orma") { const k = ormaVon(b.id); if (!k) return ""; return `<div class="beispiel-texte eins"><article class="konstellation"><h3>${esc(k.kuenstler)} × ${esc(k.theoretiker)}</h3><p class="klein">${esc(T.einstieg)}</p><p>${esc(k.einstieg)}</p><p class="klein">${esc(T.auftraege)}</p><ul class="auftraege">${Object.entries(k.auftraege).map(([n, t]) => `<li><span class="klein">${esc(n)}</span><span>${esc(t)}</span></li>`).join("")}</ul><p class="frage">${esc(k.frage)}</p></article></div>`; }
    if (b.art === "omna") return `<div class="beispiel-texte">${b.ids.slice(0, kurz ? 1 : 3).map((id) => { const u = omnaUebungen.find((x) => x.id === id); return u ? `<article class="uebung"><p class="klein">${esc(u.t)} · ${u.d} ${esc(T.minuten)}</p><h3>${esc(u.n)}</h3><ol>${u.a.map((t) => `<li>${esc(t)}</li>`).join("")}</ol><p class="klein">${esc(T.material)}${esc(u.m)}</p><p class="frage">${esc(u.f)}</p></article>` : ""; }).join("")}</div>`;
    if (b.art === "texte") return `<div class="beispiel-texte${b.eins ? " eins" : ""}">${b.stuecke.slice(0, kurz ? 1 : 3).map((s) => `<article class="${s.nummeriert ? "uebung" : "konstellation"}">${s.klein && s.nummeriert ? `<p class="klein">${esc(s.klein)}</p>` : ""}<h3>${esc(s.titel)}</h3>${s.klein && !s.nummeriert ? `<p class="klein">${esc(s.klein)}</p>` : ""}${s.text ? `<p>${esc(s.text)}</p>` : ""}${s.listeTitel ? `<p class="klein">${esc(s.listeTitel)}</p>` : ""}${s.liste ? (s.nummeriert ? `<ol>${s.liste.map(([, t]) => `<li>${esc(t)}</li>`).join("")}</ol>` : `<ul class="auftraege">${s.liste.map(([n, t]) => `<li><span class="klein">${esc(n)}</span><span>${esc(t)}</span></li>`).join("")}</ul>`) : ""}${s.nach ? `<p class="klein">${esc(s.nach)}</p>` : ""}${s.frage ? `<p class="frage">${esc(s.frage)}</p>` : ""}${s.link ? `<p class="klein"><a href="/${attr(s.link)}">${esc(s.linkText)}</a></p>` : ""}</article>`).join("")}</div>`;
    return "";
  }

  function teilen({ pfad, titel, text, karte }) {
    return `<div class="teilen">
  <button class="knopf teilen-knopf" type="button" data-url="${attr(BASIS + B + pfad)}" data-titel="${attr(titel)}" data-text="${attr(text || "")}">${esc(T.teilen)}</button>
  ${karte ? `<a class="knopf still" href="${D}kacheln/${karte}" download>${esc(T.karte)}</a>` : ""}
  <span class="klein">${esc(T.vorschau)}</span>
</div>`;
  }

  /** der Schalter d · e neben dem Signet: dieselbe Seite in der anderen Sprache (die Werkstatt gibt es nur deutsch) */
  const sprachwahl = (pfad, nurDe = false) => `<nav class="sprache" aria-label="${attr(T.sprache.aria)}"><a href="/${pfad}" lang="de" hreflang="de" title="${T.sprache.de}"${istDe ? ' aria-current="true"' : ""}>d</a>${nurDe ? "" : `<a href="/en/${pfad}" lang="en" hreflang="en" title="${T.sprache.en}"${sprache === "en" ? ' aria-current="true"' : ""}>e</a>`}${nurDe || !hatZh(pfad) ? "" : `<a class="zh" href="/zh/${pfad}" lang="zh-Hans" hreflang="zh-Hans" title="中文"${istZh ? ' aria-current="true"' : ""}>中</a>`}</nav>`;

  /** Eine ganze Seite */
  const mitReels = istDe && REELS.length > 0, haupt = mitReels ? [...HAUPT, "reels/"] : HAUPT;
  function seite({ pfad, titel, beschreibung, body, aktiv, noindex = false, jsonld = [], typ = "website", bild, bildAlt, kopfTitel, module = [], nurDe = false, kopfMehr = "", skripte = [], zaehlen = true }) {
    const url = `${BASIS}${B}${pfad}`;
    const k = `${D}kacheln/${kachelName(pfad)}.png`;
    const og = bild || `${BASIS}${k}`;
    const ld = [{ "@context": "https://schema.org", "@type": "WebSite", name: "ornament.cloud", url: `${BASIS}${B}`, inLanguage: T.inLanguage, author: { "@type": "Person", name: SEITE.person.name } }, ...jsonld];
    return `<!DOCTYPE html>
<html lang="${T.lang}" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(kopfTitel || (pfad ? `${titel} – ornament.cloud` : T.kopfTitelStart))}</title>
  <meta name="description" content="${attr(beschreibung)}">
  ${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${attr(url)}">`}${kopfMehr ? `\n  ${kopfMehr}` : ""}
  ${noindex || nurDe ? "" : `<link rel="alternate" hreflang="de" href="${BASIS}/${pfad}">\n  <link rel="alternate" hreflang="en" href="${BASIS}/en/${pfad}">\n${hatZh(pfad) ? `  <link rel="alternate" hreflang="zh-Hans" href="${BASIS}/zh/${pfad}">\n` : ""}  <link rel="alternate" hreflang="x-default" href="${BASIS}/${pfad}">`}
  <meta name="author" content="${attr(SEITE.person.name)}">
  <meta name="theme-color" content="#e9e2f7">
  <link rel="icon" href="${ICON}">
  <!-- Vorschaukarte beim Teilen (Open Graph, X); Bild: tools/b-kacheln.mjs -->
  <meta property="og:type" content="${typ}">
  <meta property="og:site_name" content="ornament.cloud">
  <meta property="og:locale" content="${T.ogLocale}">
  <meta property="og:url" content="${attr(url)}">
  <meta property="og:title" content="${attr(titel)}">
  <meta property="og:description" content="${attr(beschreibung)}">
  <meta property="og:image" content="${attr(og)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${attr(bildAlt || `${titel} – ornament.cloud`)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${attr(titel)}">
  <meta name="twitter:description" content="${attr(beschreibung)}">
  <meta name="twitter:image" content="${attr(og)}">
  <link rel="alternate" type="application/rss+xml" title="${attr(T.feedTitel)}" href="/feed.xml">
  <link rel="preload" href="/vendor/fonts/instrument-sans-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/vendor/fonts/newsreader-italic-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/vendor/fonts/fonts.css">
  <link rel="stylesheet" href="/b/b.css?v=${V}">
  <script src="/b/thema.js?v=${V}"></script>
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
</head>
<body${aktiv ? ` data-bereich="${aktiv.replace(/\/$/, "")}"` : ""}>
  <a class="sprung" href="#inhalt">${esc(T.sprung)}</a>
  <header class="kopf">
    <div class="spalte">
      <div class="marke"><a class="signet" href="${B}"${pfad === "" ? ' aria-current="page"' : ""}>${SIGNET}<span>ornament.cloud</span></a>${sprachwahl(pfad, nurDe)}${THEMA_KNOPF(T)}</div>
      <nav class="hauptnav" aria-label="${attr(T.hauptnav)}"${mitReels ? ' data-punkte="5"' : ""}>${haupt.map((p) => `<a href="${B}${p}"${aktiv === p ? ' aria-current="page"' : ""}>${T.nav[p]}</a>`).join("")}${UNTER_UEBER.length > 1 ? `<details class="beta ueber"><summary${UNTER_UEBER.includes(aktiv) ? ' class="aktiv"' : ""}>${T.nav["ueber/"]}</summary><span class="beta-liste">${UNTER_UEBER.map((p) => `<a href="${B}${p}"${aktiv === p ? ' aria-current="page"' : ""}>${T.nav[p]}</a>`).join("")}</span></details>` : `<a href="${B}ueber/"${aktiv === "ueber/" ? ' aria-current="page"' : ""}>${T.nav["ueber/"]}</a>`}</nav>
    </div>
  </header>
  <main id="inhalt">
${body}
  </main>
  <footer class="fuss">
    <div class="spalte">
      ${feldchen(0)}
      <p class="zeile"><span>${esc(SEITE.person.name)}, ${esc(SEITE.person.ort)}</span><a href="mailto:${SEITE.person.mail}">${SEITE.person.mail}</a></p>
      <p class="zeile"><a href="${B}ueber/">${esc(T.fuss.ueber)}</a><a href="${B}sehen/">${esc(T.nav["sehen/"])}</a><a href="${B}hoeren/">${esc(T.fuss.hoeren)}</a><a href="${B}atelier/">${esc(T.fuss.atelier)}</a><a href="/impressum/">${esc(T.fuss.impressum)}</a><a href="/?bisher">${esc(T.fuss.bisher)}</a><a href="/feed.xml">${esc(T.fuss.feed)}</a></p>
      <p class="zeile"><span>${esc(T.fuss.ohne)}</span></p>
    </div>
  </footer>

  <script type="module" src="/b/b.js?v=${V}"></script>${module.map((m) => `\n  <script type="module" src="/b/${m}?v=${V}"></script>`).join("")}${skripte.map((src) => `\n  <script type="module" src="${src}"></script>`).join("")}
${zaehlen ? '  <script data-goatcounter="https://ornament-cloud.goatcounter.com/count" async src="/vendor/goatcounter/count.js"></script>' : ""}
</body>
</html>
`;
  }

  function schreibe(pfad, html) {
    if (istZh) {
      if (!hatZh(pfad)) return false;
      // Links auf Seiten ohne chinesische Fassung führen auf die englische
      html = html.replace(/href="\/zh\/([^"#?]*)/g, (m, p) => hatZh(p) ? m : `href="/en/${p}`);
    }
    const dir = new URL(pfad, AUS);
    mkdirSync(dir, { recursive: true });
    writeFileSync(new URL("index.html", dir), html);
    return true;
  }

  function veroeffentliche(opts) {
    if (istZh && !hatZh(opts.pfad)) return;
    schreibe(opts.pfad, seite(opts));
    if (!opts.noindex) { sitemapSeiten.push(`${B.slice(1)}${opts.pfad}`); kachelSeiten[sprache].push(opts.pfad); }
  }

  /* ---------- Die Bühne: eine Web-Anwendung in der neuen Seite (20. Oktober 2026, Wunsch: «Wenn ich bei den Apps die Webanwendung öffne, lande ich immer noch
     auf der alten Seite. Diese Webanwendung in der neuen Seite darstellen. Nur die downloadbare App noch in der alten Fassung belassen.») ----------
     Eine Seite unter /b/apps/<app>/oeffnen/ mit der Leiste des Neubaus (Signet, Name, Vollbild, eigener Tab, zurück) und der Anwendung im Rahmen;
     die Anwendung blendet mit ?b=1 ihre alte Navigation aus (Skript und Stil im Kopf ihrer Seite). noindex, nicht in der Sitemap; die App-Seite bleibt kanonisch. */
  function buehne({ pfad, name, ziel, zurueck }) {
    const html = `<!DOCTYPE html>
<html lang="${T.lang}" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(name)} – ornament.cloud</title>
  <meta name="robots" content="noindex">
  <link rel="canonical" href="${BASIS}${B}${zurueck}">
  <meta name="theme-color" content="#e9e2f7">
  <link rel="icon" href="${ICON}">
  <link rel="stylesheet" href="/vendor/fonts/fonts.css">
  <link rel="stylesheet" href="/b/b.css?v=${V}">
  <script src="/b/thema.js?v=${V}"></script>
</head>
<body class="buehne-seite">
  <div class="app-leiste">
    <span class="app-name"><a class="signet" href="${B}" title="ornament.cloud">${SIGNET}</a><b>${esc(name)}</b></span>
    <span class="app-knoepfe">
      <button type="button" class="vollbild" title="${attr(T.buehne.vollbild)}">${zeichen("vollbild")}<span>${esc(T.buehne.vollbild)}</span></button>
      <a class="tab" href="/${attr(ziel)}?sprache=${sprache}" target="_blank" rel="noopener" title="${attr(T.buehne.tabTitel)}">${zeichen("tab")}<span>${esc(T.buehne.tab)}</span></a>
      <a class="zurueck" href="${B}${zurueck}" title="${attr(T.buehne.zurueckTitel)}">${zeichen("schliessen")}<span>${esc(T.buehne.zurueck)}</span></a>
    </span>
  </div>
  <iframe class="app-rahmen" src="/${attr(ziel)}?b=1&amp;sprache=${sprache}" title="${attr(name)}" allow="fullscreen; autoplay; microphone; camera; display-capture; clipboard-write" allowfullscreen loading="eager"></iframe>
  <script type="module" src="/b/b.js?v=${V}"></script>
</body>
</html>
`;
    schreibe(pfad, html);
  }

  function personLd() {
    return { "@context": "https://schema.org", "@type": "Person", name: SEITE.person.name, url: `${BASIS}${B}ueber/`, email: `mailto:${SEITE.person.mail}`,
      ...(SEITE.person.telefon ? { telephone: SEITE.person.telefon.replace(/\s+/g, "") } : {}), ...(SEITE.person.instagram ? { sameAs: [`https://www.instagram.com/${SEITE.person.instagram.replace(/^@/, "")}/`] } : {}),
      address: { "@type": "PostalAddress", streetAddress: SEITE.person.strasse, postalCode: "5466", addressLocality: "Kaiserstuhl", addressRegion: "AG", addressCountry: "CH" },
      jobTitle: T.person.jobTitle, knowsAbout: T.person.knowsAbout,
      alumniOf: [{ "@type": "CollegeOrUniversity", name: "Universität Zürich" }, { "@type": "CollegeOrUniversity", name: "Fachhochschule für Soziale Arbeit St. Gallen" }, { "@type": "EducationalOrganization", name: "iac Zürich" }], makesOffer: ANGEBOTE.map((a) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: a.name, url: `${BASIS}${B}angebot/${a.slug}/` } })) };
  }

  function beitrag(e) {
    const platt = { x: "X", facebook: "Facebook", instagram: "Instagram" }[e.plattform] || e.plattform;
    const datum = new Date(e.veroeffentlicht).toLocaleDateString(T.locale, { day: "numeric", month: "long", year: "numeric" });
    return `<article class="beitrag"${istDe ? "" : ' lang="de"'}>
  <p class="wer"${istDe ? "" : ` lang="${T.lang}"`}>${e.autor.avatar ? `<img src="/social-media/${attr(e.autor.avatar)}" alt="" width="28" height="28" loading="lazy">` : ""}<span>${esc(e.autor.name)}</span><span>${platt}, ${datum}</span></p>
  <p class="text">${esc(e.text)}</p>
  <p class="klein"${istDe ? "" : ` lang="${T.lang}"`}><a href="/social-media/${attr(e.id)}/">${esc(T.beitragLink)}</a></p>
</article>`;
  }

  /** Fotografien (seit 13. November 2026, src/b/fotos.mjs): eine Galerie in Spalten, jedes Bild im eigenen Seitenverhältnis; ein Tipp öffnet die grosse Fassung in einer Ansicht auf derselben Seite (b.js: «Bildansicht»; ohne Skript in einem neuen Fenster).
   *  Bildzeilen gibt es seit 13. November 2026 nur noch für die Angabe «Für die Kaiserbühne» (Christian: «die bildunterschriften bei den fotos sind nichtssagend bitte weg»).
   *  «quadrat» schneidet für die Reihe auf der Startseite auf ein Quadrat zu und führt auf die Galerie statt aufs Bild. */
  function fotoGalerie(liste, { quadrat = false, ohneZeile = false } = {}) {
    return `<div class="fotos${quadrat ? " fotos-reihe" : ""}">${liste.map((f) => {
      const [b, h] = fotoMass[f.slug], t = f.titel[sprache], k = 800 / Math.max(b, h);
      const bild = `<img src="${attr(mitMarke(`b/bilder/fotografie/${f.slug}-800.jpg`))}"${quadrat ? "" : ` srcset="${attr(mitMarke(`b/bilder/fotografie/${f.slug}-800.jpg`))} 800w, ${attr(mitMarke(`b/bilder/fotografie/${f.slug}-1600.jpg`))} 1600w" sizes="(max-width: 760px) 100vw, 360px"`} alt="${attr(f.alt[sprache])}" width="${Math.round(b * k)}" height="${Math.round(h * k)}" loading="lazy">`;
      return quadrat
        ? `<a class="foto" href="${B}sehen/#foto-${f.slug}" title="${attr(t)}">${bild}</a>`
        : `<figure class="foto" id="foto-${f.slug}"><a href="${attr(mitMarke(`b/bilder/fotografie/${f.slug}-1600.jpg`))}" target="_blank" rel="noopener" title="${attr(T.werke.fotoGross(t))}">${bild}</a>${!ohneZeile && f.fuer ? `<figcaption>${esc(f.fuer[sprache].replace(/^./, (c) => c.toUpperCase()))}</figcaption>` : ""}</figure>`;
    }).join("")}</div>`;
  }

  /** Der Film aus Animations (ZEIGEN_FILM): links der Film, rechts Name, Satz und Weg; auf der Startseite und auf «Sehen» */
  const schauFilm = (ebene = "h3") => `<a class="schau-film" href="${attr(ZEIGEN_FILM.ziel)}" target="_blank" rel="noopener">
      <span class="bild"><video class="kachel-film" muted loop playsinline preload="none" poster="${attr(mitMarke(ZEIGEN_FILM.bild))}" width="${ZEIGEN_FILM.mass[0]}" height="${ZEIGEN_FILM.mass[1]}" aria-label="${attr(ZEIGEN_FILM.bildAlt)}"><source src="${attr(mitMarke(ZEIGEN_FILM.film))}" type="video/mp4"></video></span>
      <span class="schau-film-text"><${ebene}>${esc(ZEIGEN_FILM.name)}</${ebene}><p>${esc(ZEIGEN_FILM.kurz)}</p><span class="weiter">${esc(ZEIGEN_FILM.weiter)} ↗</span></span>
    </a>`;

  /** Ein Schaubild mit Name, Satz und Weg: auf der Startseite (ZEIGEN) und als Referenz auf einer Leistung (schau). Bild 1280 × 800 aus tools/b-schaubilder.mjs */
  // Werkzeuge, Theorie und Atelier zeigen statt kleiner Bildschirmbilder ein Linienzeichen (8. Dezember 2026, Christian: «Diese vorschaukarten
  // können auch noch reduzierter und schöner werden», Wahl «Zeichen»). Die Referenzen der Leistungen behalten ihre Bilder: dort zeigen sie die Arbeit.
  const SCHAU_ZEICHEN = { world: "faecher", animations: "linie", "deleuze-start": "scherbe", composer: "hoeren", "drittes-rad": "rad", lab: "teile", theorie: "denken", zettelkasten: "zettel", muster: "raster" };
  const mitZeichen = (s) => (SCHAU_ZEICHEN[s.slug] ? { ...s, zeichen: SCHAU_ZEICHEN[s.slug] } : s);
  // Ohne Unterzeile unter dem Namen (8. Dezember 2026, Christian zu den Referenzen: «Keine Untertitel hier»); «von» und «jahr» bleiben in den Daten.
function schauStueck(s) {
    const aussen = /^https?:/.test(s.ziel || s.url || ""), ziel = s.url || (s.ziel.startsWith("/") ? s.ziel : `${B}${s.ziel}`);
    const neu = aussen || s.neuesFenster || s.url;
    return `<a class="schau-stueck" href="${attr(ziel)}"${neu ? ' target="_blank" rel="noopener"' : ""}>${s.zeichen ? `<span class="bild zeichen-feld">${zeichen(s.zeichen)}</span>` : `<span class="bild${s.ganz ? " ganz" : ""}">${s.film ? `<video class="kachel-film" muted loop playsinline preload="none" poster="${attr(mitMarke(s.bild))}" width="960" height="600" aria-label="${attr(s.bildAlt)}"><source src="${attr(mitMarke(s.film))}" type="video/mp4"></video>` : `<img src="${attr(mitMarke(s.bild))}" alt="${attr(s.bildAlt)}" width="${s.mass?.[0] || 1280}" height="${s.mass?.[1] || 800}" loading="lazy">`}</span>`}<h3>${esc(s.name)}</h3><p>${esc(s.kurz || s.text)}</p><span class="weiter">${esc(s.adresse || s.weiter)}${neu ? " ↗" : ""}</span></a>`;
  }

  /** Eine Musik-Veröffentlichung als Platte: Cover, Name, Titel, Art, Tracks mit Dauer, «Anhören» führt auf die Hörseite listen/<slug>/ (seit 13. November 2026) */
  function platte(v, { neu = false, ebene = "h3" } = {}) {
    const ziel = `/${v.pfad}`;
    return `<article class="platte" id="${attr(v.slug)}">
  <a class="platte-cover" href="${attr(ziel)}"><img src="${attr(mitMarke(`${v.pfad}${v.coverKlein || v.cover}`))}" alt="${attr(T.hoeren.cover(v))}" width="512" height="512" loading="lazy"></a>
  <div class="platte-text">
    <p class="gattung">${neu ? `<b class="neu">${esc(T.start.neu)}</b>` : ""}${esc([T.hoeren.art(v), T.start.tracks(v.tracks.length), T.start.minuten(v.minuten)].filter(Boolean).join(" · "))}</p>
    <${ebene} class="platte-titel"><span>${esc(v.anzeigename)}</span>${esc(v.titel)}</${ebene}>
    <ol class="platte-tracks">${v.tracks.map((t) => `<li><span>${esc(t.titel)}</span><span class="zeit">${zeitText(t.samples / v.abtastrate)}</span></li>`).join("")}</ol>
    <p class="knopfreihe"><a class="knopf voll" href="${attr(ziel)}">${zeichen("hoeren")}<span>${esc(T.start.anhoeren)}</span></a></p>
  </div>
</article>`;
  }

  /* ---------- Startseite ----------
     Seit 8. Dezember 2026 (Mittag) nach Entwurf A «Liste» (Christian: die Seite sei «eine sehr schlechte Referenz für Webdesign. Ein grosses Rumgescrolle,
     alles verschiedener Stil bei den Vorschaukarten»; aus drei Entwürfen wählte er A): ein Feld, die Schrift führt, ein Bild. Titel, ein Satz, ein Knopf;
     das Angebot als drei Zeilen; Theorie, Werkzeuge und Werke nebeneinander; zum Schluss «Eine Mail genügt.» Keine Screenshots als Karten, kein Film, keine
     Farbkapitel: am Desktop gut zwei Bildschirme statt sechs. Bilder nur aus Christians Kunst, immer im gleichen Passepartout (Klasse «pp»). */
  {
    const DREI = ANGEBOTE.filter((a) => ["webdesign", "vermittlung", "kuration"].includes(a.slug));
    const held = PRINTS.find((f) => f.slug === "print-linien"), [hb, hh] = fotoMass[held.slug];
    const bild = (slug) => attr(mitMarke(`b/bilder/fotografie/${slug}-800.jpg`));
    const vier = echteWerke.length
      ? echteWerke.slice(0, 4).map((w) => `<a class="pp" href="${B}werke/${w.slug}/"><img src="/art/bilder/${w.slug}-1-800.webp" alt="${attr(w.bilder[0].alt)}" loading="lazy" width="600" height="800"></a>`)
      : PRINTS.filter((f) => f !== held).slice(0, 4).map((f) => { const [b, h] = fotoMass[f.slug], k = 400 / Math.max(b, h); return `<a class="pp" href="${B}werke/" title="${attr(f.titel[sprache])}"><img src="${bild(f.slug)}" alt="${attr(f.alt[sprache])}" loading="lazy" width="${Math.round(b * k)}" height="${Math.round(h * k)}"></a>`; });
    // ornament.world stand vom 9. bis 10. Dezember 2026 hier zuoberst; seither auf «Theorie» (Christian: «Bitte die Theorie weg von den Werkzeugen, auf die Theorie seite»)
    const werkzeugNamen = [{ name: ZEIGEN_FILM.name, ziel: ZEIGEN_FILM.ziel }, ...WERKZEUGE];
    // Kontakt (8. Dezember 2026, Christian: «Denkst du "Gespräch vereinbaren" soll so prominent sein (ist ja erst ein mail)», Wort «Kontakt»; «Bei kontakt füge ich
    // dann auch noch Telefon und insta dazu»): oben eine ruhige Zeile mit Pfeillinie, die hierher führt; hier jeder Weg als Zeile. Leere Felder in SEITE.person erscheinen nicht.
    const { mail, telefon, instagram } = SEITE.person, insta = (instagram || "").replace(/^@/, "");
    const kanaele = [
      { art: T.start.kanaele.mail, wert: mail, href: `mailto:${mail}` },
      telefon && { art: T.start.kanaele.telefon, wert: telefon, href: `tel:${telefon.replace(/[^+0-9]/g, "")}` },
      insta && { art: T.start.kanaele.instagram, wert: `@${insta}`, href: `https://www.instagram.com/${insta}/`, extern: true },
    ].filter(Boolean);
    const body = `
<section class="a-held" aria-labelledby="einstieg-titel">
  <div class="spalte a-held-raster">
    <div class="a-held-text">
      <h1 class="a-titel" id="einstieg-titel">${esc(SEITE.titel)}</h1>
      <p class="a-kontakt"><a href="#kontakt">${esc(T.start.kontakt)}<span class="pfeillinie" aria-hidden="true"></span></a></p>
    </div>
    ${SIGNET_TAFEL.replace('class="tafel-lebt signet-tafel"', 'class="tafel-lebt signet-tafel a-bild a-signet"')}
  </div>
</section>

<section class="a-teil" id="beauftragen" aria-labelledby="beauftragen-titel">
  <div class="spalte">
    <h2 class="a-klein" id="beauftragen-titel">${esc(T.nav["angebot/"])}</h2>
    <ul class="a-zeilen">${DREI.map((a) => `<li><a href="${angebotZiel(a)}"><h3>${esc(T.start.namen[a.slug])}</h3><p>${esc(a.kurz)}</p><span class="weiter">${esc(T.start.briefing)}</span></a></li>`).join("")}</ul>
  </div>
</section>

<section class="a-teil a-daneben-teil" aria-label="${attr(WERKE_SICHTBAR ? T.start.danebenAria : T.start.danebenAriaOhneWerke)}">
  <div class="spalte a-daneben${WERKE_SICHTBAR ? "" : " zwei"}">
    <div id="theorie"><h2>${esc(T.start.theorie)}</h2><figure class="start-these"><blockquote><p>${esc(T.start.these)}</p></blockquote></figure><a class="weiter" href="${B}theorie/">${esc(T.start.zurTheorie)}</a></div>
    <div id="werkzeuge"><h2>${esc(T.start.werkzeuge)}</h2><ul class="a-namen">${werkzeugNamen.map((w) => `<li><a href="${attr(w.ziel)}" target="_blank" rel="noopener">${esc(w.name)}</a></li>`).join("")}</ul><a class="weiter" href="${B}apps/">${esc(T.start.alleWerkzeuge)}</a></div>
    ${WERKE_SICHTBAR ? `<div id="werke"><h2 id="werke-titel">${esc(T.start.werke)}</h2><div class="a-vier">${vier.join("")}</div><a class="weiter" href="${B}werke/">${esc(T.start.alleWerke)}</a></div>` : ""}
  </div>
</section>

<section class="a-teil a-schluss" id="kontakt" aria-labelledby="kontakt-titel">
  <div class="spalte a-schluss-raster">
    <h2 id="kontakt-titel">${esc(T.start.kontakt)}</h2>
    <div class="a-kontakt-liste">
      <ul class="a-kanaele">${kanaele.map((k) => `<li><a href="${attr(k.href)}"${k.extern ? ' target="_blank" rel="noopener"' : ""}><span class="art">${esc(k.art)}</span><span class="wert">${esc(k.wert)}</span></a></li>`).join("")}</ul>
      <a class="weiter" href="${B}ueber/">${esc(T.start.ueberPerson)}</a>
    </div>
  </div>
</section>`;
    veroeffentliche({ pfad: "", titel: "ornament.cloud", beschreibung: SEITE.beschreibung, body, module: ["tafeln-leben.js"], jsonld: [personLd()], bildAlt: T.start.bildAlt });
  }

  /* ---------- Sehen (seit 13. November 2026, Christian: «dass das sehen nicht dabei ist»): das Gegenstück zu «Hören». Seit dem Nachmittag desselben Tages («weg 1») nur noch
     fertige Bilder: der Film, Fotografie, Prints, Ansichten der Ausstellung. Alles zum Selbermachen steht unter «Apps», auch Das Dritte Rad. ---------- */
  {
    const body = `
<section class="stueck-kopf"><div class="spalte">
  <h1 class="titel">${esc(T.sehen.titel)}<small>${esc(T.sehen.small)}</small></h1>
</div></section>
<section class="abschnitt"><div class="spalte">
  ${schauFilm("h2")}
</div></section>
<section class="abschnitt" aria-labelledby="sehen-foto-titel"><div class="spalte">
  <div class="abschnitt-kopf"><h2 id="sehen-foto-titel">${zeichen("fotografie")}${esc(T.sehen.fotografie)}</h2><p>${esc(T.sehen.fotografieText)}</p><a class="weiter" href="${B}angebot/fotografie/">${esc(T.werke.fotoAuftrag)}</a></div>
  ${fotoGalerie(FOTOS)}
</div></section>
<section class="abschnitt" aria-labelledby="sehen-prints-titel"><div class="spalte">
  <div class="abschnitt-kopf"><h2 id="sehen-prints-titel">${zeichen("werke")}${esc(T.sehen.prints)}</h2><p>${esc(T.sehen.printsText)}</p>${WERKE_SICHTBAR ? `<a class="weiter" href="${B}werke/">${esc(T.start.alleWerke)}</a>` : ""}</div>
  ${fotoGalerie(PRINTS, { ohneZeile: true })}
</div></section>
<section class="abschnitt" aria-labelledby="sehen-ausstellung-titel"><div class="spalte">
  <div class="abschnitt-kopf"><h2 id="sehen-ausstellung-titel">${esc(T.sehen.ausstellung)}</h2><p>${esc(T.sehen.ausstellungText)}</p><a class="weiter" href="${B}angebot/kuration/">${esc(T.sehen.ausstellungWeiter)}</a></div>
  ${fotoGalerie(AUSSTELLUNG.slice(0, 6))}
</div></section>
<section class="spalte">${teilen({ pfad: "sehen/", titel: T.sehen.teilenTitel, text: T.sehen.teilenText })}</section>
${faeden([fZettel(zettel[25]), fZettel(zettel[29]), fAngebot(angebotVon("fotografie"))])}`;
    veroeffentliche({ pfad: "sehen/", aktiv: "sehen/", titel: T.sehen.seitenTitel, beschreibung: T.sehen.beschreibung, body, bildAlt: T.sehen.bildAlt, module: ["tafeln-leben.js"] });
  }

  /* ---------- Hören (seit 13. November 2026): die Musik, je Veröffentlichung eine Platte; die Hörseite selbst liegt unter listen/<slug>/ ---------- */
  {
    const body = `
<section class="stueck-kopf"><div class="spalte">
  <h1 class="titel">${esc(T.hoeren.titel)}<small>${esc(T.hoeren.small)}</small></h1>
</div></section>
<section class="abschnitt"><div class="spalte">
  ${musik.length ? musik.map((v) => platte(v, { ebene: "h2" })).join("") : `<p>${esc(T.hoeren.leer)}</p>`}
  ${musik.length ? `<p class="klein" style="margin-top:18px">${esc(T.hoeren.herunterladen)}</p>` : ""}
</div></section>
<section class="spalte">${teilen({ pfad: "hoeren/", titel: T.hoeren.teilenTitel, text: T.hoeren.teilenText })}</section>
${faeden([fApp(appVon("phorma-iii")), fZettel(zettel[32]), fZettel(zettel[28])])}`;
    veroeffentliche({ pfad: "hoeren/", aktiv: "hoeren/", titel: T.hoeren.seitenTitel, beschreibung: T.hoeren.beschreibung, body, bildAlt: T.hoeren.bildAlt, noindex: !musik.length,
      jsonld: musik.map((v) => ({ "@context": "https://schema.org", "@type": "MusicAlbum", name: v.titel, byArtist: { "@type": "MusicGroup", name: v.anzeigename }, numTracks: v.tracks.length, url: `${BASIS}/${v.pfad}`, image: `${BASIS}/${v.pfad}${v.cover}`, ...(v.datum ? { datePublished: v.datum } : {}),
        track: v.tracks.map((t, i) => ({ "@type": "MusicRecording", name: t.titel, position: i + 1, duration: `PT${Math.floor(t.samples / v.abtastrate / 60)}M${Math.round((t.samples / v.abtastrate) % 60)}S` })) })) });
  }

  /* ---------- Reels (27. Dezember 2026, nur deutsch): das neueste gross, darunter die übrigen je Zettel; der Film startet erst auf einen Tipp (reels.js) ---------- */
  if (mitReels) {
    const reel = (r, neu = false) => `<article class="reel${neu ? " neuestes" : ""}" id="${r.id}">
    <a class="reel-bild" href="${attr(r.film)}" aria-label="${attr(T.reels.abspielen(r.titel))}"><img src="${attr(mitMarke(`b/bilder/reels/${r.id}.jpg`))}" alt="${attr(r.bildAlt)}" width="1080" height="1350"${neu ? "" : ' loading="lazy"'}></a>
    <p class="klein reel-meldung" role="status" hidden>${esc(T.reels.fehlt)}</p>
    <h${neu ? 2 : 3} class="reel-titel">${esc(r.titel)}</h${neu ? 2 : 3}>
    <p class="klein">${zeitText(r.dauer)}${neu ? ` · <a href="${B}zettel/${zettel[r.zettel - 1].slug}/">${esc(T.zettelN(r.zettel))}, ${esc(zettel[r.zettel - 1].title)}</a>` : ""}</p>
    <details><summary>${esc(T.reels.text)}</summary>${r.text.map((t) => `<p>${esc(t)}</p>`).join("")}</details>
  </article>`;
    const [neuestes, ...uebrige] = REELS;
    const reihen = [...new Set(uebrige.map((r) => r.zettel))].sort((a, b) => a - b);
    const body = `
<section class="stueck-kopf"><div class="spalte">
  <h1 class="titel">${esc(T.reels.titel)}<small>${esc(T.reels.small)}</small></h1>
</div></section>
<section class="abschnitt"><div class="spalte reels">
  ${reel(neuestes, true)}
  ${reihen.map((n) => `<section class="zettelreihe" aria-labelledby="zettel-${n}"><h2 id="zettel-${n}"><a href="${B}zettel/${zettel[n - 1].slug}/">${esc(T.zettelN(n))}, ${esc(zettel[n - 1].title)}</a></h2><div class="reihe">${uebrige.filter((r) => r.zettel === n).sort((a, b) => a.id.localeCompare(b.id)).map((r) => reel(r)).join("")}</div></section>`).join("\n  ")}
</div></section>
<section class="spalte">${teilen({ pfad: "reels/", titel: T.reels.teilenTitel, text: T.reels.teilenText })}</section>`;
    veroeffentliche({ pfad: "reels/", aktiv: "reels/", titel: T.reels.seitenTitel, beschreibung: T.reels.beschreibung, body, bildAlt: T.reels.bildAlt, nurDe: true, module: ["reels.js"],
      kopfMehr: `<link rel="stylesheet" href="/b/reels.css?v=${V}">`,
      jsonld: REELS.map((r) => ({ "@context": "https://schema.org", "@type": "VideoObject", name: r.titel, description: r.satz, uploadDate: r.datum, duration: `PT${Math.floor(r.dauer / 60)}M${Math.round(r.dauer % 60)}S`, inLanguage: "de-CH", contentUrl: `${BASIS}${r.film}`, thumbnailUrl: `${BASIS}/b/bilder/reels/${r.id}.jpg` })) });
  }

  /* ---------- Theorie (seit 8. Dezember 2026, Entscheid von Christian: Menüpunkt «Theorie», der Zettelkasten darunter): die Theorie der Kunst (Probeseite
     alpha/theorie/, bis zur Durchsicht noindex) und der Zettelkasten, in einer Liste ohne Zwischentitel; der Hypertext steht nur noch im Atelier
     (Christian, 8. Dezember 2026: «den hypertext würde ich hier wieder raus. den zwischentitel scheints nicht zu brauchen»). Es heisst nie «eigene Theorie» (Christian: «es gibt keine ‹eigene Theorie›»).
     Seit 10. Dezember 2026 auch ornament.world, Reihenfolge Zettelkasten, Theorie der Kunst, ornament.world (Christian: «Bitte die Theorie weg von den Werkzeugen,
     auf die Theorie seite. Dort: zuerst Zettelkasten, dann Theorie der Kunst, dann ornament.world»); eine Stunde später ornament.world zuerst
     (Christian: «Als erster eintrag beim menupunkt Theorie»). Seit 13. Dezember 2026 zuunterst die Musterseite (Christian: «gerne dann noch auf der
     ornament.cloud seite bei der theorie zuunterst linken»). Seit 18. Dezember 2026 wieder Zettelkasten, Theorie der Kunst, ornament.world, Muster
     (Christian: «Ich möchte hier die Reihenfolge: Zettelkasten, Theorie der Kunst, ornament.world, Muster»). ---------- */
  if (T.theorie) {
    const body = `
<section class="stueck-kopf"><div class="spalte">
  <h1 class="titel">${esc(T.theorie.titel)}<small>${esc(T.theorie.small)}</small></h1>
</div></section>
<section class="abschnitt" aria-labelledby="kern-titel"><div class="spalte">
  <div class="abschnitt-kopf"><h2 id="kern-titel">${zeichen("zettel")}${esc(T.theorie.kern)}</h2></div>
  <figure class="start-these"><blockquote><p>${esc(T.start.these)}</p></blockquote><figcaption>${esc(T.start.theseQuelle)}</figcaption></figure>
  <div class="schau">${[DENKEN.find((d) => d.slug === "zettelkasten"), THEORIE, WELT, MUSTER].map(mitZeichen).map(schauStueck).join("")}</div>
</div></section>
<section class="spalte">${teilen({ pfad: "theorie/", titel: T.theorie.teilenTitel, text: T.theorie.teilenText })}</section>`;
    veroeffentliche({ pfad: "theorie/", aktiv: "theorie/", titel: T.theorie.seitenTitel, beschreibung: T.theorie.beschreibung, body, bildAlt: T.theorie.bildAlt, module: ["tafeln-leben.js"] });
  }

  /* ---------- Atelier (seit 13. November 2026): was bis dahin im Hauptmenü stand und kein Schaufenster ist – aus src/register.json, Einträge mit "atelier": true ---------- */
  {
    // Reihenfolge unter «Werkzeuge und Proben» (14. November 2026, Christian: «animations, composer, lab, multiverse, gamma (3. rad und alte website
    // aus dem atelier raus)»); was hier fehlt, aber "atelier": true hat, kommt danach in der Folge des Registers
    const FOLGE = ["animations", "deleuze-start", "drittes-rad", "composer", "lab", "multiverse", "theorie-khipu", "gamma"], rang = (e) => (FOLGE.indexOf(e.id) + 1 || 99);
    const eintraege = register.arbeiten.filter((e) => e.atelier && !DENKEN.some((d) => d.slug === e.id)).sort((a, b) => rang(a) - rang(b));
    const body = `
<section class="stueck-kopf"><div class="spalte">
  <h1 class="titel">${esc(T.atelier.titel)}<small>${esc(T.atelier.small)}</small></h1>
</div></section>
<section class="abschnitt" id="denken" aria-labelledby="denken-titel"><div class="spalte">
  <div class="abschnitt-kopf"><h2 id="denken-titel">${zeichen("zettel")}${esc(T.atelier.denken)}</h2><p>${esc(T.atelier.denkenText)}</p></div>
  <div class="schau">${DENKEN.map(mitZeichen).map(schauStueck).join("")}</div>
</div></section>
<section class="abschnitt" aria-labelledby="werkstatt-titel"><div class="spalte">
  <div class="abschnitt-kopf"><h2 id="werkstatt-titel">${zeichen("tab")}${esc(T.atelier.werkstatt)}</h2></div>
  <ul class="liste-linien am-ende">${eintraege.map((e) => `<li><a href="/${attr(zuAdresse(e.adresse))}" target="_blank" rel="noopener" title="${attr(T.atelier.oeffnen)}"><span class="n">${zeichen("tab")}</span><span class="name">${esc(e.name)}</span><span class="kurz">${esc(T.atelier.kurz(e))}</span></a></li>`).join("")}</ul>
</div></section>`;
    veroeffentliche({ pfad: "atelier/", aktiv: "atelier/", titel: T.atelier.seitenTitel, beschreibung: T.atelier.beschreibung, body, bildAlt: T.atelier.bildAlt });
  }

  /* ---------- Zettel ---------- */
  {
    const body = `
<section class="zettel-kopf">
  <div class="spalte">
    <h1 class="titel">${esc(T.kasten.titel)}<small>${[kasten.subtitle, kasten.structure, ""].map(esc).join(istZh ? "。" : ". ")}${esc(T.kasten.small)}</small></h1>
  </div>
</section>
<section class="buehne buehne-zettel" id="feld" data-aktuell="${zettel[0].number}" data-takt="0" aria-label="${attr(T.kasten.feldAria)}">
  <div class="spalte sieben buehne-feld">
    <div class="buehne-satz s-3">
      <p class="klein kicker">${feldHinweis(esc(T.kasten.kickerSatz))}</p>
      <p class="vorschau-titel"><span class="n">${esc(T.zettelN(zettel[0].number))}</span><span class="t">${esc(zettel[0].title)}</span></p>
      <p class="leitsatz">${esc(zettel[0].bottom_line)}</p>
      <p class="woher knopfreihe"><a class="knopf voll lesen" href="${B}zettel/${zettel[0].slug}/">${zeichen("lesen")}<span>${esc(T.zettelLesen)}</span></a><button class="knopf still nochmal" type="button">${zeichen("zufall")}${esc(T.nochEiner)}</button></p>
    </div>
    <div class="s-4">${feld({ gross: true, paare: indexPaare, still: true })}</div>
  </div>
  <script type="application/json" id="zettel-daten">${JSON.stringify(zettel.map((z) => ({ n: z.number, slug: z.slug, titel: z.title, leitsatz: z.bottom_line }))).replace(/</g, "\\u003c")}</script>
</section>
${kasten.cycles.map((c) => `<section class="zyklus" id="zyklus-${c.roman}" aria-labelledby="zyklus-${c.roman}-titel">
  <div class="spalte">
    <h2 id="zyklus-${c.roman}-titel"><span class="roemisch">${c.roman}</span>${esc(c.name)}</h2>
    <p>${esc(c.deck)}</p>
    <ul class="liste-linien">${c.stanzas.map((n) => zettel[n - 1]).map((z) => `<li><a href="${B}zettel/${z.slug}/"><span class="n">${z.number}</span><span class="name">${esc(z.title)}</span><span class="kurz">${esc(z.bottom_line)}</span></a></li>`).join("")}</ul>
  </div>
</section>`).join("\n")}
<section class="abschnitt"><div class="spalte"><p class="klein">${esc(T.kasten.ursprung)}<a href="${T.kasten.ursprungPfad}">zu-seiner-zeit</a>. ${esc(T.kasten.fassung(kasten.date))}</p></div></section>`;
    veroeffentliche({ pfad: "zettel/", aktiv: "zettel/", titel: T.kasten.seitenTitel, beschreibung: T.kasten.beschreibung(kasten), body, bildAlt: T.kasten.bildAlt });
  }

  for (const z of zettel) {
    const j = jevZettel(z.number);
    const res = resonanz(z);
    const nah = res.slice(0, 2);
    const naechster = zettel[z.number % 49], voriger = zettel[(z.number + 47) % 49];
    const faedenListe = [
      ...nah.map((r) => fZettel(r.z, T.zettel.nenntAuch(r.personen))),
      fZettel(naechster, T.zettel.naechster(naechster, naechster.cycle.roman !== z.cycle.roman)),
      fOrma(ormaVon(beste(j.orma)[0]?.k)),
      fApp(appVon(beste(j.app)[0]?.k)),
      fRaster(rasterVon(beste(j.raster)[0]?.k)),
      fAngebot(angebotVon(beste(j.angebot)[0]?.k)),
    ];
    const body = `
<article class="zettel-kopf">
  <div class="spalte">
    <div class="oben">
      <p class="meta"><span>${esc(z.cycle.roman)} · ${esc(z.cycle.name)}</span><span>${z.number} / 49</span><span>${esc(z.editorial_status)}</span></p>
      ${feldchen(z.number, nah.map((r) => r.z.number))}
    </div>
    <h1 class="titel">${esc(z.title)}</h1>
    <p class="leitsatz">${esc(z.bottom_line)}</p>
    <div class="lesen zettel-text"><p>${esc(z.text)}</p></div>
  </div>
</article>
<section class="verweise" aria-labelledby="verweise-titel">
  <div class="spalte">
    <h2 id="verweise-titel">${esc(T.zettel.weiterdenken)}</h2>
    <ul>${z.references.map((r) => `<li><span class="gebiet">${esc(r.domain)}</span><span class="zitat">${esc(r.citation)}</span><span class="resonanz">${esc(r.resonance)}</span></li>`).join("")}</ul>
  </div>
</section>
<section class="spalte">
  <nav class="zettel-weiter" aria-label="${attr(T.zettel.blaettern)}"><a href="${B}zettel/${voriger.slug}/" rel="prev">← ${voriger.number} · ${esc(voriger.title)}</a><a href="${B}zettel/">${esc(T.zettel.dasFeld)}</a><a href="${B}zettel/${naechster.slug}/" rel="next">${naechster.number} · ${esc(naechster.title)} →</a></nav>
  ${teilen({ pfad: `zettel/${z.slug}/`, titel: T.zettel.teilenTitel(z), text: z.bottom_line, karte: `zettel-${z.slug}-karte.png` })}
  <p class="klein" style="margin-top:14px">${esc(T.zettel.derselbe)}<a href="${T.zettel.strophePfad(z.slug)}">${T.zettel.strophePfad(z.slug).replace(/^\/|\/$/g, "")}</a>.</p>
</section>
${faeden(faedenListe)}`;
    veroeffentliche({ pfad: `zettel/${z.slug}/`, aktiv: "zettel/", titel: T.zettel.seitenTitel(z), kopfTitel: T.zettel.kopfTitel(z), beschreibung: z.bottom_line.length >= 40 ? z.bottom_line : T.zettel.beschreibung(z), body, typ: "article",
      jsonld: [{ "@context": "https://schema.org", "@type": "CreativeWork", name: z.title, headline: z.title, abstract: z.bottom_line, text: z.text, position: z.number, inLanguage: T.inLanguage, author: { "@type": "Person", name: SEITE.person.name }, isPartOf: { "@type": "CreativeWorkSeries", name: "Zettelkasten", url: `${BASIS}${B}zettel/` }, url: `${BASIS}${B}zettel/${z.slug}/`, citation: z.references.map((r) => r.citation) }],
      bildAlt: T.zettel.bildAlt(z) });
  }

  /* ---------- Apps ---------- */
  {
    const gruppen = [...new Set(APPS.map((a) => a.gattung))];
    const body = `
<section class="stueck-kopf"><div class="spalte">
  <h1 class="titel">${esc(T.apps.titel)}<small>${esc(T.apps.small)}</small></h1>
</div></section>
<section class="abschnitt"><div class="spalte">
  <!-- ornament.world steht seit 10. Dezember 2026 auf «Theorie», nicht mehr hier -->
  <div class="schau werkzeuge">${[{ ...ZEIGEN_FILM, film: null, neuesFenster: true, ganz: true }, ...WERKZEUGE].map(mitZeichen).map(schauStueck).join("")}</div>
</div></section>
<!-- kein Zwischentitel «Weitere Apps» mehr (Christian, 8. Dezember 2026: «das mit den apps scheint ein unnötiger zwischentitel») -->
${gruppen.map((g) => `<section class="abschnitt" aria-labelledby="g-${g.replace(/\W+/g, "-")}"><div class="spalte">
  <div class="abschnitt-kopf"><h3 id="g-${g.replace(/\W+/g, "-")}">${esc(g)}</h2></div>
  <div class="reihe zeilen">${APPS.filter((a) => a.gattung === g).map(appKachel).join("")}</div>
</div></section>`).join("\n")}
<section class="abschnitt" aria-labelledby="resultate-titel"><div class="spalte">
  <div class="abschnitt-kopf"><h2 id="resultate-titel">${esc(T.apps.ergebnis)}</h2><p>${esc(T.apps.ergebnisText)}</p></div>
  <!-- die vier Filme stehen hier nicht mehr (30. Oktober 2026: die Kacheln oben zeigen sie schon, «dann kann das gespart werden»);
       die ganzen Filme stehen auf der Seite der App -->
  <div class="galerie">
    ${["orna", "omna-color"].map((sl) => { const a = appVon(sl); return `<div class="galerie-stueck"><p class="klein"><a href="${B}apps/${a.slug}/">${esc(a.name)}</a></p>${beispiele(a, { kurz: true })}</div>`; }).join("")}
  </div>
</div></section>`;
    veroeffentliche({ pfad: "apps/", aktiv: "apps/", titel: T.apps.seitenTitel, beschreibung: T.apps.beschreibung, body, bildAlt: T.apps.bildAlt, module: ["tafeln-leben.js"] });
  }
  for (const a of APPS) {
    const zs = zettelZu("app", a.slug, 3);
    const schwester = APPS.filter((x) => x.gattung === a.gattung && x.slug !== a.slug)[0];
    const bildUndVideo = APPS.find((x) => x.slug === "phorma-i").gattung;
    const body = `
<article class="stueck-kopf"><div class="spalte app-oben">
  <div class="app-oben-text">
  <p class="gattung">${esc(a.gattung)}${a.werk ? esc(T.apps.zu(a.werk)) : ""}</p>
  <h1 class="titel" data-wort="${attr(a.name)}"><span class="zeichen-gross">${zeichen(a.zeichen)}</span>${esc(a.name)}</h1>
  <p class="lead">${esc(a.kurz)}</p>
  <p class="knopfreihe"><a class="knopf voll" href="${B}apps/${a.slug}/oeffnen/">${esc(T.apps.oeffnen(a.name))}</a>${a.app ? `<a class="knopf" href="/${attr(a.app)}${a.app.includes("?") ? "&amp;" : "?"}sprache=${sprache}">${esc(T.apps.installieren)}</a>` : ""}${a.feld ? `<a class="knopf still" href="${B}apps/${a.slug}/feld/">${esc(T.apps.feld)}</a>` : ""}</p>
  ${T.apps.deutsch ? `<p class="klein hinweis-sprache">${esc(T.apps.deutsch)}</p>` : ""}
  </div>
  <figure class="stueck-bild quadrat">${appBild(a)}</figure>
  <div class="stueck-text"><p>${esc(a.text)}</p><p class="fuer">${esc(a.fuer)}</p></div>
</div></article>
<section class="abschnitt" aria-labelledby="beispiele-titel"><div class="spalte"><div class="abschnitt-kopf"><h2 id="beispiele-titel">${esc(T.apps.ergebnis)}</h2></div>
  <figure class="tafel-lebt" data-tafel="${a.slug}">${appBild(a)}<figcaption>${esc(a.bewegung)}</figcaption></figure>
  ${beispiele(a)}</div></section>
<section class="spalte">${teilen({ pfad: `apps/${a.slug}/`, titel: a.name, text: a.kurz })}</section>
${faeden([...zs.map((z) => fZettel(z)), fApp(schwester), fAngebot(angebotVon(a.gattung === bildUndVideo ? "produkte" : "vermittlung")), a.werk ? fRaster(rasterVon("nebeneinander-nacheinander")) : fAngebot(angebotVon("webdesign"))])}`;
    buehne({ pfad: `apps/${a.slug}/oeffnen/`, name: a.name, ziel: a.url, zurueck: `apps/${a.slug}/` });
    if (a.feld) buehne({ pfad: `apps/${a.slug}/feld/`, name: `${a.name} – ${T.buehne.feld}`, ziel: a.feld, zurueck: `apps/${a.slug}/` });
    veroeffentliche({ pfad: `apps/${a.slug}/`, aktiv: "apps/", titel: `${a.name} – ${a.kurz.replace(/\.$/, "")}`, beschreibung: beschreibung(a.text), body, bildAlt: a.bildAlt, module: ["tafeln-leben.js"],
      jsonld: [{ "@context": "https://schema.org", "@type": "SoftwareApplication", name: a.name, applicationCategory: "MultimediaApplication", operatingSystem: "Browser", url: `${BASIS}/${a.url}`, description: a.kurz, inLanguage: "de-CH", offers: { "@type": "Offer", price: "0", priceCurrency: "CHF" }, author: { "@type": "Person", name: SEITE.person.name } }] });
  }

  /* ---------- Raster ---------- */
  function quadrant(r) {
    if (!r.felder) return `<div class="quadrant-leer" aria-hidden="true">${T.raster.leer.map((f) => `<span>${esc(f)}</span>`).join("")}</div>`;
    return `<div class="quadrant" aria-label="${attr(T.raster.felderAria)}">
  <span class="y">${esc(r.achsen.y)} →</span>
  <div class="vier">${r.felder.flat().map((f, i) => `<span${r.betont && r.betont[0] * 2 + r.betont[1] === i ? ' class="betont"' : ""}>${esc(f)}</span>`).join("")}</div>
  <span class="x">${esc(r.achsen.x)} →</span>
</div>`;
  }
  {
    const body = `
<section class="stueck-kopf"><div class="spalte">
  <h1 class="titel">${esc(T.raster.titel)}<small>${esc(T.raster.small)}</small></h1>
</div></section>
<section class="abschnitt"><div class="spalte">
  <div class="reihe zeilen">${RASTER.map((r) => `<a class="stueck" href="${B}raster/${r.slug}/"><span class="bild quadrat">${appBild(r, ' loading="lazy"')}</span><h3>${zeichen(r.slug)}${esc(r.name)}</h3><p>${esc(r.kurz)} ${esc(r.fassung)}, ${esc(r.stand)}.</p></a>`).join("")}</div>
</div></section>`;
    veroeffentliche({ pfad: "raster/", aktiv: "raster/", noindex: !RASTER_OEFFENTLICH, titel: T.raster.seitenTitel, beschreibung: T.raster.beschreibung, body, bildAlt: T.raster.bildAlt });
  }
  for (const r of RASTER) {
    const zs = zettelZu("raster", r.slug, 3);
    const promptText = readFileSync(new URL(r.prompt, ROOT), "utf8");
    // Bedienung (20. Oktober 2026, «die Bedienung an den neuen, reduzierten Stil angepasst, analog zu den App-Beiträgen»): der Prompt wird hier kopiert, nicht heruntergeladen
    const body = `
<article class="stueck-kopf"><div class="spalte">
  <p class="gattung">${esc(T.raster.gattung)} · ${esc(r.fassung)} · ${esc(r.stand)}</p>
  <h1 class="titel"><span class="zeichen-gross">${zeichen(r.slug)}</span>${esc(r.name)}</h1>
  <p class="lead">${esc(r.kurz)}</p>
  <p class="knopfreihe"><button class="knopf voll prompt-kopieren" type="button" data-ziel="prompt-text">${esc(T.raster.kopieren)}</button><a class="knopf" href="/${attr(r.prompt)}">${esc(T.raster.lesen)}</a>${r.pdf ? `<a class="knopf" href="/${attr(r.pdf)}">${esc(T.raster.papier)}</a>` : ""}${r.raster ? `<a class="knopf" href="/${attr(r.raster)}">${esc(T.raster.text)}</a>` : ""}<a class="knopf still" href="/${attr(r.seite)}">${esc(T.raster.anleitung)}</a></p>
  ${T.raster.deutsch ? `<p class="klein hinweis-sprache">${esc(T.raster.deutsch)}</p>` : ""}
  <script type="text/plain" id="prompt-text">${promptText.replace(/<\/script/gi, "<\\/script")}</script>
  <div class="stueck-text"><p>${esc(r.text)}</p></div>
</div></article>
<section class="abschnitt" aria-labelledby="arbeit-titel"><div class="spalte">
  <div class="abschnitt-kopf"><h2 id="arbeit-titel">${esc(T.raster.soArbeitet)}</h2></div>
  <div class="raster-paar">
    <figure class="tafel-lebt" data-tafel="${r.slug}">${appBild(r)}<figcaption>${esc(r.bewegung)}</figcaption></figure>
    ${quadrant(r)}
  </div>
</div></section>
<section class="ablauf" aria-labelledby="ablauf-titel"><div class="spalte">
  <h2 id="ablauf-titel">${esc(T.raster.anwenden)}</h2>
  <ol>
    <li><span>${T.raster.schritt1(esc(r.fassung))}</span></li>
    <li><span>${T.raster.schritt2(esc(r.anwendung))}</span></li>
    <li><span>${T.raster.schritt3(esc(r.ergebnis))}</span></li>
  </ol>
</div></section>
<section class="spalte">${teilen({ pfad: `raster/${r.slug}/`, titel: r.name, text: r.kurz })}</section>
${faeden([...zs.map((z) => fZettel(z)), r.slug === "nebeneinander-nacheinander" ? fApp(appVon("orna")) : fApp(appVon("orma")), fAngebot(angebotVon("vermittlung")), fRaster(RASTER.find((x) => x.slug !== r.slug && x.stand === r.stand) || RASTER.find((x) => x.slug !== r.slug))])}`;
    veroeffentliche({ pfad: `raster/${r.slug}/`, aktiv: "raster/", noindex: !RASTER_OEFFENTLICH, titel: T.raster.einzelTitel(r.name), beschreibung: beschreibung(r.text), body, typ: "article", module: ["tafeln-leben.js"],
      jsonld: [{ "@context": "https://schema.org", "@type": "CreativeWork", name: r.name, description: r.kurz, url: `${BASIS}${B}raster/${r.slug}/`, author: { "@type": "Person", name: SEITE.person.name }, inLanguage: T.inLanguage }] });
  }

  /* ---------- Angebote ----------
     Seit 8. Dezember 2026 drei Leistungen vorn (Christian: «zentral für mein Angebot: Webdesign, Vermittlung, Kuration … Fotografie kann auch in den Hintergrund
     treten»; Entscheid «3a»): Webdesign, Vermittlung, Kuration als Liste, dazu je ein Beispiel, wo es eines gibt; Fotografie und Produkte stehen klein darunter.
     Ihre Seiten bleiben, wie sie sind. */
  {
    const HAUPT_LEISTUNGEN = ["webdesign", "vermittlung", "kuration"];
    const vorn = HAUPT_LEISTUNGEN.map(angebotVon), hinten = ANGEBOTE.filter((a) => !HAUPT_LEISTUNGEN.includes(a.slug));
    // Webdesign zeigt zwei Beispiele, die ersten zwei Referenzen (8. Dezember 2026: Kaiserbühne und Principesse)
    const beispiele3 = vorn.filter((a) => a.schau?.length).flatMap((a) => a.schau.slice(0, a.slug === "webdesign" ? 2 : 1).map((x) => ({ ...x, kurz: x.kurz || x.text, von: undefined, name: `${a.name}: ${x.name}` })));
    const body = `
<section class="stueck-kopf"><div class="spalte">
  <h1 class="titel">${esc(T.angebot.titel)}<small>${esc(T.angebot.small)}</small></h1>
</div></section>
<section class="abschnitt"><div class="spalte">
  <ul class="liste-linien am-ende">${vorn.map((a) => `<li><a href="${angebotZiel(a)}"><span class="n">${zeichen(a.slug)}</span><span class="name">${esc(a.name)}</span><span class="pfeil">${esc(T.angebot.briefing)}</span><span class="kurz">${esc(a.kurz)} ${esc(a.fuer)}</span></a></li>`).join("")}</ul>
</div></section>
${beispiele3.length ? `<section class="abschnitt" aria-labelledby="beispiele-titel"><div class="spalte">
  <div class="abschnitt-kopf"><h2 id="beispiele-titel">${esc(T.angebot.schau)}</h2></div>
  <div class="schau">${beispiele3.map(schauStueck).join("")}</div>
</div></section>` : ""}
<section class="abschnitt" aria-labelledby="ausserdem-titel"><div class="spalte">
  <p class="auch klein" id="ausserdem-titel">${esc(T.angebot.ausserdem)} ${hinten.map((a) => `<a href="${angebotZiel(a)}">${esc(a.name)}</a>`).join(" · ")}</p>
</div></section>`;
    veroeffentliche({ pfad: "angebot/", aktiv: "angebot/", titel: T.angebot.seitenTitel, beschreibung: T.angebot.beschreibung, body, bildAlt: T.angebot.bildAlt, module: ["tafeln-leben.js"] });
  }
  for (const [i, a] of ANGEBOTE.entries()) {
    const zs = zettelZu("angebot", a.slug, 3);
    const appTop = beste(Object.fromEntries(APPS.map((x) => [x.slug, zs.reduce((s, z) => s + (jevZettel(z.number).app?.[x.slug] || 0), 0)])))[0]?.k;
    const mailto = `mailto:${SEITE.person.mail}?subject=${encodeURIComponent(T.angebot.anfrage + a.name)}`;
    const body = `
<article class="stueck-kopf"><div class="spalte">
  <p class="gattung">${esc(T.angebot.leistung)}</p>
  <h1 class="titel"><span class="zeichen-gross">${zeichen(a.slug)}</span>${esc(a.name)}</h1>
  <p class="lead">${esc(a.kurz)}</p>
  <p class="knopfreihe"><a class="knopf voll" href="#briefing">${esc(T.angebot.beginnen)}</a><a class="knopf" href="${attr(mailto)}">${esc(T.angebot.schreiben)}</a></p>
  <div class="stueck-text"><p>${esc(a.text)}</p><p class="fuer">${esc(a.fuer)}</p></div>
  ${a.hinweis ? `<p class="hinweis">${esc(a.hinweis)}</p>` : ""}
</div></article>
<section class="ablauf" aria-labelledby="ablauf-titel"><div class="spalte">
  <h2 id="ablauf-titel">${esc(T.angebot.soGeht)}</h2>
  <ol>${a.ablauf.map((s) => `<li><span>${esc(s)}</span></li>`).join("")}</ol>
</div></section>
${a.fotos ? `<section class="referenzen schau-abschnitt" aria-labelledby="schau-titel"><div class="spalte"><h2 id="schau-titel">${esc(T.angebot.schau)}</h2>${a.schau ? `<div class="schau" style="margin-bottom:32px">${a.schau.map(schauStueck).join("")}</div>` : ""}${a.fotosTitel ? `<p class="klein" style="margin:0 0 18px">${esc(a.fotosTitel)}</p>` : ""}${fotoGalerie([...FOTOS, ...AUSSTELLUNG].filter((f) => f.gruppe === a.fotos))}${a.fotos === "supervisionen" ? "" : `<p class="klein" style="margin-top:14px"><a href="${B}sehen/#sehen-foto-titel">${esc(T.start.wasKommt)}</a></p>`}</div></section>` : ""}
${a.schau && !a.fotos ? `<section class="referenzen schau-abschnitt" aria-labelledby="schau-titel"><div class="spalte"><h2 id="schau-titel">${esc(T.angebot.schau)}</h2><div class="schau">${a.schau.map(schauStueck).join("")}</div></div></section>` : ""}
${a.referenzen ? `<section class="referenzen" aria-labelledby="ref-titel"><div class="spalte"><h2 id="ref-titel">${esc(T.angebot.referenzen)}</h2><ol class="jahre">${a.referenzen.map(([j, t, url, adresse]) => `<li><span class="jahr">${esc(j)}</span><span>${esc(t)}${url ? ` <a class="ref-link" href="${attr(url)}" target="_blank" rel="noopener">${esc(adresse)} ↗</a>` : ""}</span></li>`).join("")}</ol></div></section>` : ""}
<section class="briefing" id="briefing" aria-labelledby="briefing-titel"><div class="spalte">
  <h2 id="briefing-titel">${esc(T.angebot.dein)}</h2>
  <p>${esc(T.angebot.deinText)}</p>
  <form class="brief" data-angebot="${attr(istZh ? `${a.name} / ${EN.ANGEBOTE[i].name}` : a.name)}" data-anfrage="${attr(T.angebot.anfrage)}" data-leer="${attr(T.angebot.leer)}" action="mailto:${SEITE.person.mail}" method="get">
    ${a.dialog.map((d, di) => `<fieldset><legend${istZh ? ` data-en="${attr(EN.ANGEBOTE[i].dialog[di].frage)}"` : ""}>${esc(d.frage)}</legend><div class="chips">${d.wahlen.map((w, wi) => `<input type="radio" name="f${di}" id="f${di}-${wi}" value="${attr(w)}"${istZh ? ` data-en="${attr(EN.ANGEBOTE[i].dialog[di].wahlen[wi])}"` : ""}><label class="chip" for="f${di}-${wi}">${esc(w)}</label>`).join("")}</div></fieldset>`).join("\n    ")}
    <output aria-live="polite">${esc(T.angebot.leer)}</output>
    <p class="knopfreihe"><a class="knopf voll brief-mail" href="${attr(mailto)}">${esc(T.angebot.mail)}</a><button class="knopf still brief-kopieren" type="button">${esc(T.angebot.kopieren)}</button></p>
    <p class="klein ohne">${esc(T.angebot.ohne)}</p>
  </form>
</div></section>
<section class="spalte">${teilen({ pfad: `angebot/${a.slug}/`, titel: `${a.name} – ${SEITE.person.name}`, text: a.kurz })}</section>
${faeden([...zs.map((z) => fZettel(z)), fApp(appVon(appTop)), fAngebot(ANGEBOTE[(i + 1) % ANGEBOTE.length])])}`;
    veroeffentliche({ pfad: `angebot/${a.slug}/`, aktiv: "angebot/", titel: `${a.name} – ${a.kurz.replace(/\.$/, "")}`, kopfTitel: T.angebot.kopfTitel(a.name), beschreibung: beschreibung(`${a.kurz} ${a.fuer}`), body, module: a.schau?.some((x) => x.film) ? ["tafeln-leben.js"] : [],
      jsonld: [{ "@context": "https://schema.org", "@type": "Service", name: a.name, description: a.text, serviceType: a.name, areaServed: ["CH", "DE", "AT"], url: `${BASIS}${B}angebot/${a.slug}/`, provider: { "@type": "Person", name: SEITE.person.name, address: { "@type": "PostalAddress", addressLocality: "Kaiserstuhl", addressRegion: "AG", addressCountry: "CH" }, workLocation: ["Zürich", "Basel", "Aarau"] } }] });
  }

  /* ---------- Werke ---------- */
  // Seit 22. November 2026 (Christian: «Bei den Werken die Prints und Editionen zuerst. Fotos raus (Fotografie ist ein Angebot)»): Prints, Editionen, Im Raum;
  // die Fotografien stehen auf «Sehen» und unter der Leistung «Fotografie».
  // Nur Ankündigungen, keine Beispiele (Wunsch vom 20. Oktober 2026: «die Beispiel-Werke von der Seite Werke entfernen. Nur die Ankündigungen für
  // Prints und Originale, Im Raum, Editionen lassen»): Muster aus werke.json (muster: true) kommen nie in den Neubau; echte Werke erscheinen, sobald es sie gibt.
  const werkVerkauf = baueWerke({ T, B, sprache, esc, attr, veroeffentliche, BASIS, SEITE, daten: werke });
  if (sprache === "de") baueErfassen({ esc, veroeffentliche });
  {
    const ankuendigung = T.werke.ankuendigung ?? (werke.ankuendigung?.text || "").replace(/\s*Ein erstes Beispiel zeigt schon[^.]*\.\s*/, "");   // der Satz zum Beispiel gilt nur noch auf den /art/-Seiten der bisherigen Website
    const body = `
<section class="stueck-kopf"><div class="spalte">
  <h1 class="titel">${esc(T.werke.titel)}<small>${esc(T.werke.small)}</small></h1>
</div></section>
<section class="abschnitt" id="prints" aria-labelledby="prints-titel"><div class="spalte">
  <div class="abschnitt-kopf"><h2 id="prints-titel">${esc(T.werke.prints)}</h2><p>${esc(PRINTS.length ? T.werke.printsText : ankuendigung)}</p>${PRINTS.length ? `<a class="weiter" href="mailto:${attr(SEITE.person.mail)}?subject=${encodeURIComponent(T.werke.prints)}">${esc(T.werke.printsAnfrage)}</a>` : ""}</div>
  ${echteWerke.length ? `<div class="reihe werk-reihe">${werkVerkauf.kacheln()}</div>` : ""}
  ${PRINTS.length ? fotoGalerie(PRINTS, { ohneZeile: true }) : ""}
</div></section>
<section class="abschnitt" id="editionen" aria-labelledby="editionen-titel"><div class="spalte">
  <div class="abschnitt-kopf"><h2 id="editionen-titel">${esc(T.werke.editionen)}</h2><p>${esc(T.werke.editionenText)}</p></div>
  <p class="knopfreihe"><a class="knopf" href="${attr(UEBER.liste.mailto)}">${esc(T.start.eintragen)}</a></p>
</div></section>
<section class="abschnitt" aria-labelledby="raum-titel"><div class="spalte">
  <div class="abschnitt-kopf"><h2 id="raum-titel">${esc(T.werke.raum)}</h2><p>${esc(T.werke.raumText)}</p></div>
</div></section>`;
    veroeffentliche({ pfad: "werke/", aktiv: "werke/", titel: T.werke.seitenTitel, beschreibung: T.werke.beschreibung, body, bildAlt: T.werke.bildAlt });
  }

  /* ---------- Zuletzt ---------- */
  {
    const body = `
<section class="stueck-kopf"><div class="spalte">
  <h1 class="titel">${esc(T.zuletzt.titel)}<small>${esc(T.zuletzt.small)}${T.beitraegeDeutsch ? ` ${esc(T.beitraegeDeutsch)}` : ""}</small></h1>
</div></section>
<section class="abschnitt"><div class="spalte">
  ${beitraege.eintraege.slice().reverse().map(beitrag).join("")}
  <p class="klein" style="margin-top:18px">${esc(T.zuletzt.alle)}<a href="/social-media/">social-media</a>. ${esc(T.zuletzt.neues)}<a href="/social-media/feed.xml">RSS</a>.</p>
</div></section>
${faeden([fZettel(zettel[40]), fZettel(zettel[36]), fApp(appVon("orna"))])}`;
    veroeffentliche({ pfad: "zuletzt/", aktiv: "zuletzt/", titel: T.zuletzt.seitenTitel, beschreibung: T.zuletzt.beschreibung, body, bildAlt: T.zuletzt.bildAlt });
  }

  /* ---------- Über ---------- */
  {
    const body = `
<section class="stueck-kopf"><div class="spalte sieben">
  <div class="s-4">
    <h1 class="titel">${esc(SEITE.person.name)}<small>${esc(T.ueber.small)}</small></h1>
    <!-- Porträt seit 13. November 2026 (von Christian geschickt: «ja das bin ich, also in "über"») -->
    <figure class="ueber-bild"><img src="${attr(mitMarke("b/bilder/ueber/christian-strickler.jpg"))}" alt="${attr(T.ueber.bildAltPortraet)}" width="1080" height="720"></figure>
    <div class="ueber-text" style="margin-top:32px">${UEBER.text.map((t) => `<p>${esc(t)}</p>`).join("")}</div>
    <div class="hintergrund" id="hintergrund">
      <h2>${esc(UEBER.hintergrund.titel)}</h2>
      ${UEBER.hintergrund.text.map((t) => `<p>${esc(t)}</p>`).join("")}
    </div>
    <div class="liste-kasten"><h2>${esc(UEBER.liste.titel)}</h2><p>${esc(UEBER.liste.text)}</p><p class="knopfreihe"><a class="knopf" href="${attr(UEBER.liste.mailto)}">${esc(T.start.eintragen)}</a></p><p class="klein">${esc(T.ueber.austragen)}</p></div>
  </div>
  <div class="s-3" style="padding-top:12px">
    ${SIGNET_TAFEL.replace('class="tafel-lebt signet-tafel"', 'class="tafel-lebt signet-tafel ueber-signet"')}
    <address class="adresse">${esc(SEITE.person.name)}<br>${esc(SEITE.person.strasse)}<br>${esc(SEITE.person.plz)}<br><a href="mailto:${SEITE.person.mail}">${SEITE.person.mail}</a></address>
    <p class="klein" style="margin-top:18px"><a href="/impressum/">${esc(T.ueber.impressum)}</a></p>
    <div style="margin-top:32px">${feld({ klein: true, paare: startPaare.slice(0, 8) })}</div>
  </div>
</div></section>
<section class="spalte">${teilen({ pfad: "ueber/", titel: `${SEITE.person.name} – ornament.cloud`, text: T.ueber.teilenText })}</section>
${faeden([fAngebot(angebotVon("webdesign")), fAngebot(angebotVon("kuration")), fZettel(zettel[16]), fApp(appVon("orma"))])}`;
    veroeffentliche({ pfad: "ueber/", aktiv: "ueber/", module: ["tafeln-leben.js"], titel: T.ueber.seitenTitel(SEITE.person.name), beschreibung: T.ueber.beschreibung(SEITE.person.name), body, typ: "profile", jsonld: [personLd()], bildAlt: `${SEITE.person.name}` });
  }

  /* ---------- Redaktion von «Social Media» (nicht verlinkt, noindex; nur deutsch) ----------
     Seit 22. Oktober 2026 im Neubau (Wunsch: «ich möchte einfach dass die Redaktionsseite im neuen design am neuen ort liegt»): das Formular aus
     src/b/redaktion.html im Rahmen des Neubaus, Verhalten unverändert aus social-media/js/redaktion/. Die Redaktion hält zwei Schlüssel im Browser:
     Skripte nur von dieser Website, Verbindungen nur zu GitHub und Anthropic (Inhaltssicherheitsrichtlinie), ohne Besuchszählung. */
  if (istDe) {
    const form = readFileSync(new URL("../src/b/redaktion.html", import.meta.url), "utf8").replace(/^<!--[\s\S]*?-->\n/, "");
    const body = `
<section class="stueck-kopf"><div class="spalte">
  <p class="gattung">Werkstatt · nicht verlinkt, für Suchmaschinen gesperrt</p>
  <h1 class="titel">Redaktion<small>Sechs Schritte: Bildschirmfoto hineinlegen, Claude liest, Bereiche prüfen, Beitrag und Zeit prüfen, Zettel schreiben, veröffentlichen. Etwa eine Minute später steht der Zettel online.</small></h1>
</div></section>
<div class="spalte sm rd">
${form}</div>`;
    veroeffentliche({ pfad: "redaktion/", titel: "Redaktion – Social Media", beschreibung: "Redaktion des Zettelkastens «Social Media»: Bildschirmfotos, Bilder und Videos zu Zetteln machen.",
      body, noindex: true, nurDe: true, zaehlen: false,
      kopfMehr: [
        `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob:; font-src 'self'; connect-src 'self' https://api.github.com https://api.anthropic.com; object-src 'none'; base-uri 'self'; form-action 'none'">`,
        `<meta name="referrer" content="no-referrer">`,
        `<link rel="stylesheet" href="/social-media/social.css?v=3">`,
        `<link rel="stylesheet" href="/social-media/redaktion/redaktion.css?v=4">`,
      ].join("\n  "),
      skripte: ["/social-media/js/redaktion/app.js?v=6", "/social-media/js/redaktion/schritte.js?v=2"] });

    /* Rahmen für den Zettelkasten «Social Media» (seit 14. November 2026, Wunsch: die Seiten unter /social-media/ im neuen Design): Kopf und Fuss
       des Neubaus als Modul b/rahmen.js. social-media/js/darstellung.js setzt damit die Seiten zusammen, in Node und in der Redaktion im Browser,
       darum hier aus derselben seite() geschnitten statt nachgebaut. In der Navigation gehörten die Seiten zu «Über → Zuletzt»; seit 10. Dezember 2026
       steht «Zuletzt» nicht mehr im Menü, kein Punkt ist hervorgehoben. */
    const muster = seite({ pfad: "@@PFAD@@", titel: "", beschreibung: "", body: "@@INHALT@@", aktiv: "zuletzt/", nurDe: true });
    const kopf = muster.slice(muster.indexOf("  <a class=\"sprung\""), muster.indexOf("  <main id=\"inhalt\">"))
      .replace(/<a href="\/b\/@@PFAD@@" lang="de"/, '<a href="/@@PFAD@@" lang="de"').replace(/ aria-current="page">Zuletzt</, ">Zuletzt<");
    const fuss = muster.slice(muster.indexOf("  <footer class=\"fuss\">"), muster.indexOf("  </footer>") + "  </footer>\n".length);
    if (kopf.includes("@@PFAD@@/") || !kopf.includes("@@PFAD@@") || !fuss) throw new Error("Rahmen für Social Media: Kopf oder Fuss nicht gefunden");
    writeFileSync(new URL("rahmen.js", AUS_DE), `// Erzeugt von tools/build-b.mjs: Kopf und Fuss des Neubaus für die Seiten von «Social Media» (social-media/js/darstellung.js). Nicht von Hand ändern.
export const V = ${V};
export const ICON = ${JSON.stringify(ICON)};
/** Kopf bis vor <main>; pfad ab der Wurzel, z. B. «social-media/schlagworte/» */
export const kopf = (pfad) => ${JSON.stringify(kopf)}.replace("@@PFAD@@", pfad);
export const FUSS = ${JSON.stringify(fuss)};
`);
  }

  /* ---------- Stimme (alpha/voice/) im Rahmen des Neubaus (14. November 2026, Christian: «kannst du die anwendung "stimme" noch an das neue
     design anpassen?», dann: «nur neues design, nichts frei geben»): weiter nur per Direktlink, noindex, mit Passwort; Ablauf in voice.js und
     stimme.php unverändert. In der Navigation gehört die Seite zum Atelier. ---------- */
  if (istDe) {
    const STIMME_V = 7;
    const body = `
<section class="stueck-kopf"><div class="spalte">
  <p class="gattung">ornament.studio · Werkzeug im Atelier</p>
  <h1 class="titel">Stimme<small>Texte in meiner Stimme sprechen lassen, lebhaft oder ruhig, und als WAV oder MP3 herunterladen. Nur mit Passwort.</small></h1>
</div></section>
<section class="abschnitt stimme" id="stimme"><div class="spalte">
  <p class="stand" id="stand" role="status">Ich sehe nach, ob die Stimme bereit ist …</p>

  <section class="teil" id="anmeldung" hidden aria-labelledby="anmelden-titel">
    <h2 id="anmelden-titel">Anmelden</h2>
    <form class="reihe-knopf" id="anmeldeform">
      <label class="unsichtbar" for="passwort">Passwort</label>
      <input type="password" id="passwort" autocomplete="current-password" placeholder="Passwort" required>
      <button class="knopf voll" type="submit">Anmelden</button>
    </form>
  </section>

  <section class="teil" id="arbeit" hidden aria-labelledby="text-titel">
    <h2 id="text-titel">Text</h2>
    <textarea id="text" maxlength="5000" placeholder="Text hier eingeben oder unten eine Textdatei laden. Leerzeilen werden zu längeren Pausen."></textarea>
    <div class="reihe-knopf">
      <span class="klein" id="zaehler">0 / 5000 Zeichen</span>
      <label class="knopf still" for="datei">Textdatei laden</label>
      <input type="file" id="datei" accept=".txt,.md,text/plain,text/markdown" hidden>
    </div>
    <fieldset class="sprechweise">
      <legend class="klein">Sprechweise</legend>
      <div class="chips">
        <input type="radio" name="stil" value="b" id="stil-b" checked><label class="chip" for="stil-b">Lebhaft</label>
        <input type="radio" name="stil" value="g" id="stil-g"><label class="chip" for="stil-g">Ruhig</label>
      </div>
    </fieldset>
    <fieldset class="sprechweise">
      <legend class="klein">Sprache des Texts</legend>
      <div class="chips">
        <input type="radio" name="sprache" value="de" id="sprache-de" checked><label class="chip" for="sprache-de">Deutsch</label>
        <input type="radio" name="sprache" value="en" id="sprache-en"><label class="chip" for="sprache-en" lang="en">English</label>
        <input type="radio" name="sprache" value="fr" id="sprache-fr"><label class="chip" for="sprache-fr" lang="fr">Français</label>
        <input type="radio" name="sprache" value="es" id="sprache-es"><label class="chip" for="sprache-es" lang="es">Español</label>
        <input type="radio" name="sprache" value="it" id="sprache-it"><label class="chip" for="sprache-it" lang="it">Italiano</label>
      </div>
    </fieldset>
    <label class="klein schalter"><input type="checkbox" id="hoehen" checked> Höhen ergänzen: klarer, dauert etwas länger</label>
    <div class="reihe-knopf">
      <button class="knopf voll" id="sprechen" type="button">Sprechen</button>
      <span class="klein" id="schaetzung"></span>
    </div>
  </section>

  <section class="teil" id="liste" hidden aria-labelledby="aufnahmen-titel">
    <h2 id="aufnahmen-titel">Aufnahmen</h2>
    <ul class="aufnahmen" id="aufnahmen"></ul>
    <div class="reihe-knopf"><button class="knopf still" id="abmelden" type="button">Abmelden</button></div>
  </section>

  <ul class="hinweise klein">
    <li>Gerechnet wird auf einer Grafikkarte bei Runpod, gesteuert aus einem privaten Repository bei GitHub: meist nach wenigen Minuten fertig, nach einer längeren Pause einige Minuten mehr. Fällt Runpod aus, rechnet GitHub selbst, dann dauert es deutlich länger. Die Seite darf zu bleiben: die Aufnahme wartet hier.</li>
    <li>Download als WAV (48 kHz, 24 bit, Stereo mit Raum) und MP3 (320 kbit/s). Das Modell selbst spricht mit 24 kHz.</li>
    <li>Fremde Namen und Schreibweisen wie «Orna-ment» kommen aus einem Aussprache-Wörterbuch. Zahlen werden ausgeschrieben, Links weggelassen.</li>
    <li>Englische Stellen im deutschen Text so markieren: [en: Machines of Loving Grace]. Sie werden englisch gesprochen und eingesetzt (auch fr, es, it).</li>
    <li>Andere Sprache: den Text schon übersetzt eingeben und oben die Sprache wählen. Die Stimme bleibt meine, mit meinem Klang.</li>
    <li>Höhen ergänzen: Das Modell spricht mit 24 kHz; darüber rekonstruiert Resemble Enhance die fehlenden Höhen.</li>
    <li>Jede Aufnahme trägt ein unhörbares Wasserzeichen (Perth), das sie als KI-erzeugt kennzeichnet.</li>
  </ul>
</div></section>`;
    const html = seite({ pfad: "stimme/", titel: "Stimme", kopfTitel: "Stimme – ornament.studio", noindex: true, nurDe: true, aktiv: "atelier/", body,
      beschreibung: "Texte in Christians Stimme sprechen lassen, lebhaft oder ruhig, und als WAV oder MP3 herunterladen. Nur mit Passwort.",
      bild: `${BASIS}/alpha/voice/og-voice.png`, bildAlt: "Stimme: links Titel und Satz, rechts ein Feld aus Punkten",
      kopfMehr: `<link rel="stylesheet" href="/alpha/voice/stimme.css?v=${STIMME_V}">`, skripte: [`/alpha/voice/voice.js?v=${STIMME_V}`] })
      .replaceAll(`${BASIS}${B}stimme/`, `${BASIS}/alpha/voice/`).replaceAll(`"${B}stimme/"`, `"/alpha/voice/"`)
      .replace(/ aria-current="page">Atelier</, ">Atelier<");
    if (html.includes("/b/stimme/")) throw new Error("Stimme: Adresse /b/stimme/ steht noch in der Seite");
    writeFileSync(new URL("alpha/voice/index.html", ROOT), html.replace("<head>", "<head>\n  <!-- Erzeugt von tools/build-b.mjs (Abschnitt «Stimme») – nicht von Hand bearbeiten. Nur per Direktlink, nur mit Passwort. -->"));
  }

  /* ---------- Privater Bereich (privat/, 8. Dezember 2026, Christian: «ich bräucht irgendwie dann noch ein privates login mit passwort
     auf der website, unter welchem ich: meine stimme, eigene ki, den facebook und twitter zettelkasten etc erreichen kann»): nur per
     Direktlink, noindex, nicht gezählt. Die Seite selbst ist eine leere Hülle; was privat ist, liefern privat/*.php nur angemeldet aus
     (Regeln in privat/_zugang.php). Dasselbe Passwort wie die Stimme. ---------- */
  if (istDe) {
    const PRIVAT_V = 3;
    const WEGE = [
      { name: "Stimme", kurz: "Texte in meiner Stimme sprechen lassen, als WAV oder MP3.", ziel: "/alpha/voice/" },
      { name: "Hypertext", kurz: "2725 Facebook-Beiträge, 2013 bis 2026, verknüpft über Schlagwörter. Seit 8. Dezember 2026 privat.", ziel: "/alpha/kunst/" },
      { name: "X-Zettelkasten", kurz: "Folgt, sobald das Archiv von X da ist.", ziel: "" },
      { name: "Redaktion", kurz: "Social-Media-Beiträge vorbereiten.", ziel: "/redaktion/" },
      { name: "Werke erfassen", kurz: "Ein Werk mit Bild und Angaben in den Verkauf stellen.", ziel: "/werke/erfassen/" },
    ];
    const body = `
<section class="stueck-kopf"><div class="spalte">
  <p class="gattung">Privat · nur mit Passwort</p>
  <h1 class="titel">Privat<small>Meine Werkzeuge an einem Ort: Stimme, Suche in meinen Texten, Hypertext und was dazukommt.</small></h1>
</div></section>
<section class="abschnitt privat" id="privat"><div class="spalte">
  <p class="stand" id="stand" role="status">Ich sehe nach, ob du angemeldet bist …</p>

  <section class="teil" id="anmeldung" hidden aria-labelledby="anmelden-titel">
    <h2 id="anmelden-titel">Anmelden</h2>
    <form class="reihe-knopf" id="anmeldeform">
      <label class="unsichtbar" for="passwort">Passwort</label>
      <input type="password" id="passwort" autocomplete="current-password" placeholder="Passwort" required>
      <button class="knopf voll" type="submit">Anmelden</button>
    </form>
    <p class="klein">Dasselbe Passwort wie bei der Stimme. Angemeldet bleibst du 30 Tage auf diesem Gerät.</p>
  </section>

  <section class="teil" id="bereich" hidden aria-labelledby="wege-titel">
    <h2 id="wege-titel">Werkzeuge</h2>
    <ul class="liste-linien wege">${WEGE.map((w) => w.ziel
      ? `<li><a href="${attr(w.ziel)}"><span class="name">${esc(w.name)}</span><span class="kurz">${esc(w.kurz)}</span></a></li>`
      : `<li><span class="leer"><span class="name">${esc(w.name)}</span><span class="kurz">${esc(w.kurz)}</span></span></li>`).join("")}</ul>
  </section>

  <section class="teil" id="filme" hidden aria-labelledby="filme-titel">
    <h2 id="filme-titel">Reel hochladen</h2>
    <p class="klein">Der fertige Film eines Zettels, als MP4 bis 80 MB. Er kommt auf den eigenen Webspace und erscheint auf der Reel-Seite, sobald das Reel dort eingetragen ist. Bricht das Netz ab, einfach noch einmal auf «Hochladen» tippen: Es geht dort weiter.</p>
    <form class="teil" id="filmform">
      <label class="film-feld"><span class="klein">Film</span><input type="file" id="film" accept="video/mp4,.mp4" required></label>
      <label class="film-feld"><span class="klein">Zettel</span><select id="filmzettel">${zettel.map((z) => `<option value="${String(z.number).padStart(2, "0")}">${z.number} ${esc(z.title)}</option>`).join("")}</select></label>
      <label class="film-feld"><span class="klein">Reel</span><select id="filmreel"><option>a</option><option>b</option><option>c</option></select></label>
      <div class="reihe-knopf"><button class="knopf voll" type="submit">Hochladen</button></div>
      <progress id="filmbalken" max="100" value="0" aria-label="Fortschritt" hidden></progress>
    </form>
    <p class="klein" id="filmstand" role="status"></p>
    <ul class="liste-linien" id="filmliste" aria-label="Hochgeladene Filme"></ul>
  </section>

  <section class="teil" id="suche" hidden aria-labelledby="suche-titel">
    <h2 id="suche-titel">In meinen Texten suchen</h2>
    <p class="klein">Die erste Stufe der eigenen KI: Suche in der Wissensbasis, den Zetteln, den Begegnungen von ORNA und den Arbeitsdokumenten. Jeder Treffer sagt, wer ihn geschrieben hat.</p>
    <form class="reihe-knopf" id="suchform">
      <label class="unsichtbar" for="frage">Frage</label>
      <input type="search" id="frage" maxlength="500" placeholder="z. B. Was ist ein Anschluss?" required>
      <button class="knopf voll" type="submit">Suchen</button>
    </form>
    <fieldset class="sprechweise">
      <legend class="klein">Nur</legend>
      <div class="chips">
        <input type="radio" name="art" value="" id="art-alle" checked><label class="chip" for="art-alle">Alles</label>
        <input type="radio" name="art" value="eigen" id="art-eigen"><label class="chip" for="art-eigen">Meine Texte</label>
        <input type="radio" name="art" value="eigen-gemischt" id="art-gemischt"><label class="chip" for="art-gemischt">Gemischt</label>
        <input type="radio" name="art" value="gespraech" id="art-gespraech"><label class="chip" for="art-gespraech">Gespräche</label>
        <input type="radio" name="art" value="wiki" id="art-wiki"><label class="chip" for="art-wiki">Wiki</label>
      </div>
    </fieldset>
    <p class="klein" id="suchstand" role="status"></p>
    <ol class="treffer" id="treffer"></ol>
  </section>

  <div class="reihe-knopf" id="ende" hidden><button class="knopf still" id="abmelden" type="button">Abmelden</button></div>
</div></section>`;
    const html = seite({ pfad: "privat/", titel: "Privat", kopfTitel: "Privat – ornament.cloud", noindex: true, nurDe: true, zaehlen: false, aktiv: "atelier/", body,
      beschreibung: "Privater Bereich von Christian Strickler, nur mit Passwort.", bild: `${BASIS}/b/kacheln/atelier.png`, bildAlt: "ornament.cloud",
      kopfMehr: `<link rel="stylesheet" href="/privat/privat.css?v=${PRIVAT_V}">`, skripte: [`/privat/privat.js?v=${PRIVAT_V}`, `/privat/film.js?v=${PRIVAT_V}`] })
      .replace(/ aria-current="page">Atelier</, ">Atelier<");
    writeFileSync(new URL("privat/index.html", ROOT), html.replace("<head>", "<head>\n  <!-- Erzeugt von tools/build-b.mjs (Abschnitt «Privater Bereich») – nicht von Hand bearbeiten. Nur per Direktlink, nur mit Passwort. -->"));
  }

  /* ---------- Werkstatt (nicht verlinkt, noindex; nur deutsch) ---------- */
  if (istDe) {
    const body = `
<section class="stueck-kopf"><div class="spalte">
  <p class="gattung">Werkstatt · nicht verlinkt, für Suchmaschinen gesperrt</p>
  <h1 class="titel">Print on Demand<small>Produkte aus dem Bestand, vorbereitet für Amazon KDP und ähnliche Plattformen. Die PDFs erzeugt tools/build-b-pod.mjs aus denselben Daten wie die Seiten; die Angaben darunter sind zum Einfügen in das Formular der Plattform.</small></h1>
</div></section>
<section class="abschnitt"><div class="spalte">
  ${PRODUKTE.map((p) => `<article class="produkt" id="${p.slug}">
    <h3>${esc(p.name)}</h3>
    <p>${esc(p.untertitel)}</p>
    <dl>
      <dt>Form</dt><dd>${esc(p.art)}</dd>
      <dt>Dateien</dt><dd><a href="/b/werkstatt/${attr(p.datei)}">${esc(p.datei.replace("pod/", ""))}</a>${p.cover ? ` · <a href="/b/werkstatt/${attr(p.cover)}">${esc(p.cover.replace("pod/", ""))}</a>` : ""}${existsSync(new URL(`werkstatt/${p.datei}`, AUS)) ? "" : ' <span class="klein">(noch nicht erzeugt: node tools/build-b-pod.mjs)</span>'}</dd>
      <dt>Preis</dt><dd>${esc(p.preis)}</dd>
      <dt>Kategorien</dt><dd>${p.kategorien.map(esc).join(" · ")}</dd>
    </dl>
    <pre>Titel: ${esc(p.name)}
Untertitel: ${esc(p.untertitel)}
Autor: ${esc(SEITE.person.name)}
Sprache: Deutsch
Beschreibung:
${esc(p.beschreibung)}
Schlagworte: ${p.schlagworte.map(esc).join("; ")}</pre>
  </article>`).join("\n  ")}
  <p class="klein" style="margin-top:24px">Reihenfolge für den Start: zuerst das Buch (ein Produkt, eine Rezension genügt für Sichtbarkeit), dann die Notizbücher (sieben Varianten, wenig Aufwand), dann Poster und Karten über eine Plattform mit Druck in Europa. Die Texte des Zettelkastens bleiben in allen Produkten wörtlich gleich.</p>
</div></section>`;
    veroeffentliche({ pfad: "werkstatt/", titel: "Werkstatt – Print on Demand", beschreibung: "Produkte aus dem Bestand für Print on Demand.", body, noindex: true, nurDe: true });
  }

  /* ---------- Fehlerseite /404.html (20. November 2026, Christian: «wenn ich eine ungültige ornament.cloud Adresse eingebe lande ich noch auf der
     Fehlermeldung der alten Seite»). Apache liefert sie unter jeder fehlenden Adresse aus (.htaccess «ErrorDocument 404 /404.html»): darum nur
     absolute Verweise. Deutsch, mit einer Zeile Englisch; d · e führen auf die Startseiten. noindex, nicht in der Sitemap, nicht gezählt. ---------- */
  if (istDe) {
    const tueren = [
      { ziel: "/", zeichen: "denken", name: "Startseite", kurz: "Theorie, die man anfassen kann.", weiter: "Zur Startseite" },
      ...(WERKE_SICHTBAR ? [{ ziel: "/werke/", zeichen: "werke", name: "Werke", kurz: "Räder, Bilder, Texte und Musik.", weiter: "Zu den Werken" }] : []),
      { ziel: "/zettel/", zeichen: "zettel", name: "Zettelkasten", kurz: `${zettel.length} Zettel in sieben Zyklen.`, weiter: "Zum Zettelkasten" },
      { ziel: "/apps/", zeichen: "app", name: "Apps", kurz: "Werkzeuge zum Spielen und Denken.", weiter: "Zu den Apps" },
    ];
    const body = `
<section class="einstieg kapitel kapitel-gruen nichts" aria-labelledby="nichts-titel">
  <div class="spalte">
    <div class="einstieg-kopf">
      <h1 class="titel" id="nichts-titel">Hier ist nichts.<small>Unter <code id="adresse">dieser Adresse</code> liegt keine Seite. Vielleicht ist sie umgezogen, vielleicht war der Verweis nie ganz richtig.</small></h1>
      ${SIGNET_TAFEL}
    </div>
    <nav class="angebote tueren" aria-label="Weiter">${tueren.map((t) => `<a class="angebot" href="${t.ziel}"><span class="zeichen-gross">${zeichen(t.zeichen)}</span><h2>${esc(t.name)}</h2><p>${esc(t.kurz)}</p><span class="weiter">${esc(t.weiter)}</span></a>`).join("")}</nav>
    <p class="einstieg-satz" lang="en">Nothing here. The page may have moved, or the link was never quite right. <a href="/en/">English start page</a></p>
  </div>
</section>
<script>document.getElementById("adresse").textContent = decodeURI(location.pathname) + location.search;</script>`;
    const html = seite({ pfad: "", titel: "Seite nicht gefunden", kopfTitel: "Seite nicht gefunden – ornament.cloud", noindex: true, zaehlen: false, body,
      beschreibung: "Unter dieser Adresse liegt keine Seite von ornament.cloud.", module: ["tafeln-leben.js"],
      kopfMehr: `<style>.nichts { padding-bottom: 56px; } .nichts .titel { max-width: 18ch; } .nichts .titel code { font: inherit; color: var(--tinte); overflow-wrap: anywhere; } @media (min-width: 901px) { .nichts .angebote.tueren { grid-template-columns: repeat(4, minmax(0, 1fr)); } } .nichts .einstieg-satz a { color: inherit; }</style>` })
      .replace(' aria-current="page"', "");   // das Signet ist hier nicht «die aktuelle Seite»
    if (/(href|src)="(?!\/|https?:|mailto:|data:|#)/.test(html)) throw new Error("404.html: relativer Verweis (die Seite erscheint unter jeder Adresse)");
    writeFileSync(new URL("404.html", ROOT), html.replace("<head>", "<head>\n  <!-- Erzeugt von tools/build-b.mjs (Abschnitt «Fehlerseite») – nicht von Hand bearbeiten. Apache liefert sie unter jeder fehlenden Adresse aus. -->"));
  }
}

bau("de");
bau("en");
bau("zh");

/* ---------- Dateien, Sitemap ---------- */
copyFileSync(new URL("src/b/b.css", ROOT), new URL("b.css", AUS_DE));
copyFileSync(new URL("src/b/b.js", ROOT), new URL("b.js", AUS_DE));
for (const f of ["reels.js", "reels.css"]) copyFileSync(new URL(`src/b/${f}`, ROOT), new URL(f, AUS_DE));
copyFileSync(new URL("src/b/thema.js", ROOT), new URL("thema.js", AUS_DE));
copyFileSync(new URL("src/b/werk.js", ROOT), new URL("werk.js", AUS_DE));
copyFileSync(new URL("src/b/erfassen.js", ROOT), new URL("erfassen.js", AUS_DE));
copyFileSync(new URL("tools/werke/qr.mjs", ROOT), new URL("qr.mjs", AUS_DE));   // für das Zertifikat aus der Erfassung
copyFileSync(new URL("src/b/tafeln.mjs", ROOT), new URL("tafeln.mjs", AUS_DE));
writeFileSync(new URL("tafeln-leben.js", AUS_DE), readFileSync(new URL("src/b/tafeln-leben.js", ROOT), "utf8").replace('from "./tafeln.mjs"', `from "./tafeln.mjs?v=${V}"`));
mkdirSync(new URL("kacheln/", AUS_DE), { recursive: true });
writeFileSync(new URL("kacheln/liste.json", AUS_DE), JSON.stringify(kachelSeiten.de.concat(["werkstatt/", "redaktion/", "werke/erfassen/"]), null, 1) + "\n");
mkdirSync(new URL("en/kacheln/", AUS_DE), { recursive: true });
writeFileSync(new URL("en/kacheln/liste.json", AUS_DE), JSON.stringify(kachelSeiten.en, null, 1) + "\n");
mkdirSync(new URL("zh/kacheln/", AUS_DE), { recursive: true });
writeFileSync(new URL("zh/kacheln/liste.json", AUS_DE), JSON.stringify(kachelSeiten.zh, null, 1) + "\n");

{
  const sm = new URL("sitemap.xml", ROOT);
  let xml = readFileSync(sm, "utf8");
  const block = `  <!-- B:START (erzeugt aus tools/build-b.mjs, der Neubau unter / und /en/, die Dateien unter b/ und b/en/) -->\n${sitemapSeiten.map((p) => `  <url><loc>${BASIS}/${p}</loc><lastmod>${HEUTE}</lastmod></url>`).join("\n")}\n  <!-- B:END -->\n`;
  xml = /<!-- B:START/.test(xml) ? xml.replace(/  <!-- B:START[\s\S]*?<!-- B:END -->\n/, block) : xml.replace("</urlset>", block + "</urlset>");
  writeFileSync(sm, xml);
}
// die öffentlichen Hörseiten (listen/<slug>/, "oeffentlich": true in ep.json) stehen in einem eigenen Block der Sitemap
{
  const sm = new URL("sitemap.xml", ROOT);
  let xml = readFileSync(sm, "utf8");
  const alt = xml.match(/  <!-- HOEREN:START[\s\S]*?<!-- HOEREN:END -->\n/)?.[0] || "";
  const datum = (pfad) => alt.match(new RegExp(`<loc>${BASIS}/${pfad}</loc><lastmod>([^<]+)`))?.[1] || HEUTE;   // das Datum bleibt, solange die Seite steht
  const block = musik.length ? `  <!-- HOEREN:START (erzeugt aus tools/build-b.mjs: Hörseiten mit "oeffentlich": true in listen/<slug>/ep.json) -->\n${musik.map((v) => `  <url><loc>${BASIS}/${v.pfad}</loc><lastmod>${datum(v.pfad)}</lastmod></url>`).join("\n")}\n  <!-- HOEREN:END -->\n` : "";
  xml = alt ? xml.replace(alt, block) : xml.replace("</urlset>", block + "</urlset>");
  writeFileSync(sm, xml);
}
console.log(`${sitemapSeiten.length} Seiten unter b/, b/en/ und b/zh/ geschrieben${jev ? "" : " (ohne jev)"}`);
