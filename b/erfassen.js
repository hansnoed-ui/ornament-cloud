// Werke erfassen (/werke/erfassen/, 6. Dezember 2026; Aufbau in tools/b-werke.mjs, baueErfassen).
// Ablauf: Schlüssel (derselbe wie in der Redaktion) → Liste der Werke aus src/art/werke.json auf main → Formular mit Fotos und Angaben →
// Speichern = ein Commit (werke.json und die Bilder art/bilder/<slug>-<n>-800|1600.webp). Danach baut der Workflow «Neubau nach neuem Zettel»
// die Seiten; online nach etwa zwei Minuten. Fotos: über das Bild-Element gelesen (grosse Telefonfotos, siehe alpha/deleuze/gemeinsam/fotos.js),
// auf höchstens 3000 Punkte verkleinert, auf Wunsch über vier Ecken rechtwinklig gezogen (Projektion, bilinear), ohne Metadaten neu geschrieben.
import { GitHub, GitHubFehler } from "/social-media/js/redaktion/github.js";
import { einstellungenLesen, einstellungenSchreiben, einstellungenLoeschen } from "/social-media/js/redaktion/ablage.js";
import { qrSvg } from "/b/qr.mjs";

const DATEI = "src/art/werke.json";
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const zugang = $("[data-zugang]"), liste = $("[data-liste]"), form = $("[data-formular]"), meldung = $("[data-meldung]");
const fotosEl = $("[data-fotos]"), vorschau = $("[data-vorschau]"), ecken = $("[data-ecken]");

let gh = null, daten = null, aktuell = null, fotos = [];

/* ---------- Englisch: Vorschläge aus festen Wörtern ---------- */
const WOERTER = [
  ["Giclée auf Hahnemühle Photo Rag", "Giclée on Hahnemühle Photo Rag"], ["Mischtechnik", "Mixed media"], ["Acryl", "Acrylic"], ["Öl", "Oil"], ["Tusche", "Ink"],
  ["Siebdruck", "Screen print"], ["Aquarell", "Watercolour"], ["Kohle", "Charcoal"], ["Bleistift", "Pencil"], [" auf ", " on "], ["Leinwand", "canvas"], ["Papier", "paper"], ["Holz", "wood"],
  ["Keilrahmen", "stretcher"], ["Schattenfugenrahmen", "Floater frame"], ["Bilderrahmen", "Frame"], ["Eiche", "oak"], ["Ahorn", "maple"], ["Nussbaum", "walnut"],
  ["schwarz", "black"], ["weiss", "white"], ["natur", "natural"], ["Vorderseite", "front"], ["Rückseite", "back"], ["unten rechts", "lower right"], ["unten links", "lower left"],
  ["oben rechts", "upper right"], ["oben links", "upper left"], ["signiert", "signed"], ["datiert", "dated"], ["nummeriert", "numbered"], ["betitelt", "titled"], [" und ", " and "],
];
const englisch = (t) => WOERTER.reduce((s, [de, en]) => s.split(de).join(en), t || "").replace(/^./, (c) => c.toUpperCase());

/* ---------- Hilfen ---------- */
const slugVon = (t) => t.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "werk";
const zahl = (v) => { const n = Number(String(v ?? "").replace(",", ".").trim()); return String(v ?? "").trim() && Number.isFinite(n) ? n : null; };
const bildUrl = (slug, n, g) => `/art/bilder/${slug}-${n}-${g}.webp`;
const zeige = (el, an) => { el.hidden = !an; };
function melde(text, fehler = false) { meldung.textContent = text; meldung.classList.toggle("ef-fehler", fehler); }

function naechsteNummer() {
  const jahr = new Date().getFullYear(), re = new RegExp(`^CS-${jahr}-(\\d{3})$`);
  const max = Math.max(0, ...daten.werke.map((w) => Number((w.inventar || "").match(re)?.[1] || 0)));
  return `CS-${jahr}-${String(max + 1).padStart(3, "0")}`;
}

