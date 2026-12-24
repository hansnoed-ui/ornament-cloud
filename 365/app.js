/* Ansichten: Start, Finden (Liste und Teppich), Intervention, Umformen, Bögen, Haltung.
   Adressen sind einfache Anker: #finden, #kw-001 (Ursprungskennung), #bogen-3. Alle Daten liegen in daten/ und kommen aus bauen.py. */
{
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const blick = $("#blick"), sage = t => { $("#ansage").textContent = t; };
const FASSUNG = document.documentElement.dataset.fassung || "";
const hole = n => fetch(`daten/${n}.json${FASSUNG && "?v=" + FASSUNG}`).then(r => { if (!r.ok) throw new Error(n); return r.json(); });
const vorratDaten = {}, daten = n => vorratDaten[n] ||= hole(n).catch(e => { delete vorratDaten[n]; throw e; });
const link = u => /^https?:\/\//.test(u || "") ? esc(u) : "";
let L = [], kern = [], nachK = {}, T = {}, stoffe = [], ich = "start";

/* ---------- Merkliste und Einstellungen, nur auf diesem Gerät ---------- */
const lies = (k, sonst) => { try { return JSON.parse(Speicher.lies(k)) ?? sonst; } catch (e) { return sonst; } };
const merke = (k, v) => { try { Speicher.setze(k, JSON.stringify(v)); } catch (e) { /* gilt dann bis zum Neuladen */ } };
let gemerkt = new Set(lies("gemerkt", []));

/* ---------- Ornamente ---------- */
const planVon = x => x.plan ||= plan(x.k, x.z, x.r, FARBEN[x.a]);
const orn = x => `<canvas data-orn="${esc(x.k)}" aria-hidden="true"></canvas>`;
const seher = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const x = nachK[e.target.dataset.orn]; seher.unobserve(e.target); if (e.target.clientWidth) maleOrn(e.target, x); } }), { rootMargin: "300px" });
function maleOrn(cv, x) {
  const b = cv.clientWidth, h = cv.clientHeight;
  if (Math.abs(b - h) < 2) return kachel(cv, planVon(x));
  /* breites Feld: Stoff ohne Bewegung */
  const p = planVon(x), d = Math.min(devicePixelRatio || 1, 2), g = cv.getContext("2d"), z = 3, s = h / z, sp = Math.ceil(b / s);
  cv.width = b * d; cv.height = h * d; g.scale(d, d); maleGrund(g, b, h, p);
  for (let r = 0; r < z; r++) for (let c = 0; c < sp; c++) { g.save(); if (p.zuege.includes("Lösen")) { g.beginPath(); g.rect(c * s, r * s, s, s); g.clip(); } maleZelle(g, c * s, r * s, s, zelle(p, r, c, z, sp), p); g.restore(); }
}
const ornamente = (w = blick) => $$("canvas[data-orn]", w).forEach(c => seher.observe(c));
Zeichen.hoerer.add(() => ornamente());
/* Listen bleiben ruhig: nur die Farbe der Abteilung, kein Zeichen. Es entfaltet sich erst in der geöffneten Übung und im Teppich. */
const nummer = x => `<b class="nummer" style="background:${FARBEN[x.a][0]};color:${FARBEN[x.a][2]}" aria-hidden="true">${x.w ? "+" : x.nr}</b>`;
const abt = a => T.abteilungen.find(e => e.id === a);
/* Bildtafel: Ausschnitt aus einem gemeinfreien Werk, immer mit dem Nachweis zu genau diesem Werk */
const tafel = (w, spaet = true) => `<img src="bilder/tafel-${w}.jpg" width="640" height="800" alt=""${spaet ? ' loading="lazy"' : ""}>`;
const nachweis = i => { const w = T.tafelwerke[i]; return `Ausschnitt: ${esc(w.von)}, <a href="${link(w.url)}" target="_blank" rel="noopener">${esc(w.titel)}</a>, ${esc(w.jahr)}`; };
/* Jedes Mal ein anderes Werk: Zufall unter denen, die am längsten nicht zu sehen waren */
const tafelwahl = auswahl => { const da = new Set(auswahl), g = lies("tafeln", []).filter(i => T.tafelwerke[i]), neu = auswahl.filter(i => !g.includes(i)), w = neu.length ? neu[Math.floor(Math.random() * neu.length)] : g.find(i => da.has(i)); merke("tafeln", [...g.filter(i => i !== w), w].slice(-40)); return w; };
const titelfeld = (a, h, p, oben = "", b = tafelwahl(abt(a).tafeln)) => `<header class="titelfeld" ${grund(a)}><div class="spalte"><div>${oben}<h1>${h}</h1>${p ? `<p class="serif">${p}</p>` : ""}</div></div>${tafel(b, false)}<p class="nachweis">${nachweis(b)}</p></header>`;
const farbe = a => `<i class="farbe" style="background:${FARBEN[a][0]}" aria-hidden="true"></i>`;
const grund = a => `style="background:${FARBEN[a][0]};color:${FARBEN[a][2]}"`;
const stoffNeu = (cv, p, o) => { const s = new Stoff(cv, p, o); stoffe.push(s); return s; };

/* ---------- Filter ---------- */
const KURZ = { k3: ["bis 3 Min.", 3], k5: ["bis 5 Min.", 5], k10: ["bis 10 Min.", 10] };
const leer = () => ({ q: "", zeit: [], al: [], se: [], si: [], weg: [], th: [], e: [], h: [], w: [], a: [], extra: [] });
let F = leer(), offen = null, teppich = false, gezeigt = 30;
const EIG = { "alltagstauglich": "alltagstauglich", "angeleitet": "mit Anleitung", "nur mit Fachperson": "nur mit Fachperson" };
const WEG = { "lösen": "löst zu feste Form", "halten": "gibt Form und Halt", "beides": "je nach Dosis" };
const GRUPPEN = [
  { id: "zeit", name: "Zeit", teile: () => [["zeit", "Kurze Form", Object.entries(KURZ).map(([k, v]) => [k, v[0]])], ["zeit", "Ganze Übung", Object.entries(T.format)]], hinweis: "Die 365 Übungen gibt es kurz (höchstens 10 Minuten) und ganz. Bei den weiteren Übungen ist die Zeit geschätzt." },
  { id: "al", name: "Alter", teile: () => [["al", "Alter", Object.entries(T.alter)]] },
  { id: "se", name: "Wo und mit wem", teile: () => [["se", "Ort und Rahmen", Object.entries(T.setting)]] },
  { id: "si", name: "Sinn und Körper", teile: () => { const s = k => k.map(i => [i, T.sinne[i]]); return [["si", "Körper", s(["tasten", "bewegung", "gleichgewicht", "innen", "temperatur"])], ["si", "Weitere Sinne", s(["sehen", "hoeren", "riechen", "schmecken"])], ["si", "Dazwischen", s(["zeit", "raum", "sozial", "sprache"])], ["extra", "Ohne", [["blind", "ohne Sehen"]]]]; }, hinweis: "Mehrere Sinne zusammen: Es bleibt, was alle verbindet." },
  { id: "weg", name: "Umformung", teile: () => [["r", "Richtung", Object.entries(WEG)], ["z", "Was mit dem Zeichen geschieht", Object.entries(ZUEGE).map(([k, v]) => [k, v.name])]] },
  { id: "th", name: "Thema", teile: () => [["th", "Thema", T.themen.map(t => [t, t])], ["a", "Abteilung", T.abteilungen.map(a => [a.id, a.name])]] },
  { id: "e", name: "Begleitung und Herkunft", teile: () => [["e", "Begleitung", Object.entries(EIG)], ["h", "Herkunft", Object.keys(T.herkunft).map(k => [k, k])], ...(L.some(x => x.w) ? [["w", "Sammlung", [["kern", "Die 365"], ["weitere", "Weitere Übungen"]]]] : [])], hinweis: "«Belegt» heisst: In einer Quelle beschrieben. Es heisst nicht, dass die Wirkung nachgewiesen ist." }
];
const PRUEF = {
  zeit: (x, v) => v.some(k => KURZ[k] ? x.m <= KURZ[k][1] && !(x.w && x.f === "reihe") : x.f === k), al: (x, v) => v.some(k => x.al.includes(k)), se: (x, v) => v.some(k => x.se.includes(k)),
  si: (x, v) => v.every(k => x.si.includes(k)), r: (x, v) => v.includes(x.r), z: (x, v) => v.some(k => x.z.includes(k)), th: (x, v) => v.some(k => x.th.includes(k)),
  a: (x, v) => v.includes(x.a), e: (x, v) => v.includes(x.e), h: (x, v) => v.includes(x.h), w: (x, v) => v.includes(x.w ? "weitere" : "kern"), extra: (x, v) => v.every(k => k === "blind" ? !x.si.includes("sehen") : gemerkt.has(x.k))
};
const falte = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const gesucht = () => { const e = F.q.trim() ? Suche.suche(F.q, L) : null; return e && !e.leer ? e : null; };
const treffer = (f = F) => { const e = gesucht(), felder = Object.keys(PRUEF).filter(k => f[k]?.length), r = L.filter(x => (!e || e.werte.has(x)) && felder.every(k => PRUEF[k](x, f[k]))); return e ? r.sort((a, b) => e.werte.get(b) - e.werte.get(a) || a.nr - b.nr) : r; };
const setze = o => { F = { ...leer(), ...o }; offen = null; gezeigt = 30; };
const name = (feld, k) => GRUPPEN.flatMap(g => g.teile()).filter(t => t[0] === feld).flatMap(t => t[2]).find(o => o[0] === k)?.[1] || (k === "gemerkt" ? "gemerkt" : k);
const aktive = () => Object.keys(PRUEF).flatMap(f => (F[f] || []).map(k => [f, k]));