/* ---------- Zugang und Liste ---------- */
async function verbinden(schluessel) {
  const e = einstellungenLesen();
  gh = new GitHub({ schluessel, repo: e.repo || "hansnoed-ui/ornament-cloud", zweig: e.zweig || "main" });
  await gh.pruefen();
  await laden();
}
async function laden() {
  daten = JSON.parse(await gh.lesen(DATEI));
  zeichneListe();
  zeige(zugang, false); zeige(form, false); zeige(liste, true);
}
const STATUS = { entwurf: "Entwurf", verfuegbar: "Verfügbar", reserviert: "Reserviert", verkauft: "Verkauft" };
function zeichneListe() {
  const ul = $("[data-werke]");
  ul.innerHTML = daten.werke.length ? daten.werke.map((w, i) => `<li><button type="button" data-werk="${i}">
    <img src="${bildUrl(w.slug, 1, 800)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">
    <span><b>${esc(w.titel)}</b><small>${esc(w.muster ? "Beispiel" : STATUS[w.status] || "Verfügbar")} · ${w.preis ? `CHF ${w.preis}` : "Preis auf Anfrage"}${w.inventar ? ` · ${esc(w.inventar)}` : ""}</small></span></button></li>`).join("") : "<li class=\"klein\">Noch keine Werke.</li>";
}
$("[data-werke]").addEventListener("click", (e) => { const b = e.target.closest("[data-werk]"); if (b) oeffne(daten.werke[Number(b.dataset.werk)]); });
$("[data-neu]").addEventListener("click", () => oeffne(null));
$("[data-zurueck]").addEventListener("click", () => { zeige(form, false); zeige(liste, true); scrollTo(0, 0); });
$("[data-abmelden]").addEventListener("click", () => { einstellungenLoeschen(); location.reload(); });
zugang.addEventListener("submit", async (e) => {
  e.preventDefault();
  const s = zugang.schluessel.value.trim();
  try {
    await verbinden(s);
    einstellungenSchreiben({ ...einstellungenLesen(), github: s, merken: zugang.merken.checked });
  } catch (f) { alert_(zugang, f.message); }
});
function alert_(el, text) { let p = el.querySelector(".ef-fehler"); if (!p) { p = document.createElement("p"); p.className = "werk-antwort ef-fehler"; el.append(p); } p.textContent = text; }

/* ---------- Formular ---------- */
const F = (n) => form.elements[n];
function oeffne(w) {
  aktuell = w;
  form.reset(); melde("");
  $("[data-formular-titel]").textContent = w ? w.titel : "Neues Werk";
  fotos = w ? (w.bilder || []).map((b, i) => ({ bestehend: i + 1, url: bildUrl(w.slug, i + 1, 800), alt: b.alt })) : [];
  if (w) {
    F("art").value = w.art === "print" ? "print" : "original";
    for (const k of ["titel", "jahr", "technik", "signatur", "text", "preis", "gewicht"]) F(k).value = w[k] ?? "";
    F("h").value = w.masse?.h ?? ""; F("b").value = w.masse?.b ?? ""; F("t").value = w.masse?.t ?? "";
    const r = w.rahmen || "", art = ["Schattenfugenrahmen", "Bilderrahmen"].find((a) => r.startsWith(a));
    F("rahmenArt").value = art || (r ? "Bilderrahmen" : ""); F("rahmenText").value = art ? r.slice(art.length).replace(/^,\s*/, "") : r;
    F("auflageGesamt").value = w.auflage?.gesamt ?? ""; F("auflageVerfuegbar").value = w.auflage?.verfuegbar ?? "";
    F("status").value = w.muster ? "entwurf" : w.status || "verfuegbar";
    for (const k of ["technik", "rahmen", "signatur", "text"]) F(`en_${k}`).value = w.en?.[k] ?? "";
  }
  $("[data-nummer]").textContent = `Werknummer: ${w?.inventar || `${naechsteNummer()} (wird beim Speichern vergeben)`}`;
  abhaengig(); zeichneFotos(); zeichneVorschau();
  zeige($("[data-druck-teil]"), !!w?.inventar);
  zeige(liste, false); zeige(form, true); scrollTo(0, 0);
}
function abhaengig() {
  const print = F("art").value === "print";
  form.querySelectorAll("[data-nur-print]").forEach((el) => zeige(el, print));
  zeige($("[data-nur-rahmen]"), !!F("rahmenArt").value);
}
function rahmenText() { const a = F("rahmenArt").value, t = F("rahmenText").value.trim(); return a ? (t ? `${a}, ${t}` : a) : ""; }
form.addEventListener("input", (e) => {
  abhaengig();
  // Englisch mitführen, solange es nicht von Hand geändert wurde
  for (const [de, en] of [["technik", "en_technik"], ["signatur", "en_signatur"]]) if (e.target.name === de && !F(en).dataset.hand) F(en).value = englisch(F(de).value);
  if ((e.target.name === "rahmenArt" || e.target.name === "rahmenText") && !F("en_rahmen").dataset.hand) F("en_rahmen").value = englisch(rahmenText());
  if (e.target.name?.startsWith("en_")) e.target.dataset.hand = "1";
  zeichneVorschau();
});

/** das Werk aus dem Formular; Fehler als Text */
function werkAusFormular() {
  const fehler = [];
  const titel = F("titel").value.trim(), technik = F("technik").value.trim(), h = zahl(F("h").value), b = zahl(F("b").value), t = zahl(F("t").value);
  if (!titel) fehler.push("Titel"); if (!technik) fehler.push("Technik"); if (!h || !b) fehler.push("Höhe und Breite");
  if (!fotos.length) fehler.push("mindestens ein Foto");
  const art = F("art").value, w = { ...(aktuell || {}) };
  delete w.muster;
  Object.assign(w, { titel, art, technik, masse: { h, b, ...(t ? { t } : {}) }, erfasst: true });
  w.slug = aktuell?.slug || eindeutig(slugVon(titel));
  w.inventar = aktuell?.inventar || naechsteNummer();
  const jahr = zahl(F("jahr").value); if (jahr) w.jahr = jahr; else delete w.jahr;
  const r = rahmenText(); if (r) w.rahmen = r; else delete w.rahmen;
  for (const k of ["signatur", "text"]) { const v = F(k).value.trim(); if (v) w[k] = v; else delete w[k]; }
  const preis = zahl(F("preis").value); if (preis) w.preis = Math.round(preis); else delete w.preis;
  const gewicht = zahl(F("gewicht").value); if (gewicht) w.gewicht = gewicht; else delete w.gewicht;
  if (art === "print") {
    const g = zahl(F("auflageGesamt").value), v = zahl(F("auflageVerfuegbar").value);
    if (!g) fehler.push("Auflage"); else w.auflage = { gesamt: g, verfuegbar: v ?? g };
  } else delete w.auflage;
  w.status = F("status").value;
  const en = {}; for (const k of ["technik", "rahmen", "signatur", "text"]) { const v = F(`en_${k}`).value.trim(); if (v) en[k] = v; }
  if (Object.keys(en).length) w.en = en; else delete w.en;
  delete w.details;
  const artName = art === "print" ? "Print" : "Original";
  w.bilder = fotos.map((f, i) => ({ alt: i === 0 ? `${titel}, ${artName} von Christian Strickler` : `${titel}, Ansicht ${i + 1}` }));
  return { w, fehler };
}
function eindeutig(s) { let n = s, i = 2; const da = new Set(daten.werke.map((w) => w.slug).concat(["echtheit", "erfassen", "anfrage", "anfragen"])); while (da.has(n)) n = `${s}-${i++}`; return n; }

function zeichneVorschau() {
  const titel = F("titel").value.trim() || "Titel", h = F("h").value || "?", b = F("b").value || "?", preis = zahl(F("preis").value);
  const f = fotos[0], src = f ? (f.ergebnis ? f.ergebnis.toDataURL("image/jpeg", 0.7) : f.url) : "";
  vorschau.innerHTML = `<p class="klein">So erscheint es in der Übersicht${F("status").value === "entwurf" ? " (als Entwurf noch nicht sichtbar)" : ""}:</p>
  <article class="werk werk-kachel">${src ? `<span class="bild"><img src="${src}" alt=""></span>` : ""}<h3>${esc(titel)}</h3><p class="klein">${F("art").value === "print" ? "Print" : "Original"}${F("jahr").value ? `, ${esc(F("jahr").value)}` : ""} · ${esc(h)} × ${esc(b)} cm</p><p class="preis">${preis ? `CHF ${preis.toLocaleString("de-CH")}.–` : "Preis auf Anfrage"}</p></article>`;
}