const stufe = x => x.e === "alltagstauglich" ? "" : ` · <span class="stufe">${esc(EIG[x.e])}</span>`;
// In Listen nur ganze Sätze zeigen, nie mitten im Satz abschneiden
const knapp = t => { let r = ""; for (const s of t.split(/(?<=[.!?]) /)) { if (r && r.length + s.length > 120) break; r = (r + " " + s).trim(); } return r; };
// Steht das gesuchte Wort weder im Titel noch im Kurztext, zeigt eine Zeile, wo es vorkommt
const fundstelle = (x, e) => { const da = t => Suche.markiere(t, e, esc).includes("<mark>"); if (!e?.wort.length || da(x.t) || da(knapp(x.kb))) return ""; const s = [x.kb, x.kf, x.mat || "", x.roh || ""].flatMap(t => t.split(/(?<=[.!?]) /)).find(da); if (!s) return ""; const w = s.split(" "), i = w.findIndex(da), von = Math.max(0, i - 7), bis = Math.min(w.length, i + 9); return `<p class="fund">${von ? "… " : ""}${Suche.markiere(w.slice(von, bis).join(" "), e, esc)}${bis < w.length ? " …" : ""}</p>`; };
/* Bei den weiteren Übungen ist die Dauer geschätzt */
const zeitVon = x => (x.w && /^\d/.test(x.d) ? "etwa " : "") + x.d;
const eintrag = (x, e) => `<a class="eintrag" href="#${x.k}">${nummer(x)}<div><h3>${Suche.markiere(x.t, e, esc)}</h3><p>${Suche.markiere(knapp(x.kb), e, esc)}</p>${fundstelle(x, e)}<p class="klein">${x.w ? esc(zeitVon(x)) : `kurz ${x.m} Min. · ganz ${esc(x.d)}`}${stufe(x)}</p></div></a>`;