/* ---------- Fotos ---------- */
async function ladeFoto(datei) {
  const url = URL.createObjectURL(datei);
  try {
    const img = new Image(); img.decoding = "async"; img.src = url;
    try { await img.decode(); } catch { throw new Error(/hei[cf]/i.test(datei.type + datei.name) ? "HEIC-Fotos kann dieser Browser nicht lesen. Stelle die Kamera auf JPG um." : "Dieses Foto kann der Browser nicht lesen."); }
    const f = Math.min(1, 3000 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = leinwand(img.naturalWidth * f, img.naturalHeight * f), g = c.getContext("2d");
    g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, c.width, c.height);
    return { quelle: c, ecken: null, ergebnis: c };
  } finally { URL.revokeObjectURL(url); }
}
const leinwand = (b, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(b)); c.height = Math.max(1, Math.round(h)); return c; };
async function hinzufuegen(dateien) {
  for (const d of dateien) {
    try { melde("Foto wird gelesen …"); fotos.push(await ladeFoto(d)); melde(""); }
    catch (e) { melde(e.message, true); }
  }
  zeichneFotos(); zeichneVorschau();
}
$("[data-kamera]").addEventListener("change", (e) => { hinzufuegen([...e.target.files]); e.target.value = ""; });
$("[data-galerie]").addEventListener("change", (e) => { hinzufuegen([...e.target.files]); e.target.value = ""; });

function zeichneFotos() {
  fotosEl.innerHTML = "";
  fotos.forEach((f, i) => {
    const fig = document.createElement("figure"); fig.className = "ef-foto";
    const bild = f.ergebnis ? f.ergebnis : Object.assign(new Image(), { src: f.url, alt: "" });
    if (f.ergebnis) { const c = leinwand(240, 240 * f.ergebnis.height / f.ergebnis.width); c.getContext("2d").drawImage(f.ergebnis, 0, 0, c.width, c.height); fig.append(c); } else fig.append(bild);
    const leiste = document.createElement("figcaption");
    leiste.innerHTML = `<span>${i === 0 ? "Hauptbild" : `Bild ${i + 1}`}</span>${f.quelle ? `<button type="button" data-tu="ecken">Gerade ziehen</button><button type="button" data-tu="drehen">Drehen</button>` : ""}${i ? `<button type="button" data-tu="vor">Nach vorn</button>` : ""}<button type="button" data-tu="weg">Entfernen</button>`;
    leiste.addEventListener("click", (e) => {
      const tu = e.target.dataset.tu; if (!tu) return;
      if (tu === "weg") fotos.splice(i, 1);
      if (tu === "vor") fotos.splice(i - 1, 0, fotos.splice(i, 1)[0]);
      if (tu === "drehen") { f.quelle = gedreht(f.quelle); f.ecken = null; f.ergebnis = f.quelle; }
      if (tu === "ecken") return eckenOeffnen(f);
      zeichneFotos(); zeichneVorschau();
    });
    fig.append(leiste); fotosEl.append(fig);
  });
}
function gedreht(c) { const n = leinwand(c.height, c.width), g = n.getContext("2d"); g.translate(n.width, 0); g.rotate(Math.PI / 2); g.drawImage(c, 0, 0); return n; }