function finden() {
  blick.innerHTML = `<div id="abteilung"></div><div class="spalte finden"><h1 class="riese">Finden</h1><p class="klemmt"><a href="#klemmt">Wo klemmt es gerade?</a>${L.length > kern.length ? `<a href="#finden" data-setze='{"w":["weitere"]}'>Weitere Übungen</a>` : ""}</p>
    <form class="suche" role="search"><input id="suchwort" type="search" placeholder="Was suchst du?" aria-label="Suchen nach Gefühl, Material, Buch, Kunst oder Nummer" enterkeyhint="search" autocomplete="off"></form><p class="klein" id="verstanden" role="status"></p>
    <div class="wischen" id="gruppen"></div><div id="feld"></div><div class="stand"><strong id="anzahl" role="status"></strong><div class="reihe">
    <button class="knopf" id="ziehen">Eine ziehen</button><button class="knopf" id="art"></button></div></div>
    <div class="reihe" id="aktiv"></div><div id="ergebnis"></div></div>`;
  $("#suchwort").value = F.q;
  let warte; $("#suchwort").oninput = e => { F.q = e.target.value; gezeigt = 30; clearTimeout(warte); warte = setTimeout(() => { if (ich === "finden") stand(); }, 140); };
  $("#verstanden").onclick = e => { const b = e.target.closest("[data-q]"); if (b) { F.q = $("#suchwort").value = b.dataset.q; gezeigt = 30; stand(); } };
  $(".suche").onsubmit = e => { e.preventDefault(); $("#suchwort").blur(); };
  $("#ziehen").onclick = () => { let r = treffer(); r = r.filter(x => x.e === "alltagstauglich" || (x.e === "angeleitet" && F.e.includes(x.e))); if (r.length) gehe(r[Math.floor(Math.random() * r.length)].k); else sage("Hier passt nichts, das sich ohne Begleitung ziehen lässt."); };
  $("#art").onclick = () => { teppich = !teppich; stand(true); };
  $("#gruppen").onclick = e => { const b = e.target.closest("[data-g]"); if (!b) return; if (b.dataset.g === "gemerkt") { F.extra = F.extra.includes("gemerkt") ? F.extra.filter(k => k !== "gemerkt") : [...F.extra, "gemerkt"]; gezeigt = 30; } else offen = offen === b.dataset.g ? null : b.dataset.g; const links = $("#gruppen").scrollLeft; stand(); $("#gruppen").scrollLeft = links; $(`#gruppen [data-g="${b.dataset.g}"]`)?.focus({ preventScroll: true }); };
  const schalte = e => { const b = e.target.closest("[data-f]"); if (!b) return; const { f, k } = b.dataset; F[f] = (F[f] || []).includes(k) ? F[f].filter(x => x !== k) : [...(F[f] || []), k]; gezeigt = 30; stand(); $(`#feld [data-f="${f}"][data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true }); };
  $("#feld").onclick = e => { if (e.target.closest("[data-zu]")) { offen = null; stand(); $(".suche").scrollIntoView({ block: "start" }); $("#anzahl").focus?.(); } else schalte(e); };
  $("#aktiv").onclick = e => { if (e.target.closest("#alles")) { setze({}); $("#suchwort").value = ""; stand(); } else schalte(e); };
  stand(true);
}
let mehrSeher;
function stand(neu) {
  const r = treffer(), an = new Set(r.map(x => x.k)), zahlIn = g => g.teile().map(t => t[0]).filter((v, i, a) => a.indexOf(v) === i).reduce((s, f) => s + (f === "extra" ? F.extra.filter(k => k === "blind").length : (F[f] || []).length), 0);
  $("#gruppen").innerHTML = GRUPPEN.map(g => { const n = zahlIn(g); return `<button class="chip" data-g="${g.id}" aria-expanded="${offen === g.id}">${g.name}${n ? ` <small>${n}</small>` : ""}</button>`; }).join("") + `<button class="chip" data-g="gemerkt" aria-pressed="${F.extra.includes("gemerkt")}">Gemerkt <small>${gemerkt.size}</small></button>`;
  const g = GRUPPEN.find(x => x.id === offen);
  $("#feld").innerHTML = !g ? "" : `<div class="feld">${g.hinweis ? `<p class="klein">${g.hinweis}</p>` : ""}${g.teile().map(([f, t, o]) => `<h3>${t}</h3><div class="reihe" role="group" aria-label="${t}">${o.map(([k, n]) => {
    const da = (F[f] || []).includes(k), z = PRUEF[f] === PRUEF.si || f === "extra" ? treffer({ ...F, [f]: da ? F[f] : [...(F[f] || []), k] }).length : treffer({ ...F, [f]: [k] }).length;
    return z || da ? `<button class="chip" data-f="${f}" data-k="${esc(k)}" aria-pressed="${da}">${esc(n)} <small>${z}</small></button>` : ""; }).join("") || `<span class="klein">Hier passt im Moment nichts.</span>`}</div>`).join("")}<button class="knopf voll fertig" data-zu>${r.length === 1 ? "1 Übung" : r.length + " Übungen"} zeigen</button></div>`;
  $("#anzahl").textContent = r.length === L.length ? `Alle 365${L.length > 365 ? ` und ${L.length - 365} weitere` : ""}` : r.length === 1 ? "1 Übung" : `${r.length} Übungen`;
  const ge = gesucht(), satz = [];
  if (ge) {
    if (ge.statt.length) satz.push(`Gesucht ist ${ge.statt.map(([a, b]) => `«${esc(b)}» statt «${esc(a)}»`).join(" und ")}.`);
    if (ge.teil) satz.push("Keine Übung enthält alle Wörter. Diese kommen deiner Suche am nächsten.");
    if (ge.min) satz.push(`Nur Übungen in höchstens ${ge.min} Minuten.`);
    if (ge.ohne.length) satz.push(`Übungen mit ${ge.ohne.map(w => `«${esc((F.q.match(/[\p{L}]+/gu) || []).find(o => Suche.glatt(o).trim() === w) || w)}»`).join(" oder ")} sind weggelassen.`);
  }
  $("#verstanden").innerHTML = F.q.trim() ? satz.join(" ") : `Zum Beispiel ${["Wut", "Ton für Kinder", "5 Minuten ohne Papier"].map(w => `<button data-q="${w}">${w}</button>`).join(", ")}`;
  $("#art").textContent = teppich ? "Als Liste" : "Als Teppich";
  const eine = F.a.length === 1 ? F.a[0] : ""; if ($("#abteilung").dataset.a !== eine) { $("#abteilung").dataset.a = eine; $("#abteilung").innerHTML = eine ? titelfeld(eine, esc(abt(eine).name), esc(abt(eine).beschreibung)).replaceAll("h1>", "h2>") : ""; } $(".finden h1").classList.toggle("nurlesen", !!eine);
  const a = aktive(); $("#aktiv").innerHTML = a.length || F.q ? a.map(([f, k]) => `<button class="chip" data-f="${f}" data-k="${esc(k)}" aria-label="${esc(name(f, k))} entfernen">${esc(name(f, k))}&nbsp;×</button>`).join("") + `<button class="chip" id="alles">Alles zurücksetzen</button>` : "";
  const e = $("#ergebnis");
  if (teppich) {
    if (neu || !$(".teppich", e)) { e.innerHTML = `<p class="klein" style="margin-block:8px 14px">Ein Zeichen, 365 Fortsetzungen. Jedes Feld ist eine Übung.</p><div class="teppich">${kern.map(x => `<a href="#${x.k}" title="${esc(x.t)}" aria-label="${esc(x.t)}">${orn(x)}</a>`).join("")}</div>`; ornamente(e); }
    $$(".teppich a", e).forEach((n, i) => { const da = an.has(kern[i].k); n.classList.toggle("aus", !da); n.tabIndex = da ? 0 : -1; da ? n.removeAttribute("aria-hidden") : n.setAttribute("aria-hidden", "true"); });
    return;
  }
  e.innerHTML = r.length ? `<div class="liste">${r.slice(0, gezeigt).map((x, i) => (!ge && x.w && !r[i - 1]?.w && !(F.w.length === 1 && F.w[0] === "weitere") ? `<h2 class="weitere">Weitere Übungen</h2>` : "") + eintrag(x, ge)).join("")}</div>${r.length > gezeigt ? `<p id="mehr" class="leer"><button class="knopf">Weitere zeigen</button></p>` : ""}`
    : `<p class="leer serif">${F.extra.includes("gemerkt") && !gemerkt.size ? "Noch nichts gemerkt. Auf jeder Übung gibt es den Knopf «Merken»." : "Diese Verbindung gibt es noch nicht. Nimm eine Auswahl weg oder suche ein anderes Wort."}</p>`;
  mehrSeher?.disconnect();
  const m = $("#mehr"), nach = () => { const s = scrollY; gezeigt += 30; stand(); scrollTo(0, s); };
  if (m) { $("button", m).onclick = nach; mehrSeher = new IntersectionObserver(q => q[0].isIntersecting && nach(), { rootMargin: "600px" }); mehrSeher.observe(m); }
}

/* ---------- Start ---------- */
const PRESETS = [["3 Minuten", { zeit: ["k3"] }], ["Ohne Sehen", { extra: ["blind"] }], ["Mit Kindern unter 6", { al: ["0-3", "3-6"] }], ["Klang und Bewegung", { si: ["hoeren", "bewegung"] }], ["Riechen", { si: ["riechen"] }], ["Draussen", { se: ["oeffentlich"] }],
  ["In der Gruppe", { se: ["gruppe"] }], ["Im Bett und mit wenig Kraft", { a: ["lagen"] }], ["Traum", { th: ["Traum und Schlaf"] }], ["Ego-State", { th: ["Innere Anteile (Ego-State)"] }], ["Medien und KI", { th: ["Medien und KI"] }]];
function heute() {
  const r = kern.filter(x => x.e === "alltagstauglich").sort((a, b) => zahl(a.k + "tag") - zahl(b.k + "tag")), d = new Date();
  return r[Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % r.length];
}
let zugJetzt = "", startRest = null, verweht = null;
const GETAN = { "Wiederholen": "wiederholt", "Abweichen": "an einer Stelle anders", "Lösen": "als Ausschnitt", "Übersetzen": "in Punkte und Töne übersetzt", "Verkörpern": "mit breiter Hand nachgefahren", "Weitergeben": "von Feld zu Feld abgezeichnet", "Rahmen und wiederkehren": "als Rahmen" };
/* Der Anfang: leerer Sand und ein Satz. Danach zeigt jeder Schritt nur eine Sache:
   1 zeichnen, 2 fest oder lose, 3 eine Verwandlung nach der anderen, 4 eine Übung nach der anderen. */
let schritt = 1, gefuehl = "", beispiel = false, zugNr = 0, uebungNr = 0;
const RICHTUNG = { fest: ["Lösen", "Abweichen", "Weitergeben", "Übersetzen"], lose: ["Wiederholen", "Rahmen und wiederkehren", "Verkörpern", "Weitergeben"] };
const KURZZUG = { "Lösen": ["Dein Zeichen löst sich auf", "Du siehst nur noch Ausschnitte davon. Vielleicht entdeckst du darin etwas Neues."], "Abweichen": ["Ein Zeichen tanzt aus der Reihe", "Alle Zeichen bleiben gleich, nur eines verändert sich."], "Übersetzen": ["Dein Zeichen wird zu Klang", "Aus der Linie werden Punkte, und jeder Punkt klingt als Ton."], "Weitergeben": ["Dein Zeichen wird weitergegeben", "Jedes Feld zeichnet das vorherige ab. So verändert es sich nach und nach."], "Wiederholen": ["Dein Zeichen wiederholt sich", "Es steht nun in Ringen um eine Mitte. Tippe auf das Bild, dann wandert die Mitte dorthin."], "Rahmen und wiederkehren": ["Dein Zeichen wird zum Rahmen", "Es umgibt eine freie Mitte und gibt ihr Halt."], "Verkörpern": ["Dein Zeichen wird breit und kräftig", "Es sieht aus, als hättest du es mit der ganzen Hand gezogen."] };
/* Übungen zum gewählten Zug, reihum aus verschiedenen Abteilungen, ohne Begleitung machbar */
function vorschlaege() {
  const r = gefuehl === "lose" ? "halten" : "lösen", rang = x => x.r === r ? 0 : x.r === "beides" ? 1 : 2, tag = new Date().toDateString(), je = {};
  return L.filter(x => x.e === "alltagstauglich" && x.z.includes(zugJetzt)).sort((a, b) => rang(a) - rang(b) || zahl(a.k + tag) - zahl(b.k + tag)).map(x => [je[x.a] = (je[x.a] || 0) + 1, x]).sort((a, b) => a[0] - b[0]).map(e => e[1]);
}
function start() {
  document.body.classList.add("fuehrt");
  blick.innerHTML = `<div class="start"><div class="sand"><canvas class="stoff" id="feldstoff" role="img" aria-label="Sandfläche zum Zeichnen mit dem Finger"></canvas><canvas class="druck" id="druck" role="img" aria-label="Dein Zeichen als Druckgrafik"></canvas><h1>Zeichne mit dem Finger in den Sand</h1><section id="weg"></section></div><div id="rest"></div></div>`;
  let tb = null; /* je Besuch der Startseite ein anderes Werk */
  const rest = () => { if (!L.length || schritt < 4) { $("#rest").innerHTML = ""; if (L.length && schritt === 4) male(); return; } const h = heute(); tb ??= tafelwahl(Object.keys(T.tafelwerke)); $("#rest").innerHTML = `
    <section class="heute" ${grund(h.a)}><figure>${tafel(tb)}<figcaption class="nachweis">${nachweis(tb)}</figcaption></figure><div><h2>Für heute</h2><h3><a href="#${h.k}">${esc(h.t)}</a></h3><p class="serif">${esc(h.kf)}</p>${h.v ? `<p><b>Vorsicht:</b> ${esc(h.v)}</p>` : ""}<p class="unterzeile">${h.m} Minuten · ${esc(abt(h.a).name)}</p></div></section>
    <section class="spalte schnell"><h2 class="leise">Direkt zu</h2><ul><li><a href="#klemmt">Wo klemmt es gerade?</a></li>${PRESETS.map(([n, f]) => `<li><a href="#finden" data-setze="${esc(JSON.stringify(f))}">${n}</a></li>`).join("")}</ul></section>
    <section><h2 class="spalte riese">21 Abteilungen</h2>${mosaik()}</section>`;
  };
  const knopf = (tat, wort, voll) => `<button class="knopf${voll ? " voll" : ""}" data-tat="${tat}">${wort}</button>`;
  let hilfe = false, uhr = 0;
  const male = () => {
    const da = !st.leer, W = $("#weg"); let t = "";
    if (schritt === 1 && !da) t = verweht ? `<div class="taten">${knopf("holen", "Mein Zeichen zurückholen")}</div>` : `<div class="taten${hilfe ? "" : " spaeter"}">${knopf("beispiel", "Zeig mir ein Beispiel")}</div>`;
    if (schritt === 1 && da) t = `<div class="tafel zeichnen"><h2 tabindex="-1">${st.modus === "streichen" ? "Streiche mit dem Finger weg, was dir nicht gefällt" : "Zeichne weiter, bis dir dein Zeichen gefällt"}</h2><div class="taten"><button class="knopf" data-tat="glatt" aria-pressed="${st.modus === "streichen"}">${st.modus === "streichen" ? "Weiterzeichnen" : "Glattstreichen"}</button>${knopf("neu", "Neu beginnen")}${knopf("weiter", "Weiter", 1)}</div></div>`;
    if (schritt === 2) t = `<div class="tafel"><h2 tabindex="-1">Wie wirkt dein Zeichen auf dich?</h2><p>Tippe auf das Wort, das besser passt.</p></div><div class="tore"><button class="tor loesen" data-gefuehl="fest">${knaeuel()}<strong>Eher fest</strong></button><button class="tor halten" data-gefuehl="lose">${faeden()}<strong>Eher lose</strong></button></div>`;
    if (schritt === 3) t = `<div class="tafel"><h2 tabindex="-1">${KURZZUG[zugJetzt][0]}</h2><p>${KURZZUG[zugJetzt][1]}</p><div class="taten">${knopf("anders", "Anders verwandeln")}${knopf("weiter", "Weiter", 1)}</div></div>`;
    if (schritt === 4) { const v = L.length ? vorschlaege() : [], x = v[uebungNr % v.length]; t = x ? `<div class="tafel uebung" ${grund(x.a)}><p>Diese Übung passt dazu. ${x.w ? `Dauer: ${esc(zeitVon(x).replace(/\.$/, ""))}.` : `Sie dauert ${x.m} ${x.m === 1 ? "Minute" : "Minuten"}.`}</p><h2 tabindex="-1">${esc(x.t)}</h2><p class="serif">${esc(x.kf)}</p><div class="taten">${knopf("andere", "Andere Übung")}<a class="knopf voll" href="#${x.k}">Übung öffnen</a></div></div>` : `<div class="tafel"><h2 tabindex="-1">Die Übungen werden geladen …</h2></div>`; }
    W.innerHTML = (schritt > 1 ? `<button class="zurueck" data-tat="zurueck"><i class="links">→</i> Zurück</button>` : "") + t; W.classList.toggle("offen", schritt > 1 || da);
    $(".sand").classList.toggle("muster", schritt > 1 || da); $("#tonknopf").hidden = schritt === 1 && !da;
  };
  /* Neu zeichnen, ohne dass die Tastatur ihren Platz verliert */
  const auffrischen = () => { const w = document.activeElement?.dataset?.tat; male(); if (w) ($(`#weg [data-tat="${w}"]`) || $("#weg h2") || $("#weg button"))?.focus({ preventScroll: true }); sage([...$$("#weg h2, #weg .tafel > p")].map(e => e.textContent).join(". ") || "Zeichne mit dem Finger in den Sand"); };
  const st = new Sand($("#feldstoff"), { gemalt: () => { beispiel = false; auffrischen(); }, geaendert: () => { if (st.leer) st.modus = "zeichnen"; auffrischen(); } }); st.leer = !Zeichen.eigen && !beispiel; stoffe.push(st);
  /* Ab dem dritten Schritt wechselt das Medium: vom Sand zur Druckgrafik auf Papier */
  const blatt = new Druck($("#druck")); stoffe.push(blatt);
  const drucke = still => blatt.zeige(zugJetzt, innerWidth < 860 ? $("#weg .tafel")?.offsetHeight || 205 : 0, still, () => st.ruhen(true));
  const spiel = () => { if (Klang.an) Klang.lied(zugJetzt ? [zugJetzt] : [], zugJetzt ? blatt : st, () => {}); };
  const zug = z => { zugJetzt = z; Klang.halt(); if (!z) { blatt.leere(); st.ruhen(false); } };
  /* Bei der Frage nach der Wirkung bleibt das ganze Zeichen über der Tafel sichtbar: Es rückt nach oben, zu grosse werden kleiner */
  const einpassen = () => {
    const cv = $("#feldstoff"); if (schritt > 2 || !st.W) return;
    if (schritt === 1 || innerWidth >= 860) { cv.style.transform = ""; if (st.sicht) { st.sicht = null; st.zeige(true); } return; }
    const p = Zeichen.striche.flat(), { k, x0, y0, q, W, R } = st, x = p.map(e => e[0]), y = p.map(e => e[1]), rand = R * 1.8, unten = $("#weg").offsetHeight / q, frei = st.h / q - unten;
    const o = Math.min(...y), u = Math.max(...y), hoch = (u - o) * k + rand * 2, weit = Math.max(0, y0 + (o + u) / 2 * k - frei / 2), passt = hoch <= frei && weit <= unten - 48 / q;
    cv.style.transform = passt ? `translateY(${-weit * q}px)` : "";
    if (passt) { if (st.sicht) { st.sicht = null; st.zeige(true); } return; }
    const f = Math.min(1, (frei - rand * 2) / Math.max(.01, (u - o) * k)); st.sicht = { k: k * f, x0: W / 2 - (Math.min(...x) + Math.max(...x)) / 2 * k * f, y0: frei / 2 - (o + u) / 2 * k * f, f: Math.max(.6, f) }; st.zeige(true);
  };
  onresize = () => { if (st.cv.isConnected) einpassen(); };
  const zu = n => {
    Klang.halt(); schritt = n; st.modus = "zeichnen"; if (n < 3 && zugJetzt) zug(""); st.festhalten(n > 1); male(); einpassen(); rest(); if (scrollY > 8) scrollTo({ top: 0, behavior: RUHIG.matches ? "auto" : "smooth" });
    $("#weg h2")?.focus({ preventScroll: true }); if (n === 2) spiel();
  };
  const verwandle = () => { zug(RICHTUNG[gefuehl][zugNr % 4]); };
  $("#weg").onclick = e => {
    const b = e.target.closest("button"); if (!b) return; const { tat, gefuehl: g } = b.dataset; Rieseln.wecken();
    if (g) { gefuehl = g; zugNr = 0; verwandle(); zu(3); drucke(); spiel(); }
    else if (tat === "glatt") { st.modus = st.modus === "streichen" ? "zeichnen" : "streichen"; auffrischen(); }
    else if (tat === "neu") { if (Zeichen.eigen && Zeichen.striche.length) verweht = Zeichen.striche; beispiel = false; st.modus = "zeichnen"; st.wind(); }
    else if (tat === "holen") { Zeichen.setzen(verweht); verweht = null; st.leer = false; st.laut = true; st.zeige(); auffrischen(); }
    else if (tat === "beispiel") { Zeichen.naechsteVorlage(); beispiel = true; st.leer = false; st.laut = true; st.zeige(); auffrischen(); }
    else if (tat === "anders") { zugNr++; verwandle(); auffrischen(); drucke(); spiel(); }
    else if (tat === "andere") { uebungNr++; auffrischen(); }
    else if (tat === "weiter") { if (schritt === 3) uebungNr = 0; zu(schritt + 1); }
    else if (tat === "zurueck") zu(schritt - 1);
  };
  st.festhalten(schritt > 1); male(); rest(); if (zugJetzt) drucke(true); else if (schritt === 2) setTimeout(einpassen, 60); startRest = () => { if (schritt === 4) male(); rest(); };
  const sand = $(".sand"); sand.addEventListener("pointerdown", e => { if (schritt === 1 && !e.target.closest("#weg")) sand.classList.add("malt"); }); ["pointerup", "pointercancel"].forEach(n => sand.addEventListener(n, () => sand.classList.remove("malt")));
  /* Wer eine Weile nicht zeichnet, bekommt ein Angebot */
  uhr = setTimeout(() => { hilfe = true; $("#weg .spaeter")?.classList.remove("spaeter"); }, 12000); $("#feldstoff").addEventListener("pointerdown", () => clearTimeout(uhr), { once: true });
}
const mosaik = () => `<div class="mosaik">${T.abteilungen.map(a => `<a href="#finden" data-setze='{"a":["${a.id}"]}' ${grund(a.id)}>${tafel(a.tafeln[0])}<span><strong>${esc(a.name)}</strong><small>${a.anzahl} Übungen</small></span></a>`).join("")}</div><p class="spalte klein" style="margin-top:12px">Ausschnitte aus gemeinfreien Werken. <a href="#haltung">Bildnachweis</a></p>`;

/* Zwei Federzeichnungen: ein Knäuel, das nicht weiterkann, und lose Fäden ohne Rand */
const feder = (d, k) => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" class="${k}" aria-hidden="true"><path d="${d}"/></svg>`;
const knaeuel = () => { let d = ""; for (let i = 0; i <= 620; i++) { const t = i / 620 * Math.PI * 2, r = 74 + 40 * Math.sin(t * 13 + 1) + 22 * Math.sin(t * 5.0 + 2), a = t * 11 + .7 * Math.sin(t * 7); d += `${i ? "L" : "M"}${(262 + r * 1.12 * Math.cos(a)).toFixed(1)} ${(128 + r * .86 * Math.sin(a + .5 * Math.sin(t * 3))).toFixed(1)}`; } return feder(d, "knaeuel"); };
const faeden = () => { const z = wuerfel(12); let d = ""; for (let i = 0; i < 15; i++) { let x = z() * 380, y = 14 + z() * 250, w = z() * 6.28; d += `M${x.toFixed(1)} ${y.toFixed(1)}`; const n = 5 + z() * 22, k = (z() - .5) * .32; for (let j = 0; j < n; j++) { w += k + (z() - .5) * .35; x += Math.cos(w) * 7; y += Math.sin(w) * 7; d += `L${x.toFixed(1)} ${y.toFixed(1)}`; } } return feder(d, "faeden"); };

/* ---------- Eine Intervention ---------- */
/* Drei Anschlüsse, aus der Übung selbst abgeleitet, nie aus Angaben über eine Person */
function folgen(x, d) {
  const frei = y => y.k !== x.k && y.e !== "nur mit Fachperson", nah = (a, s) => a.sort((p, q) => zahl(p.k + x.k + s) - zahl(q.k + x.k + s))[0], r = [], nimm = (y, w) => { if (y && !r.some(e => e[0] === y)) r.push([y, w]); };
  nimm(nachK[d.verwandt[0]] || nah(L.filter(y => frei(y) && y.a === x.a && y.z.some(z => x.z.includes(z))), "a") || nah(L.filter(y => frei(y) && y.a === x.a), "a"), "Verwandt, einen Schritt daneben");
  const neu = nah(L.filter(y => frei(y) && y.a !== x.a && y.z.some(z => x.z.includes(z)) && y.si.some(s => !x.si.includes(s) && !["sehen", "sprache"].includes(s))), "s");
  if (!neu) nimm(nah(L.filter(y => frei(y) && y.a !== x.a && y.z.some(z => x.z.includes(z))), "z"), "Derselbe Zug, anderswo");
  if (neu) nimm(neu, `Derselbe Zug, dazu ${T.sinne[neu.si.find(s => !x.si.includes(s) && !["sehen", "sprache"].includes(s))]}`);
  nimm(nah(L.filter(y => frei(y) && y.a !== x.a && y.r === (x.r === "halten" ? "lösen" : "halten")), "g"), x.r === "halten" ? "Gegenrichtung: etwas lösen" : "Gegenrichtung: etwas halten");
  return r;
}
const werk = w => { const u = link(w.url), breit = w.b > w.h * 4, un = `<figcaption><b>${esc(w.titel)}</b>, ${esc(w.jahr)}<br>${esc(w.von)}<br>${u ? `<a href="${u}" target="_blank" rel="noopener">${esc(w.sammlung)}</a>` : esc(w.sammlung)}${w.b ? ", gemeinfrei oder CC0" : ". Bild nur dort zu sehen"}</figcaption>`; return `<figure${breit ? ' class="breit"' : ""}>${w.b ? `<img src="bilder/${esc(w.id)}.jpg" width="${w.b}" height="${w.h}" loading="lazy" alt="${esc(w.titel)}">` : ""}${un}</figure>`; };
const absatz = (t, titel) => t ? `<section class="abschnitt"><h2>${titel}</h2><p class="serif">${esc(t)}</p></section>` : "";
const liste = a => `<ol>${a.map(s => `<li>${esc(s)}</li>`).join("")}</ol>`;
async function intervention(x) {
  const lauf = ich; blick.innerHTML = `<canvas class="stoff band" role="img" aria-label="Ornament dieser Übung, antwortet auf Berührung"></canvas><div class="blatt" style="--ab:${FARBEN[x.a][0]};--ab-tinte:${FARBEN[x.a][2]}"><header class="kopffeld"><div class="spalte"><h1>${esc(x.t)}</h1></div></header><p class="laedt spalte">Wird geladen …</p></div>`;
  let d; try { d = (await daten(x.a)).find(e => e.k === x.k); } catch (e) { if (ich === lauf) $(".laedt").innerHTML = "Diese Übung konnte nicht geladen werden. Prüfe die Verbindung und öffne sie nochmals."; return; }
  if (ich !== lauf) return;
  const i = L.indexOf(x), vor = L[(i + L.length - 1) % L.length], nach = L[(i + 1) % L.length], ab = T.abteilungen.find(a => a.id === x.a), namen = (f, m) => x[f].map(k => esc(m[k] || k)).join(", ");
  blick.innerHTML = `<canvas class="stoff band" role="img" aria-label="Ornament dieser Übung, antwortet auf Berührung"></canvas>
  <article class="blatt" style="--ab:${FARBEN[x.a][0]};--ab-tinte:${FARBEN[x.a][2]}"><header class="kopffeld"><div class="spalte"><div class="zeichenzeile"><p>Hier siehst du ${Zeichen.eigen ? "dein" : "das"} Zeichen ${x.z.map(z => GETAN[z]).join(", ")}.</p><button class="knopf" id="bandton">Hören</button></div><div class="instrumente" id="instrumente" role="group" aria-label="Instrument wählen" hidden>${Object.entries(INSTRUMENTE).filter((_, i, a) => a.length > 1).map(([k, n]) => `<button data-i="${k}" aria-pressed="${k === Klang.instrument}">${n}</button>`).join("")}</div><div class="pfad"><a href="#finden" data-setze='{"a":["${x.a}"]}'>${esc(ab.name)}</a><span class="blaettern"><a href="#${vor.k}" aria-label="Vorherige: ${esc(vor.t)}"><i class="links">→</i></a><b>${x.w ? "+" : x.nr}</b><a href="#${nach.k}" aria-label="Nächste: ${esc(nach.t)}">→</a></span></div>
  <h1>${esc(x.t)}</h1>${x.w ? "" : `<p class="serif">${esc(x.kb)}</p>`}</div></header>
  <div class="spalte"><div class="zwei"><div>
    ${x.e === "nur mit Fachperson" ? `<p class="nurfach">Nur mit ausgebildeter Fachperson. Das gilt auch für die kurze Form.</p>` : x.e === "angeleitet" ? `<p class="nurfach">Braucht eine Leitung mit Erfahrung in diesem Feld.</p>` : ""}
    <div class="taten"><button class="knopf voll" id="begleiten">Schritt für Schritt</button><button class="knopf" id="merken" aria-pressed="${gemerkt.has(x.k)}"></button><button class="knopf" id="kopieren">Text kopieren</button></div>
    ${d.vorsicht ? `<section class="vorsicht"><h2>Vorsicht</h2><p>${esc(d.vorsicht)}</p></section>` : ""}
    ${/* Weitere Übungen haben nur eine Fassung: Kurztext und Kurzform sind dort wörtlich dieselben Schritte und stehen darum nur einmal da */ x.w ? "" : `<section class="abschnitt kurz"><h2>Kurze Fassung in ${x.m} ${x.m === 1 ? "Minute" : "Minuten"}</h2><p>${esc(x.kf)}</p></section>`}
    <section class="abschnitt"><h2>${x.w ? "So geht es" : "Die ganze Übung"}</h2><p>${esc((x.w ? "Dauer: " + zeitVon(x) : x.d).replace(/\.$/, ""))}. Material: ${d.material.map(esc).join(", ") || "keines"}.</p><ol class="schritte">${d.ablauf.map(s => `<li>${esc(s)}</li>`).join("")}</ol></section>
    ${absatz(d.wieder, "Später wieder aufnehmen")}
    ${d.ueblich || d.hinaus ? `<section class="abschnitt"><h2 class="nurlesen">Üblich und darüber hinaus</h2><div class="weiter">${d.ueblich ? `<div><h3>Fachstandard</h3><p>${esc(d.ueblich)}</p></div>` : ""}${d.hinaus ? `<div><h3>Darüber hinaus</h3><p class="serif">${esc(d.hinaus)}</p></div>` : ""}</div></section>` : ""}
    ${d.kunst || d.kunstoffen || d.werke.length ? `<section class="abschnitt"><h2>Kunst und Wahrnehmung</h2>${d.kunst ? `<p class="serif">${esc(d.kunst)}</p>` : ""}${d.kunstoffen ? `<p class="klein" style="margin-top:8px">Noch nicht geprüft: ${esc(d.kunstoffen)}</p>` : ""}${d.werke.length ? `<div class="werke">${[...d.werke].sort((a, b) => !!b.b - !!a.b).map(werk).join("")}</div>` : ""}</section>` : ""}
    ${absatz(d.theorie, x.w && d.quellen.length ? "Erfahrung aus dem Buch" : "Gedanke dahinter")}
  </div><div class="seite"><dl class="angaben"><dt>Alter</dt><dd>${namen("al", T.alter)}</dd><dt>Rahmen</dt><dd>${namen("se", T.setting)}</dd><dt>Sinne</dt><dd>${namen("si", T.sinne)}</dd><dt>Umformung</dt><dd>${x.z.map(z => esc(ZUEGE[z]?.name || z)).join(", ")}; ${esc(WEG[x.r])}</dd><dt>Begleitung</dt><dd>${esc(EIG[x.e])}</dd></dl>
    <section class="abschnitt"><h2>Herkunft</h2><p><b>${esc(x.h[0].toUpperCase() + x.h.slice(1))}.</b> ${esc(T.herkunft[x.h])}</p>${[d.hinweis, d.evidenz && "Belege: " + d.evidenz, d.quellenhinweis].filter(Boolean).map(t => `<p style="margin-top:8px">${esc(t)}</p>`).join("")}
    <div style="margin-top:16px">${d.quellen.length ? `<details open><summary>${d.quellen.length === 1 ? "1 Quelle" : d.quellen.length + " Quellen"}</summary><div><ul class="quellen">${d.quellen.slice(0, 4).map(quelle).join("")}</ul>${d.quellen.length > 4 ? `<button class="knopf" id="allequellen">Alle ${d.quellen.length} zeigen</button>` : ""}</div></details>` : `<p class="klein">Zu dieser Übung ist keine Quelle erfasst.</p>`}
    ${d.varianten.map(v => `<details><summary>Variante: ${esc(v.titel)}</summary><div>${v.eignung && v.eignung !== "alltagstauglich" ? `<p class="stufe">${esc(EIG[v.eignung] || v.eignung)}</p>` : ""}<p>${esc(v.kurzbeschreibung)}</p>${v.vorsicht ? `<p class="vorsicht"><b>Vorsicht:</b> ${esc(v.vorsicht)}</p>` : ""}${liste(v.ablauf || [])}<p class="klein">${esc(typeof v.dauer === "string" ? v.dauer : v.dauer?.text || "")}. Material: ${esc((v.material || []).join(", "))}</p>${v.darueber_hinaus ? `<p><b>Darüber hinaus:</b> ${esc(v.darueber_hinaus)}</p>` : ""}${v.kunst_und_wahrnehmungsbezug ? `<p><b>Kunst:</b> ${esc(v.kunst_und_wahrnehmungsbezug)}</p>` : ""}</div></details>`).join("")}
    ${d.pruefstand ? `<details><summary>Prüfstand dieser neuen Übung</summary><div>${[["Annahme", "annahme"], ["Einwand", "einwand"], ["Merkzeichen", "merkzeichen"], ["Abbrechen, wenn", "abbruch"]].map(([n, k]) => d.pruefstand[k] ? `<p><b>${n}:</b> ${esc(d.pruefstand[k])}</p>` : "").join("")}</div></details>` : ""}</div></section></div></div></div>
  <section class="danach"><h2 class="spalte riese">Was kann hier noch folgen?</h2><div class="folgen">${folgen(x, d).map(([y, w]) => `<a href="#${y.k}" ${grund(y.a)}><p>${esc(w)}</p><h3>${esc(y.t)}</h3></a>`).join("")}</div></section></article>`;
  const band = stoffNeu($(".band"), { ...planVon(x), allein: !RUHIG.matches }, { zelle: x.z.includes("Weitergeben") ? 88 : 150 }), bt = $("#bandton"); let laeuft = false;
  setTimeout(() => band.fort || band.setzeZug(x.z), 700);
  const vorspielen = () => { $("#instrumente").hidden = false; laeuft = Klang.lied(x.z, band, () => { laeuft = false; if (bt.isConnected) bt.textContent = "Hören"; }); bt.textContent = laeuft ? "Still" : "Ton geht hier nicht"; };
  bt.onclick = () => laeuft ? Klang.halt() : vorspielen();
  $("#instrumente").onclick = e => { const k = e.target.dataset.i; if (!k) return; Klang.halt(); Klang.instrument = k; merke("instrument", k); $$("#instrumente button").forEach(b => b.setAttribute("aria-pressed", b.dataset.i === k)); vorspielen(); };
  const m = $("#merken"), zeig = () => { m.textContent = gemerkt.has(x.k) ? "Gemerkt" : "Merken"; m.setAttribute("aria-pressed", gemerkt.has(x.k)); }; zeig();
  m.onclick = () => { gemerkt.has(x.k) ? gemerkt.delete(x.k) : gemerkt.add(x.k); merke("gemerkt", [...gemerkt]); zeig(); };
  $("#kopieren").onclick = async e => { const t = [x.t, x.e === "alltagstauglich" ? "" : `Begleitung: ${EIG[x.e]}`, !x.w && x.kb, d.vorsicht && `Vorsicht: ${d.vorsicht}`, !x.w && `Kurz (${x.m} Min.): ${x.kf}`, `${x.w ? "So geht es" : "Ganz"} (${zeitVon(x)}):`, ...d.ablauf.map((s, j) => `${j + 1}. ${s}`), d.wieder && `Später wieder aufnehmen: ${d.wieder}`, `Material: ${d.material.join(", ")}`, x.w && d.theorie && `Erfahrung aus dem Buch: ${d.theorie}`, d.hinaus && `Darüber hinaus: ${d.hinaus}`, d.kunst && `Kunst: ${d.kunst}`, `Herkunft: ${x.h}`, d.hinweis].filter(Boolean).join("\n\n"); try { await navigator.clipboard.writeText(t); e.target.textContent = "Kopiert"; } catch (f) { e.target.textContent = "Kopieren geht hier nicht"; } };
  $("#allequellen")?.addEventListener("click", e => { $(".quellen").innerHTML = d.quellen.map(quelle).join(""); e.target.remove(); });
  $("#begleiten").onclick = () => begleiten(x, d);
}
const quelle = q => `<li>${link(q.url) ? `<a href="${link(q.url)}" target="_blank" rel="noopener">${esc(q.angabe)}</a>` : esc(q.angabe)}<span>${esc(q.lesestand)}</span></li>`;

/* Schritt für Schritt: Mit jedem Schritt kommt eine Reihe Ornament dazu. Am Schluss: mehr oder fertig? */
function begleiten(x, d) {
  const D = $("#begleiter"); let schritte = null, i = -1, st;
  const zu = () => { st?.weg(); D.close(); };
  D.innerHTML = `<canvas class="band"></canvas><div class="gross" tabindex="-1"></div><div class="unten"></div>`; D.showModal();
  const p = { ...planVon(x) }; st = new Stoff($("canvas", D), p, { zelle: 70 });
  const zeig = () => {
    const g = $(".gross", D), u = $(".unten", D); st.anteil = schritte ? (schritte.length === 1 ? 1 : Math.min(1, i / (schritte.length - 1))) : 0; st.anstossen();
    if (!schritte) { g.innerHTML = `<p class="klein">${esc(x.t)}</p><p>${x.w ? "Die Übung führt dich Schritt für Schritt." : "Möchtest du die kurze oder die ganze Übung machen?"}</p>${d.vorsicht ? `<p class="klein" style="margin-top:18px"><b>Vorsicht:</b> ${esc(d.vorsicht)}</p>` : ""}${x.e !== "alltagstauglich" ? `<p class="klein"><b>Begleitung:</b> ${esc(EIG[x.e])}</p>` : ""}<p class="klein">Material: ${esc(d.material.join(", "))}</p>`; u.innerHTML = `<button class="knopf" data-t="zu">Schliessen</button><span class="reihe">${x.w ? "" : `<button class="knopf voll" data-t="kurz">Kurz, ${x.m} Min.</button>`}<button class="knopf voll" data-t="ganz">${x.w ? "Beginnen" : "Ganz"}</button></span>`; }
    else if (i < schritte.length) { g.innerHTML = `<p class="klein">${schritte.length > 1 ? `Schritt ${i + 1} von ${schritte.length}` : `Kurz, ${x.m} Min.`}</p><p>${esc(schritte[i])}</p>`; u.innerHTML = `<button class="knopf" data-t="zu">Aufhören</button><span class="reihe"><button class="knopf" data-t="zurueck">Zurück</button><button class="knopf voll" data-t="vor">Weiter</button></span>`; }
    else { g.innerHTML = `<p>Möchtest du weitermachen, oder ist es für dich fertig?</p><p class="klein" style="margin-top:16px">Beides ist gut. Du darfst das Blatt auch einfach liegen lassen.</p>${d.wieder ? `<p class="klein" style="margin-top:16px"><b>Später wieder aufnehmen:</b> ${esc(d.wieder)}</p>` : ""}`; u.innerHTML = `<button class="knopf voll" data-t="fertig">Fertig</button><button class="knopf voll" data-t="mehr">Weitermachen</button>`; }
    g.focus({ preventScroll: true }); g.scrollTop = 0;
  };
  $(".unten", D).onclick = e => { const t = e.target.dataset?.t; if (!t) return; if (t === "zu" || t === "fertig") return zu(); if (t === "mehr") { zu(); $(".folgen").scrollIntoView({ block: "center" }); return; }
    if (t === "kurz") { schritte = [x.kf]; i = 0; } if (t === "ganz") { schritte = d.ablauf; i = 0; } if (t === "vor") i++; if (t === "zurueck" && --i < 0) schritte = null; Klang.ton((i + 1) / 8, .5); zeig(); };
  D.oncancel = () => st.weg(); zeig();
}

/* ---------- Bögen ---------- */
async function boegen(nr) {
  const lauf = ich, B = await daten("boegen"); if (ich !== lauf) return;
  B.forEach(b => b.schritte.forEach(s => { s.farbe = nachK[s.k]?.a || "schwere"; }));
  if (!nr) {
    blick.innerHTML = `${titelfeld("gruppe", "Bögen", `${B.length} Abfolgen aus mehreren Übungen. Die Reihenfolgen sind Entwürfe und nicht erprobt. Jeder Bogen darf nach jedem Schritt aufhören.`)}<div class="spalte"><div class="boegen" style="margin-top:28px">${B.map((b, i) => `<a href="#bogen-${i + 1}"><b>${i + 1}</b><div><h2>${esc(b.titel)}</h2><p>${esc(b.lage)}</p><p class="klein">${esc(b.rhythmus)}</p></div><div class="spur">${b.schritte.map(s => farbe(s.farbe)).join("")}</div></a>`).join("")}</div></div>`;
  } else {
    const b = B[nr - 1]; if (!b) return gehe("boegen");
    blick.innerHTML = `${titelfeld(b.schritte[0].farbe, esc(b.titel), esc(b.lage), `<p class="pfad"><a href="#boegen">Alle Bögen</a></p>`)}<div class="spalte"><section class="vorsicht" style="margin-top:20px"><h2>Gut zu wissen</h2><p>${esc(b.gut_zu_wissen)}</p></section>
      <ol class="bogen" style="margin-top:20px">${b.schritte.map((s, j) => { const x = nachK[s.k]; return `<li><b class="nummer" style="background:${FARBEN[s.farbe][0]};color:${FARBEN[s.farbe][2]}" aria-hidden="true">${j + 1}</b><div><h3>${s.k ? `<a href="#${s.k}">${esc(s.t)}</a>` : esc(s.t)}</h3><p>${esc(s.wozu)}</p>${s.k ? (s.als === "Variante" ? `<p class="klein">Als Variante: ${esc(s.v || "siehe dort")}</p>` : "") + (x.e !== "alltagstauglich" ? `<p class="stufe">${esc(EIG[x.e])}</p>` : "") : s.text ? `<details><summary>Ablauf</summary><div>${s.text.eignung && s.text.eignung !== "alltagstauglich" ? `<p class="stufe">${esc(EIG[s.text.eignung] || s.text.eignung)}</p>` : ""}<p>${esc(s.text.kurzbeschreibung)}</p>${liste(s.text.ablauf)}<p class="klein">Material: ${esc((s.text.material || []).join(", "))}</p>${s.text.vorsicht ? `<p class="vorsicht"><b>Vorsicht:</b> ${esc(s.text.vorsicht)}</p>` : ""}</div></details>` : ""}</div></li>`; }).join("")}</ol>
      <dl class="angaben"><dt>Rhythmus</dt><dd>${esc(b.rhythmus)}</dd><dt>Bewegung</dt><dd>${esc(b.woran_man_eine_bewegung_merkt)}</dd><dt>Ausstieg</dt><dd>${esc(b.ausstieg)}</dd><dt>Herkunft</dt><dd>${esc(b.herkunft)}. ${esc(b.evidenz)}</dd></dl></div>`;
  }
}

/* ---------- Wo klemmt es gerade? Sechs Orte, je eine Frage, eine kleine Änderung und fünf Übungen ---------- */
const ORTFARBE = { bedeutung: "bedeutung", selbstbeobachtung: "klang", bild: "farbe", beziehung: "zuzweit", umgebung: "ort", form: "ornament" };
const verweis = u => `<a href="#${u.k}">${esc(u.t)}</a>${u.als === "Variante" ? " (als Variante)" : ""}`;
async function klemmt(id) {
  const lauf = ich, [E] = await daten("erkenntnisse"); if (ich !== lauf) return;
  const o = E.orte.find(w => w.id === id); if (id && !o) return gehe("klemmt");
  if (!o) blick.innerHTML = `${titelfeld("bedeutung", "Wo klemmt es gerade?", "Wähle die Frage, die am ehesten passt.")}<div class="folgen orte">${E.orte.map(w => `<a href="#klemmt-${w.id}" ${grund(ORTFARBE[w.id])}><p>${esc(w.name)}</p><h2>${esc(w.frage)}</h2></a>`).join("")}</div>
    <div class="spalte"><section class="teil"><h2>Drei Arten zu beginnen</h2>${E.einstiege.map(w => `<details><summary>${esc(w.name)}</summary><div><p>${esc(w.text)}</p><ul class="listeninhalt">${w.uebungen.map(u => `<li>${verweis(u)}</li>`).join("")}</ul></div></details>`).join("")}</section>
    <section class="teil"><h2>Der Gedanke dahinter</h2><p class="lesen">${esc(E.these)}</p></section></div>`;
  else blick.innerHTML = `${titelfeld(ORTFARBE[o.id], esc(o.frage), esc(o.aendern), `<p class="pfad"><a href="#klemmt">Alle sechs Fragen</a></p>`)}<div class="spalte"><section class="teil"><h2>Fünf Übungen dazu</h2><div class="liste">${o.uebungen.map(u => eintrag(nachK[u.k])).join("")}</div><p class="klein" style="margin-top:18px">Der Gedanke stützt sich auf ${esc(o.nach)}.</p></section></div>`;
}

/* ---------- Umformen: Karten ziehen und 48 Verben ---------- */
let zugkarten = null;
async function umformen() {
  const lauf = ich, V = await daten("verben"); if (ich !== lauf) return;
  const K = T.kombinator, R = [["ausgang", "Ausgang", "ornament"], ["verb", "Tun", "bewegung"], ["sinn", "Sinn", "koerper"], ["sozialform", "Mit wem", "zuzweit"], ["dauer", "Wie lange", "schauen"], ["ende", "Ende", "medien"]], neu = k => { let v; do v = K[k][Math.floor(Math.random() * K[k].length)]; while (K[k].length > 1 && v === zugkarten?.[k]); return v; };
  zugkarten ||= Object.fromEntries(R.map(([k]) => [k, neu(k)]));
  blick.innerHTML = `${titelfeld("bewegung", "Umformen", "Sechs Karten ergeben eine Übung, die es noch nicht gibt. Tippe eine Karte an, um sie zu tauschen.")}<div class="spalte"><div class="karten"></div><button class="knopf voll" id="neuekarten">Alle neu ziehen</button>
    <div style="margin-top:22px"><details><summary>Gut zu wissen, bevor du Karten ziehst</summary><div><ul class="listeninhalt">${K.ausschluesse.map(a => `<li>${esc(a)}</li>`).join("")}</ul></div></details></div>
    <section class="teil"><h2>48 Verben für dein Zeichen</h2><p class="lesen" style="margin-bottom:18px">Jedes Verb tut etwas mit deinem Zeichen und stellt dir eine Frage dazu. Ob es für dich etwas bedeutet, entscheidest du selbst.</p>
    <div class="reihe" id="vr" style="margin-bottom:14px">${[["", "Alle"], ["lösen", "Lösen"], ["halten", "Halten"], ["beides", "Beides"]].map(([k, n], i) => `<button class="chip" data-r="${k}" aria-pressed="${!i}">${n} <small>${V.filter(v => !k || v.richtung === k).length}</small></button>`).join("")}</div>
    <div class="verben">${V.map(v => `<details data-r="${v.richtung}" id="verb-${falte(v.verb).replace(/[^a-z]+/g, "-")}"><summary>${esc(v.verb)}</summary><div><canvas data-verb="${esc(v.verb)}" data-weg="${v.richtung}" role="img" aria-label="Das Zeichen, ${esc(v.verb)}"></canvas><p class="serif">${esc(v.frage_statt_deutung)}</p><p><b>In einer Minute:</b> ${esc(v.ein_minuten_form)}</p><p><b>Kunst:</b> ${esc(v.kunstbezug)}</p><p><b>Wahrnehmung:</b> ${esc(v.wahrnehmungsbezug)}</p><p><b>Vorsicht:</b> ${esc(v.vorsicht)}</p><p><b>Gegenverb:</b> ${esc(v.gegenverb)}</p>${v.beispiele.length ? `<p><b>Dazu:</b> ${v.beispiele.map(b => `<a href="#${b.k}">${esc(b.t)}</a>`).filter((b, i, a) => a.indexOf(b) === i).join(", ")}</p>` : ""}</div></details>`).join("")}</div></section></div>`;
  const male = () => { $(".karten").innerHTML = R.map(([k, n, f]) => `<button data-k="${k}" style="background:${FARBEN[f][0]};color:${FARBEN[f][2]}"><small>${n}</small>${esc(zugkarten[k])}</button>`).join(""); }; male();
  $$(".verben details").forEach(d => d.addEventListener("toggle", () => { const c = $("canvas", d); if (d.open) verbBild(c, c.dataset.verb, c.dataset.weg); }));
  $(".karten").onclick = e => { const b = e.target.closest("[data-k]"); if (!b) return; const k = b.dataset.k; zugkarten[k] = neu(k); male(); $(`.karten [data-k=${k}]`).focus(); sage(zugkarten[k]); Klang.ton(Math.random(), .5); };
  $("#neuekarten").onclick = () => { R.forEach(([k]) => zugkarten[k] = neu(k)); male(); sage(Object.values(zugkarten).join(", ")); };
  $("#vr").onclick = e => { const b = e.target.closest("button"); if (!b) return; $$("#vr button").forEach(x => x.setAttribute("aria-pressed", x === b)); $$(".verben details").forEach(d => d.hidden = b.dataset.r && d.dataset.r !== b.dataset.r); };
}

/* ---------- Haltung ---------- */
async function haltung() {
  const lauf = ich, n = f => L.filter(f).length, [E] = await daten("erkenntnisse"); if (ich !== lauf) return;
  blick.innerHTML = `${titelfeld("ankommen", "Schauen, was folgen&nbsp;kann", "")}<div class="spalte" style="padding-top:34px"><div class="zwei"><div class="lesen serif">
    <p>Ornament, Symbol und Bedeutung gehören alle zum gestalterischen Prozess. Ein Zeichen kann sich wiederholen, für etwas stehen, etwas erzählen oder einfach schön sein. Oft geht das eine ins andere über.</p>
    <p>Einem Bild eine Bedeutung zu geben, ist eine persönliche Möglichkeit. Es ist kein Muss, und die Sammlung macht dazu keine Vorgabe. Wer ein Symbol behalten will, behält es. Es kann schützen, trösten oder heilig sein.</p>
    <p>Die Übungen verbinden Impulse aus verschiedenen Ansätzen. Jede nennt den üblichen Zugang der Kunsttherapie und fügt etwas hinzu: ein Ornament, einen anderen Sinn, den Körper oder andere Menschen. Die gemeinsame Frage lautet: Was kann hier noch folgen?</p>
    <p>Niemand hat direkten Zugang zum Erleben eines anderen. Darum bleibt eine Deutung ein Angebot, und die Person entscheidet, ob sie passt.</p></div>
    <div><h2 style="margin-bottom:10px">Regeln für alle Übungen</h2><ul class="listeninhalt"><li>Das Ende vor dem Beginn abmachen.</li><li>Mit einem Bild anfangen, das man gut anschauen kann.</li><li>Geschlossene Augen, Duft, Stimme und Berührung sind freiwillig. Es gibt immer eine Alternative.</li><li>Das Bild gehört der Person. Zeigen, fotografieren und aufbewahren nur nach Absprache.</li><li>Keine heiligen Zeichen lebender Kulturen nachmachen. Herkunft nennen.</li><li>KI deutet keine Bilder und tritt nicht als Person auf. Unter 18 nur mit Fachperson. Jede Übung geht auch ohne Gerät.</li></ul></div></div>
    <section class="teil"><h2>Drei Wege mit einem Zeichen</h2><p class="lesen" style="margin-bottom:18px">${esc(E.satz)}</p>${E.wege.map(w => `<details><summary>${esc(w.name)}</summary><div><p>${esc(w.text)}</p><ul class="listeninhalt">${w.uebungen.map(u => `<li>${verweis(u)}</li>`).join("")}</ul></div></details>`).join("")}</section>
    <section class="teil"><h2>Acht Impulse zum Verbinden</h2>${E.impulse.map(w => `<details><summary>${esc(w.von)} ${esc(w.was)}</summary><div><p>${esc(w.verbindung)}</p><p>Dazu passt ${verweis(w.uebung)}.</p></div></details>`).join("")}</section>
    <section class="teil"><h2>Woher die Übungen kommen</h2><div class="lesen">${Object.entries(T.herkunft).map(([k, v]) => `<p><b>${n(x => x.h === k)} ${esc(k)}.</b> ${esc(v)}</p>`).join("")}<p>Ausgewählt aus fünf Recherchen und aus Büchern und Aufsätzen, von denen die meisten frei zugänglich sind. ${T.reserve} weitere Einträge liegen in der Reserve. ${L.length > kern.length ? `Neben den 365 stehen ${L.length - kern.length} weitere Übungen. Die Erfahrungen darin stammen aus den genannten Büchern, die Übungen dazu sind daraus neu entwickelt. ` : ""}Kurze Formen und neue Übungen sind nicht erprobt, die fachliche Durchsicht steht noch aus. Bei jeder Quelle steht, wie weit sie gelesen wurde.</p></div></section>
    <section class="teil"><h2>Wer begleitet</h2><div class="lesen">${Object.entries(T.eignung).map(([k, v]) => `<p><b>${n(x => x.e === k)} ${esc(EIG[k])}.</b> ${esc(k === "nur mit Fachperson" ? "Nur in Begleitung einer ausgebildeten Fachperson. Erscheint nie als Tagesimpuls und wird nicht zufällig gezogen." : v)}</p>`).join("")}</div></section>
    ${Tasten.geht ? `<section class="teil"><h2>Einstellung</h2><p class="schalter"><button role="switch" id="vib" aria-checked="${Tasten.an}">Vibration beim Zeichnen</button></p></section>` : ""}
    <section class="teil"><h2>Klangnachweis</h2><p class="lesen" id="kn"></p></section><section class="teil"><h2>Bildnachweis</h2><p class="lesen" id="bn">Wird geladen …</p><div class="werke" id="nachweis"></div></section></div>`;
  $("#vib")?.addEventListener("click", e => { Tasten.an = !Tasten.an; merke("vibration", Tasten.an); e.target.setAttribute("aria-checked", Tasten.an); Tasten.puls(30); });
  const alle = (await Promise.all(T.abteilungen.map(a => daten(a.id)))).flat(); if (ich !== lauf) return;
  const W = {}; alle.forEach(d => d.werke.forEach(w => { (W[w.id] ||= { w, wo: [] }).wo.push(nachK[d.k]); })); const frei = Object.values(W).filter(e => e.w.b);
  $("#bn").textContent = `${frei.length} Bilder aus offenen Museumssammlungen, vom Museum als gemeinfrei oder CC0 ausgewiesen. ${Object.keys(W).length - frei.length} weitere Werke sind nur verlinkt. Schriften: Instrument Sans und Newsreader (SIL Open Font License).`;
  $("#kn").innerHTML = `Alle Töne sind Aufnahmen echter Instrumente, für diese Seite gekürzt und in der Lautstärke angeglichen. Flügel: <a href="https://archive.org/details/SalamanderGrandPianoV3" target="_blank" rel="noopener">Salamander Grand Piano</a> von Alexander Holm.${INSTRUMENTE.harfe ? ` Harfe und Gitarre: <a href="https://github.com/nbrosowsky/tonejs-instruments" target="_blank" rel="noopener">tonejs-instruments</a>, zusammengestellt von Nicholaus Brosowsky.` : ""} ${INSTRUMENTE.harfe ? "Alle u" : "U"}nter der Lizenz <a href="https://creativecommons.org/licenses/by/3.0/deed.de" target="_blank" rel="noopener">CC BY 3.0</a>.`;
  $("#nachweis").innerHTML = frei.map(e => werk(e.w)).join("");
}

/* ---------- Wege ---------- */
const hoehen = {}; let vorwaerts = false;
const gehe = k => { vorwaerts = true; location.hash = k; };
async function zeige() {
  document.body.classList.remove("fuehrt"); hoehen[ich] = letzte; let neu = decodeURIComponent(location.hash.slice(1)) || "start"; if (!nachK[neu] && T.umzug?.[neu]) { neu = T.umzug[neu]; history.replaceState(history.state, "", "#" + neu); } ich = neu; stoffe.forEach(s => s.weg()); stoffe = []; Klang.halt(); mehrSeher?.disconnect(); if ($("#begleiter").open) $("#begleiter").close();
  const x = nachK[neu]; let titel = "365 Interventionen", zurueck = !vorwaerts && hoehen[neu]; const fokus = vorwaerts; vorwaerts = false;
  $$(".kopf nav a").forEach(a => { const h = a.hash.slice(1), da = h === neu || (h === "boegen" && neu.startsWith("bogen-")); da ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  try {
    if (x) { titel = x.t; const w = intervention(x); if (!zurueck) scrollTo(0, 0); await w; }
    else if (neu === "finden") { titel = "Finden"; finden(); }
    else if (neu === "umformen") { titel = "Umformen"; await umformen(); }
    else if (/^boegen$|^bogen-\d+$/.test(neu)) { titel = "Bögen"; await boegen(+neu.split("-")[1] || 0); }
    else if (neu === "klemmt" || neu.startsWith("klemmt-")) { titel = "Wo klemmt es gerade?"; await klemmt(neu.slice(7)); }
    else if (neu === "haltung") { titel = "Haltung"; const w = haltung(); if (!zurueck) scrollTo(0, 0); await w; }
    else { ich = "start"; start(); }
  } catch (e) { console.error(e); blick.innerHTML = `<p class="spalte leer serif">Dieser Teil konnte nicht geladen werden. Prüfe die Verbindung und lade die Seite neu.</p>`; }
  if (ich !== neu && ich !== "start") return;
  document.title = titel === "365 Interventionen" ? titel : `${titel} – 365 Interventionen`;
  if (fokus) blick.focus({ preventScroll: true }); scrollTo(0, zurueck || 0); letzte = scrollY;
}
let letzte = 0; addEventListener("scroll", () => { letzte = scrollY; }, { passive: true });
document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; vorwaerts = true; if (a.dataset.setze) { setze(JSON.parse(a.dataset.setze)); teppich = false; } if ("teppich" in a.dataset) { setze({}); teppich = true; } if (a.classList.contains("marke")) { schritt = 1; zugJetzt = ""; } if (a.hash === location.hash) { e.preventDefault(); zeige(); } });
/* Titel: Das längste Wort bestimmt die Schriftgrösse mit, damit kein Wort mitten in der Zeile bricht */
const masse = document.createElement("canvas").getContext("2d");
const passen = () => $$("h1, .riese, .titelfeld h2, .folgen h3", blick).forEach(h => {
  const t = h.textContent, s = getComputedStyle(h); masse.font = `${s.fontWeight} 100px ${s.fontFamily}`;
  h.style.setProperty("--wort", (Math.max(...t.split(/[\s-]+/).map(w => masse.measureText(w).width)) / 100 + .12).toFixed(2)); h.classList.toggle("lang", t.length > 30);
});
new MutationObserver(passen).observe(blick, { childList: true, subtree: true }); document.fonts.ready.then(passen); document.fonts.addEventListener("loadingdone", passen);
addEventListener("hashchange", zeige);
addEventListener("claude:export", e => { if (ich === "finden") e.detail.setRows(".liste, .teppich", treffer().map(x => ({ Nr: x.w ? "weitere" : x.nr, Titel: x.t, Beschreibung: x.kb, Kurz: x.w ? "" : `${x.kf} (${x.m} Min.)`, Ganz: x.d, Begleitung: EIG[x.e], Herkunft: x.h }))); });
try { history.scrollRestoration = "manual"; } catch (e) { /* unwichtig */ }

async function los(alt) {
  Zeichen.laden(); Klang.an = lies("klang", true); if (INSTRUMENTE[lies("instrument", "")]) Klang.instrument = lies("instrument", ""); Tasten.an = lies("vibration", true); tonZeigen();
  if (!nachStart()) { start(); }
  try { [L, [T]] = await Promise.all([hole("liste"), hole("taxonomie")]); } catch (e) { blick.innerHTML = `<p class="spalte leer serif">Die Sammlung konnte nicht geladen werden. Prüfe die Verbindung und lade die Seite neu.</p>`; return; }
  kern = L.filter(x => !x.w); T.abteilungen.forEach(a => { a.anzahl = L.filter(x => x.a === a.id).length; });
  const rahmen = x => [T.abteilungen.find(a => a.id === x.a).name, ...x.si.map(s => T.sinne[s]), ...x.al.map(s => T.alter[s]), ...x.se.map(s => T.setting[s]), ...x.th, x.al.some(s => ["0-3", "3-6", "6-12"].includes(s)) ? "Kinder" : ""].join(" ");
  L.forEach(x => { nachK[x.k] = x; Suche.bereite(x, rahmen); });
  const um = k => nachK[k] ? k : T.umzug[k] || k; if ([...gemerkt].some(k => um(k) !== k)) { gemerkt = new Set([...gemerkt].map(um)); merke("gemerkt", [...gemerkt]); }
  if (alt?.F) { F = { ...leer(), ...alt.F }; teppich = !!alt.teppich; }
  if (!nachStart() && startRest) { startRest(); document.title = "365 Interventionen"; } else zeige();
  hole("suche").then(S => { S.forEach(e => { const x = nachK[e.k]; if (x) { x.roh = e.s; x.mat = e.m; x.id = e.i; Suche.bereite(x, rahmen); } }); Suche.neu(); Suche.vorweg(L); if (ich === "finden" && F.q) stand(); }).catch(() => { /* Titel und Beschreibung bleiben durchsuchbar */ });
}
const tonZeigen = () => { const b = $("#tonknopf"); b.textContent = Klang.an ? "Ton an" : "Ton aus"; b.setAttribute("aria-pressed", Klang.an); };
$("#tonknopf").onclick = () => { Klang.an = !Klang.an; merke("klang", Klang.an); if (Klang.an) Klang.ton(.5, .5); else { Klang.halt(); Rieseln.still(); } tonZeigen(); };
const nachStart = () => { const h = location.hash.slice(1); return h && h !== "start"; };
document.addEventListener("visibilitychange", () => { if (document.hidden) Klang.halt(); });
window.claude?.hot?.snapshot?.(() => ({ F, teppich }));
window.claude?.hot?.ready ? window.claude.hot.ready(los) : los(window.claude?.hot?.data ?? {});
}