/* ---------- Ecken setzen und gerade ziehen ---------- */
let eckFoto = null, punkte = [];
const flaeche = $("[data-ecken-flaeche]"), eckCanvas = flaeche.querySelector("canvas"), poly = flaeche.querySelector("polygon");
function eckenOeffnen(f) {
  eckFoto = f;
  const q = f.quelle, max = Math.min(innerWidth - 32, 900), hmax = innerHeight * 0.66, s = Math.min(max / q.width, hmax / q.height);
  eckCanvas.width = Math.round(q.width * s); eckCanvas.height = Math.round(q.height * s);
  eckCanvas.getContext("2d").drawImage(q, 0, 0, eckCanvas.width, eckCanvas.height);
  flaeche.style.width = `${eckCanvas.width}px`; flaeche.style.height = `${eckCanvas.height}px`;
  flaeche.querySelector("svg").setAttribute("viewBox", `0 0 ${eckCanvas.width} ${eckCanvas.height}`);
  flaeche.querySelectorAll(".ef-punkt").forEach((p) => p.remove());
  const e = f.ecken || [[0.08, 0.08], [0.92, 0.08], [0.92, 0.92], [0.08, 0.92]];
  punkte = e.map(([x, y], i) => {
    const p = document.createElement("button"); p.type = "button"; p.className = "ef-punkt"; p.setAttribute("aria-label", ["oben links", "oben rechts", "unten rechts", "unten links"][i]);
    p.dataset.x = x; p.dataset.y = y; flaeche.append(p); ziehbar(p); return p;
  });
  setzePunkte(); zeige(ecken, true); document.body.classList.add("ef-modal");
}
function setzePunkte() {
  for (const p of punkte) { p.style.left = `${p.dataset.x * 100}%`; p.style.top = `${p.dataset.y * 100}%`; }
  poly.setAttribute("points", punkte.map((p) => `${p.dataset.x * eckCanvas.width},${p.dataset.y * eckCanvas.height}`).join(" "));
}
function ziehbar(p) {
  p.addEventListener("pointerdown", (e) => {
    p.setPointerCapture(e.pointerId); e.preventDefault();
    const r = flaeche.getBoundingClientRect();
    const bewegen = (m) => { p.dataset.x = Math.min(1, Math.max(0, (m.clientX - r.left) / r.width)); p.dataset.y = Math.min(1, Math.max(0, (m.clientY - r.top) / r.height)); setzePunkte(); };
    const ende = () => { p.removeEventListener("pointermove", bewegen); p.removeEventListener("pointerup", ende); p.removeEventListener("pointercancel", ende); };
    p.addEventListener("pointermove", bewegen); p.addEventListener("pointerup", ende); p.addEventListener("pointercancel", ende);
  });
}
function eckenZu() { zeige(ecken, false); document.body.classList.remove("ef-modal"); eckFoto = null; }
$("[data-ecken-ab]").addEventListener("click", eckenZu);
$("[data-ecken-weg]").addEventListener("click", () => { eckFoto.ecken = null; eckFoto.ergebnis = eckFoto.quelle; eckenZu(); zeichneFotos(); zeichneVorschau(); });
$("[data-ecken-ok]").addEventListener("click", () => {
  const f = eckFoto;
  f.ecken = punkte.map((p) => [Number(p.dataset.x), Number(p.dataset.y)]);
  const h = zahl(F("h").value), b = zahl(F("b").value);
  f.ergebnis = entzerrt(f.quelle, f.ecken, fotos.indexOf(f) === 0 && h && b ? b / h : null);
  eckenZu(); zeichneFotos(); zeichneVorschau();
});

/** Projektion des Vierecks (normalisierte Ecken oben links, oben rechts, unten rechts, unten links) auf ein Rechteck, lange Seite 2000 */
export function entzerrt(q, ecken, verhaeltnis) {
  const P = ecken.map(([x, y]) => [x * q.width, y * q.height]);
  const lang = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const bw = (lang(P[0], P[1]) + lang(P[3], P[2])) / 2, bh = (lang(P[0], P[3]) + lang(P[1], P[2])) / 2;
  const v = verhaeltnis || bw / bh, L = Math.min(2000, Math.max(bw, bh));
  const W = Math.round(v >= 1 ? L : L * v), H = Math.round(v >= 1 ? L / v : L);
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = P;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const nen = dx1 * dy2 - dx2 * dy1;
  const g = nen ? (dx3 * dy2 - dx2 * dy3) / nen : 0, hh = nen ? (dx1 * dy3 - dx3 * dy1) / nen : 0;
  const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3;
  const src = q.getContext("2d").getImageData(0, 0, q.width, q.height), s = src.data, sw = q.width, sh = q.height;
  const out = leinwand(W, H), og = out.getContext("2d"), dst = og.createImageData(W, H), o = dst.data;
  for (let y = 0; y < H; y++) {
    const v_ = (y + 0.5) / H;
    for (let x = 0; x < W; x++) {
      const u = (x + 0.5) / W, z = g * u + hh * v_ + 1;
      let X = (a * u + b * v_ + x0) / z - 0.5, Y = (d * u + e * v_ + y0) / z - 0.5;
      X = Math.min(sw - 1.001, Math.max(0, X)); Y = Math.min(sh - 1.001, Math.max(0, Y));
      const xi = X | 0, yi = Y | 0, fx = X - xi, fy = Y - yi, i00 = (yi * sw + xi) * 4, i10 = i00 + 4, i01 = i00 + sw * 4, i11 = i01 + 4, k = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) o[k + c] = (s[i00 + c] * (1 - fx) + s[i10 + c] * fx) * (1 - fy) + (s[i01 + c] * (1 - fx) + s[i11 + c] * fx) * fy;
      o[k + 3] = 255;
    }
  }
  og.putImageData(dst, 0, 0);
  return out;
}

/* ---------- Speichern ---------- */
const alsWebp = (c, max) => new Promise((ok, nein) => {
  const f = Math.min(1, max / Math.max(c.width, c.height)), n = leinwand(c.width * f, c.height * f), g = n.getContext("2d");
  g.imageSmoothingQuality = "high"; g.drawImage(c, 0, 0, n.width, n.height);
  n.toBlob(async (b) => (b ? ok(new Uint8Array(await b.arrayBuffer())) : nein(new Error("Bild konnte nicht geschrieben werden."))), "image/webp", 0.86);
});
async function holen(url) { const r = await fetch(url, { cache: "no-store" }); if (!r.ok) throw new Error("Ein bestehendes Bild ist noch nicht online. In zwei Minuten noch einmal speichern."); return new Uint8Array(await r.arrayBuffer()); }

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const { w, fehler } = werkAusFormular();
  if (fehler.length) return melde(`Es fehlt: ${fehler.join(", ")}.`, true);
  const knopf = $("[data-speichern]"); knopf.disabled = true;
  try {
    melde("Bilder werden vorbereitet …");
    const schreiben = new Map(), loeschen = [];
    for (let i = 0; i < fotos.length; i++) {
      const f = fotos[i], n = i + 1;
      if (f.ergebnis) { schreiben.set(`art/bilder/${w.slug}-${n}-800.webp`, await alsWebp(f.ergebnis, 800)); schreiben.set(`art/bilder/${w.slug}-${n}-1600.webp`, await alsWebp(f.ergebnis, 1600)); }
      else if (f.bestehend !== n) for (const g of [800, 1600]) schreiben.set(`art/bilder/${w.slug}-${n}-${g}.webp`, await holen(bildUrl(w.slug, f.bestehend, g)));
    }
    for (let n = fotos.length + 1; n <= (aktuell?.bilder?.length || 0); n++) loeschen.push(`art/bilder/${w.slug}-${n}-800.webp`, `art/bilder/${w.slug}-${n}-1600.webp`);
    for (let versuch = 0; versuch < 2; versuch++) {
      melde("Wird gespeichert …");
      const stand = await gh.stand("art/bilder/");
      const frisch = JSON.parse(await gh.lesen(DATEI));
      const i = frisch.werke.findIndex((x) => x.slug === w.slug);
      if (i >= 0) frisch.werke[i] = w; else frisch.werke.push(w);
      schreiben.set(DATEI, JSON.stringify(frisch, null, 2) + "\n");
      try {
        await gh.commit({ stand, schreiben, loeschen, nachricht: `Werke: ${w.titel} (${w.inventar}) ${aktuell ? "geändert" : "erfasst"}`, fortschritt: melde });
        daten = frisch; aktuell = w; break;
      } catch (f) { if (!(f instanceof GitHubFehler && f.status === 409) || versuch) throw f; }
    }
    fotos = w.bilder.map((b, i) => ({ ...fotos[i], bestehend: i + 1 }));
    zeichneListe();
    $("[data-formular-titel]").textContent = w.titel; $("[data-nummer]").textContent = `Werknummer: ${w.inventar}`; zeige($("[data-druck-teil]"), true);
    meldung.classList.remove("ef-fehler");
    meldung.innerHTML = w.status === "entwurf" ? "Gespeichert als Entwurf. Sichtbar wird das Werk erst mit dem Status «Verfügbar»."
      : `Gespeichert. In etwa zwei Minuten online: <a href="/werke/${esc(w.slug)}/" target="_blank" rel="noopener">ornament.cloud/werke/${esc(w.slug)}/</a>`;
  } catch (f) { melde(f.message || String(f), true); }
  finally { knopf.disabled = false; }
});

/* ---------- Zertifikat (A5, Drucken oder als PDF sichern) ---------- */
$("[data-zertifikat]").addEventListener("click", () => {
  const w = aktuell; if (!w?.inventar) return;
  const ex = w.auflage ? Math.min(w.auflage.gesamt, Math.max(1, zahl(F("exemplar").value) || 1)) : null;
  const en = { ...w, ...(w.en || {}) }, url = `https://ornament.cloud/werke/echtheit/${w.inventar.toLowerCase()}/`, qr = qrSvg(url, { rand: 0, farbe: "#111" });
  const masse = `${w.masse.h} × ${w.masse.b}${w.masse.t ? ` × ${w.masse.t}` : ""} cm`, zoll = [w.masse.h, w.masse.b, w.masse.t].filter(Boolean).map((x) => (x / 2.54).toFixed(1)).join(" × ") + " in";
  const nr = ex ? `${w.inventar} · ${ex}/${w.auflage.gesamt}` : w.inventar;
  const z = [["Technik", "Medium", w.technik, en.technik], ["Masse", "Dimensions", masse, zoll], ...(w.jahr ? [["Jahr", "Year", w.jahr, ""]] : []), ...(w.rahmen ? [["Rahmen", "Frame", w.rahmen, en.rahmen]] : []),
    ...(w.signatur ? [["Signatur", "Signature", w.signatur, en.signatur]] : []), ...(ex ? [["Exemplar", "Copy", `${ex} von ${w.auflage.gesamt}`, `${ex} of ${w.auflage.gesamt}`]] : []), ["Werknummer", "Work number", w.inventar, ""]];
  const bild = fotos[0]?.ergebnis ? fotos[0].ergebnis.toDataURL("image/jpeg", 0.9) : bildUrl(w.slug, 1, 1600);
  let el = $(".ef-zertifikat"); if (!el) { el = document.createElement("div"); el.className = "ef-zertifikat"; document.body.append(el); }
  el.innerHTML = `<section class="zt-blatt">
    <div class="zt-kopf"><b>ornament.cloud</b><span>Echtheitszertifikat · Certificate of Authenticity</span></div><p class="zt-nr">${esc(nr)}</p>
    <div class="zt-werk"><div class="zt-bild"><img src="${bild}" alt=""></div><div><p class="zt-titel">${esc(w.titel)}<small>Christian Strickler${w.jahr ? `, ${w.jahr}` : ""}</small></p>
    <table>${z.map(([k, ke, v, ve]) => `<tr><td class="k">${esc(k)}<span>${esc(ke)}</span></td><td>${esc(v)}${ve && ve !== v ? `<span>${esc(ve)}</span>` : ""}</td></tr>`).join("")}</table></div></div>
    <div class="zt-text"><p>Ich bestätige, dass dieses Werk von mir geschaffen und ${ex ? "als Exemplar der genannten Auflage von mir signiert und nummeriert" : "ein Original"} ist. Werknummer, dieses Zertifikat und das Etikett auf der Rückseite tragen dieselbe Nummer; der Eintrag im Echtheitsregister von ornament.cloud lässt sich über den QR-Code prüfen.</p>
    <p class="en">I confirm that this work was created by me and is ${ex ? "a copy of the stated edition, signed and numbered by me" : "an original"}. The work number, this certificate and the label on the back carry the same number; the entry in the ornament.cloud register of authenticity can be checked via the QR code.</p></div>
    <div class="zt-fuss"><p class="zt-linie">Ort, Datum · Place, date</p><p class="zt-linie">Christian Strickler</p><div class="zt-qr">${qr}<span>ornament.cloud/werke/echtheit/\n${esc(w.inventar.toLowerCase())}/</span></div></div>
  </section>
  <section class="zt-blatt zt-zwei"><p class="zt-hinweis">Etikett für die Rückseite: auf Etikettenpapier drucken und an der gestrichelten Linie schneiden.</p>
    <div class="zt-etikett"><div><b>${esc(nr)}</b><p>${esc(w.titel)}</p><small>Christian Strickler${w.jahr ? `, ${w.jahr}` : ""} · ${esc(masse)}</small><small>Echtheit prüfen · Verify: ornament.cloud</small></div>${qr}</div></section>`;
  const img = el.querySelector("img");
  const los = () => { document.body.classList.add("ef-druck"); setTimeout(() => print(), 50); };
  img.complete ? los() : (img.onload = img.onerror = los);
});
addEventListener("afterprint", () => document.body.classList.remove("ef-druck"));

/* ---------- Start ---------- */
(async () => {
  const s = einstellungenLesen().github;
  if (!s) { zeige(zugang, true); return; }
  try { await verbinden(s); } catch (f) { zeige(zugang, true); alert_(zugang, f.message); }
})();
