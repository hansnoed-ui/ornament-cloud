import { hostpoint, kopie, dateiHolen, mediumURL } from "./hostpoint.js?v=1";
import { werkstattStarten } from "../studio-bruecke.js?v=1";
import { zeichen as I } from "./zeichen.js?v=1";
import { blank, studies, types, statuses, toolkit } from "./studien.js?v=1";
import { datum, links, linkGueltig, eindeutig, auswahl, variante, entscheiden, markdown } from "./modell.js?v=1";
import { oeffnen } from "./speicher.js?v=1";
import { projektLesen, projektText } from "./werkstatt.js?v=2";

const $ = (s) => document.querySelector(s);
const main = $("main"),
  dialog = $("dialog"),
  modal = $(".modal");
const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const id = () => crypto.randomUUID();
const felder = { project: "Alle Projekte", status: "Alle Status", type: "Alle Typen" };
let db,
  alle = [],
  tab = 0,
  liste = false,
  paar = [],
  aktiv,
  entwurf,
  arbeitet = false;
let server = false,
  lokalDB;
const ort = () => (server ? "Hostpoint" : "Dieses Gerät");
const kopierZiel = () => (server ? "Auf Gerät kopieren" : "Auf Hostpoint kopieren");
const filter = { sort: "Zuletzt geändert" };
function reset() {
  Object.assign(filter, { project: "", status: "", type: "", fav: false, suche: "" });
  $(".search input").value = "";
}
reset();
const projekte = () => eindeutig(alle.map((e) => e.project)).sort();
const eintrag = (key) => alle.find((e) => e.id === key);
const varianten = () => alle.flatMap((e) => e.variants.map((v) => ({ e, v })));
const fund = (key) => varianten().find((p) => p.v.id === key);
const objekte = new Map();
function url(a) {
  if (a.url && /^s[1-6]-[0-2]\.webp$/.test(a.url)) return a.url;
  if (a.blob) return esc(mediumURL(a));
  if (!(a.file instanceof Blob)) return "";
  if (!objekte.has(a.file)) objekte.set(a.file, URL.createObjectURL(a.file));
  return objekte.get(a.file);
}
function aufraeumen() {
  const genutzt = new Set(varianten().flatMap(({ v }) => v.assets.map((a) => a.file)));
  for (const [file, u] of objekte)
    if (!genutzt.has(file)) {
      URL.revokeObjectURL(u);
      objekte.delete(file);
    }
}
function taste(aktion, name, symbol = "", klasse = "", key = "", nurIcon = false, extra = "") {
  return `<button type="button" class="${klasse}" data-do="${aktion}" data-id="${esc(key)}" ${extra} ${nurIcon ? `title="${esc(name)}" aria-label="${esc(name)}"` : ""}>${I[symbol] || ""}${nurIcon ? "" : esc(name)}</button>`;
}
function auswahlfeld(key, label, werte, wert, symbol = "", klasse = "") {
  const optionen = werte.map((o) => {
    const [k, t] = Array.isArray(o) ? o : [o, o];
    return `<option value="${esc(k)}" ${k === wert ? "selected" : ""}>${esc(t)}</option>`;
  });
  return `<span class="select ${klasse}">${I[symbol] || ""}<select name="${key}" aria-label="${label}">${optionen.join("")}</select>${I.ChevronDown}</span>`;
}
const zustand = (e) => `<span class="status s${statuses.indexOf(e.status)}"><i></i>${esc(e.status)}</span>`;
const typ = (e) =>
  I[
    ["Clapperboard", "Orbit", "AudioLines", "Image", "FlaskConical", "FileText", "Folder", "Lightbulb"][
      types.indexOf(e.type)
    ]
  ];
const druck = (an) => `aria-pressed="${an}"`;
const neu = () => taste("new", "Neuer Eintrag", "Plus", "primary add");
const kopf = (titel, n, aktion) =>
  `<div class="heading"><h1>${titel}${n === null ? "" : ` <span>${n}</span>`}</h1>${aktion}</div>`;
const leer = (icon, titel, aktion) => `<section class="empty">${I[icon]}<h2>${titel}</h2>${aktion}</section>`;
const werkstatt = '<a href="../" target="_blank" rel="noopener" class="werkstatt">Werkstatt öffnen</a>';
function bild(e, v) {
  const a = v.assets.find((a) => a.kind === "image") || v.assets.find((a) => a.kind === "video");
  if (!a) return `<div class="fallback f${types.indexOf(e.type)}">${typ(e)}</div>`;
  return a.kind === "image"
    ? `<img class="cover" alt="" src="${url(a)}">`
    : `<video class="cover" muted playsinline preload="metadata" src="${url(a)}"></video>`;
}
function medien(a) {
  const u = url(a),
    n = esc(a.name);
  const link = `<a href="${u}" download="${n}">${I.Paperclip}${n}</a>`;
  let inhalt = link;
  if (a.kind === "image") inhalt = `<a href="${u}" target="_blank" rel="noopener"><img alt="${n}" src="${u}"></a>`;
  if (a.kind === "audio" || a.kind === "video")
    inhalt = `<${a.kind} controls playsinline preload="metadata" src="${u}"></${a.kind}>${link}`;
  if (a.projekt)
    inhalt = `<h3>LAB-Projekt</h3><p>${esc(projektText(a.projekt))}</p>${link}<small>Das Originalarchiv bleibt erhalten.</small>`;
  return `<div class="asset">${inhalt}</div>`;
}
function karte(e) {
  const k = e.id,
    n = e.variants.length;
  return `<article class="card">
    <div class="art">${bild(e, e.variants[0])}${zustand(e)}
    ${taste("fav", e.fav ? "Markierung entfernen" : "Eintrag merken", "Bookmark", "mark", k, true, druck(e.fav))}</div>
    <div class="content"><h2>${taste("open", e.title, "", "", k)}</h2><p>${esc(e.description || e.type)}</p>
    <div class="foot"><span>${I.Folder}${esc(e.project)}</span><i></i>
    ${taste("open", n + (n === 1 ? " Variante" : " Varianten"), "Layers3", "variants", k)}
    <div class="more">${taste("menu", "Aktionen für " + e.title, "Ellipsis", "icon", k, true, 'aria-expanded="false"')}
    <div class="popover" hidden>
      ${taste("edit", "Bearbeiten", "Pencil", "", k)}
      ${taste("copy", "Variante anlegen", "Copy", "", k)}
      ${taste("compare", "Vergleichen", "Columns2", "", k)}
      ${taste("transfer", kopierZiel(), "Upload", "", k)}
      ${taste("export", "Markdown exportieren", "FileDown", "", k)}
      ${taste("delete", "Eintrag löschen", "Trash2", "danger", k)}
    </div></div></div></div></article>`;
}
function uebersicht() {
  const treffer = auswahl(alle, filter),
    aktiv = filter.suche || filter.project || filter.type || filter.status || filter.fav;
  const werte = { project: projekte(), status: statuses, type: types };
  const filterZeile = Object.keys(felder)
    .map((k, i) =>
      auswahlfeld(
        k,
        ["Projekt filtern", "Status filtern", "Typ filtern"][i],
        [["", matchMedia("(max-width: 640px)").matches ? ["Projekt", "Status", "Typ"][i] : felder[k]], ...werte[k]],
        filter[k],
        ["Folder", "CircleDashed", "Shapes"][i],
        filter[k] ? "chosen" : "",
      ),
    )
    .join("");
  main.innerHTML =
    kopf("Experimente", treffer.length, neu()) +
    `<div class="filters">${filterZeile}
    ${taste("favorites", "Nur gemerkte Einträge", "Bookmark", "favorite", "", true, druck(filter.fav))}
    <div class="filtersRight">${auswahlfeld("sort", "Sortierung", ["Zuletzt geändert", "Titel A–Z", "Projekt"], filter.sort, "ArrowDownWideNarrow", "sort")}
    <div class="toggle">${taste("grid", "Rasteransicht", "LayoutGrid", "", "", true, druck(!liste))}${taste("list", "Listenansicht", "List", "", "", true, druck(liste))}</div></div></div>
    ${aktiv ? taste("reset", "Filter zurücksetzen", "X", "clear") : ""}
    ${
      treffer.length
        ? `<div class="${liste ? "list" : "grid"}">${treffer.map(karte).join("")}</div>`
        : leer(
            "Search",
            aktiv ? "Keine passenden Einträge" : "Noch keine Experimente",
            aktiv ? taste("reset", "Alle anzeigen") : neu(),
          )
    }
    <footer>${taste("info", "Speicher und Werkstatt", "BookOpen")}${werkstatt}
    ${treffer.length ? taste("export", aktiv ? "Auswahl als Markdown" : "Alle Einträge als Markdown", "FileDown") : ""}</footer>`;
}
function notizen(e, v) {
  const absatz = (h, t) => `<section><h3>${h}</h3><p>${esc(t)}</p></section>`;
  return `<div class="notes"><div class="tags">${zustand(e)}<span>${I.Folder}${esc(e.project)}</span><span>${typ(e)}${esc(e.type)}</span></div>
    ${e.description ? `<p>${esc(e.description)}</p>` : ""}${v.notes ? absatz("Notizen zur Variante", v.notes) : ""}
    ${e.tools.length ? `<section><h3>Werkzeuge</h3><div class="chips">${e.tools.map((t) => `<span>${esc(t)}</span>`).join("")}</div></section>` : ""}
    ${absatz("Nächste Schritte", v.steps || "Noch keine Schritte eingetragen.")}${absatz("Offene Fragen", v.questions || "Keine offenen Fragen.")}
    ${links(v)
      .filter(linkGueltig)
      .map((l) => `<a target="_blank" rel="noreferrer" href="${esc(l)}">${I.ExternalLink}${esc(l)}</a>`)
      .join("")}</div>`;
}
const protokoll = (d) =>
  `<div class="log"><small>${datum(d.date)} · ${esc(d.context)}</small><h3>${esc(d.choice)}</h3><p>${esc(d.reason)}</p></div>`;
function vergleich() {
  const w = varianten();
  const a = fund(paar[0]) || w[0];
  const b =
    w.find((x) => x.v.id === paar[1] && x.v !== a.v) ||
    w.find((x) => x.e === a.e && x.v !== a.v) ||
    w.find((x) => x.v !== a.v);
  if (!b) {
    main.innerHTML =
      kopf("Vergleich", null, "") +
      leer(
        "Columns2",
        "Zwei Varianten vergleichen",
        a ? taste("copy", "Zweite Variante anlegen", "Plus", "", a.e.id) : neu(),
      );
    return;
  }
  paar = [a.v.id, b.v.id];
  const spalte = ({ e, v }, i) => {
    const label = "Variante " + (i ? "B" : "A");
    return `<section class="column"><label>${label}${auswahlfeld(
      "seite" + i,
      label,
      w.map((p) => [p.v.id, p.e.title + " · " + p.v.name]),
      v.id,
    )}</label>
      <div class="compareBody">${v.assets.length ? medien(v.assets[0]) : bild(e, v)}<div class="inner">
      ${taste("variant", e.title, "", "titleLink", v.id)}<h2>${esc(v.name)}</h2>${notizen(e, v)}${v.assets.slice(1).map(medien).join("")}</div></div></section>`;
  };
  main.innerHTML =
    kopf("Vergleich", null, taste("decide", "Entscheidung festhalten", "Scale", "primary")) +
    `<div class="comparison">${spalte(a, 0)}${spalte(b, 1)}</div>`;
}
function verlauf() {
  const log = alle.flatMap((e) => e.decisions.map((d) => ({ d, e }))).sort((a, b) => b.d.date - a.d.date);
  main.innerHTML =
    kopf("Entscheidungen", log.length, taste("tab", "Zum Vergleich", "Columns2", "", "1")) +
    (log.length
      ? `<div class="history">${log.map(({ d, e }) => `<section>${taste("open", e.title, "", "titleLink", e.id)}${protokoll(d)}</section>`).join("")}</div>`
      : leer("BookOpen", "Noch keine Entscheidungen", taste("tab", "Varianten vergleichen", "Columns2", "", "1")));
}
function zeichne(n = tab) {
  tab = n;
  document.querySelectorAll("nav button").forEach((b, i) => {
    b.classList.toggle("on", i === tab);
    b.setAttribute("aria-current", i === tab ? "page" : "false");
  });
  [uebersicht, vergleich, verlauf][tab]();
  main.insertAdjacentHTML(
    "afterbegin",
    `<div class="ablage" role="group" aria-label="Speicherort">
    ${taste("lokal", "Dieses Gerät", "", "", "", false, druck(!server))}
    ${taste("server", "Hostpoint", "", "", "", false, druck(server))}
    ${taste("aktualisieren", "Neu laden", "", "")}
    </div>`,
  );
}
function fenster(titel, html, breit = false) {
  dialog.classList.toggle("wide", breit);
  modal.innerHTML = `<div class="mtop"><h2 id="titel">${esc(titel)}</h2>${taste("close", "Schliessen", "X", "icon", "", true)}</div>${html}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $(".mtop button").focus({ preventScroll: true });
}
function detail(e, v = e.variants[0]) {
  aktiv = v.id;
  fenster(
    e.title,
    `<div class="detailNav">
    ${auswahlfeld(
      "aktiv",
      "Aktive Variante",
      e.variants.map((x) => [x.id, x.name]),
      v.id,
      "Layers3",
    )}
    ${taste("copy", "Variante", "Plus", "", e.id)}${taste("edit", "Bearbeiten", "Pencil", "", e.id)}</div>
    <div class="detail"><div>${v.assets.length ? v.assets.map(medien).join("") : bild(e, v)}<div class="verbindung">${anschluss(v)}
    ${taste("transfer", kopierZiel(), "Upload", "", e.id)}</div></div>
    <div>${notizen(e, v)}${e.decisions.map(protokoll).join("")}</div></div>
    <div class="bar">${taste("delete", "Eintrag löschen", "Trash2", "danger delete", e.id, true)}
    ${taste("export", "Markdown", "FileDown", "", e.id)}${taste("compare", "Vergleichen", "Columns2", "primary", e.id)}</div>`,
    true,
  );
}
function feld(key, titel, wert, platz = "", zeilen = 0, pflicht = false) {
  const attr = `name="${key}" placeholder="${esc(platz)}" ${pflicht ? "required" : ""}`;
  return `<label>${titel}${pflicht ? " *" : ""}${
    zeilen
      ? `<textarea ${attr} rows="${zeilen}" maxlength="30000">${esc(wert)}</textarea>`
      : `<input ${attr} maxlength="160" value="${esc(wert)}" ${key === "project" ? 'list="projekte"' : ""}>`
  }</label>`;
}
function ende(text, klasse = "primary") {
  return `<div class="bar"><div role="alert" class="error" hidden></div>
    ${taste("cancel", "Abbrechen")}<button type="submit" class="${klasse}">${esc(text)}</button></div>`;
}
function editor(e, v, modus) {
  const kopie = modus === "copy";
  entwurf = { e, v: { ...v, assets: [...v.assets] }, modus };
  const titel = kopie ? "Variante anlegen" : modus === "new" ? "Neuer Eintrag" : "Eintrag bearbeiten";
  fenster(
    titel,
    `<form id="editor"><fieldset><small>${server ? "Ablage auf Hostpoint. Beim Speichern werden die Medien in den privaten Bereich übertragen." : "Nur auf diesem Gerät. Das Löschen der Websitedaten entfernt auch die lokalen Einträge."}</small>
    ${
      kopie
        ? `<p class="notice">${v.vonWerkstatt ? "Aus der Werkstatt übernommen. Prüfe den Entwurf und speichere ihn als neue Variante." : `Kopie aus «${esc(e.title)}». Du kannst Medien und Notizen unabhängig ändern.`}</p>`
        : `
    ${feld("title", "Titel", e.title, "Name des Experiments", 0, true)}
    <div class="pair">${feld("project", "Projekt", e.project, "Wählen oder neu anlegen", 0, true)}
    <datalist id="projekte">${eindeutig([...projekte(), "REA", "JEV", "ORNA"])
      .map((p) => `<option value="${esc(p)}"></option>`)
      .join("")}</datalist>
    <label>Status${auswahlfeld("status", "Status", statuses, e.status)}</label></div>
    <label>Typ${auswahlfeld("type", "Typ", types, e.type)}</label>
    ${feld("description", "Beschreibung", e.description, "Was möchtest du herausfinden?", 3)}
    <div><h3>Werkzeuge</h3><div class="chips">${toolkit.map((t) => taste("tool", t, "", "", t, false, druck(e.tools.includes(t)))).join("")}</div>
    <input aria-label="Weitere Werkzeuge" name="extra" value="${esc(e.tools.filter((t) => !toolkit.includes(t)).join(", "))}" placeholder="Weitere Werkzeuge, mit Komma getrennt"></div><hr>`
    }
    ${feld("name", "Variantenname", v.name, "z. B. Weicher Übergang", 0, true)}
    ${feld("notes", "Notizen zur Variante", v.notes, "Aufbau, Parameter und Beobachtungen", 3)}
    <div><h3>Medien und LAB-Projekte</h3><div id="dateien"></div>
    <label class="upload">${I.Upload}Dateien auswählen<input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,image/avif,video/*,audio/*,application/pdf,.zip"></label>
    <small>Bild, Audio, Video, PDF oder .ornalab.zip · ${server ? "bis 512 MB pro Datei" : "lokal im Browser"}</small></div>
    ${feld("links", "Links", v.links, "https://… (ein Link pro Zeile)", 2)}
    ${feld("steps", "Nächste Schritte", v.steps, "Was ist der nächste konkrete Versuch?", 3)}
    ${feld("questions", "Offene Fragen", v.questions, "Was ist noch ungeklärt?", 2)}
  </fieldset>${ende(kopie ? "Variante speichern" : "Speichern")}</form>`,
  );
  dateien();
}
function dateien() {
  $("#dateien").innerHTML = entwurf.v.assets
    .map(
      (a, i) => `<div class="file">
    ${a.kind === "image" ? `<img src="${url(a)}" alt="">` : I.Paperclip}
    <span>${esc(a.name)}${a.projekt ? `<br><small>${esc(projektText(a.projekt))}</small>` : ""}</span>
    ${i > 0 ? taste("first", "An erste Stelle", "Layers3", "icon", i, true) : ""}
    ${taste("drop", "Medium entfernen", "X", "icon", i, true)}</div>`,
    )
    .join("");
}
async function anhaengen(input) {
  const dateienListe = Array.from(input.files);

  const neu = [];
  for (const file of dateienListe) {
    const name = file.name;
    if (/\.ornalab\.zip$/i.test(name)) {
      neu.push({ name, file, kind: "archive", projekt: await projektLesen(file) });
    } else {
      if (!/^(image\/(jpeg|png|gif|webp|avif)|audio\/[\w.+-]+|video\/[\w.+-]+|application\/pdf)$/.test(file.type))
        throw new Error("Unbekannter Dateityp: " + name);
      neu.push({ name, file, kind: file.type.split("/")[0] });
    }
  }
  entwurf.v.assets.push(...neu);
  const titel = $("#editor input[name=title]");
  if (titel && !titel.value && neu[0]?.projekt) titel.value = neu[0].projekt.titel.slice(0, 160);
  dateien();
}
function lesen(d) {
  const { e, v, modus } = entwurf;
  const wert = (k) => d.get(k).trim();
  const neu = { ...v };
  delete neu.vonWerkstatt;
  for (const k of ["name", "notes", "links", "steps", "questions"]) neu[k] = wert(k);
  if (!neu.name || e.variants.some((x) => x.id !== v.id && x.name.toLowerCase() === neu.name.toLowerCase()))
    throw new Error("Bitte einen eindeutigen Variantennamen eintragen.");
  if (!links(neu).every(linkGueltig))
    throw new Error("Bitte je Zeile einen vollständigen Link mit https:// oder http:// eingeben.");
  if (modus === "copy") return { ...e, variants: [...e.variants, neu] };
  const daten = { ...e, variants: e.variants.map((x) => (x.id === v.id ? neu : x)) };
  for (const k of ["title", "project", "description", "status", "type"]) daten[k] = wert(k);
  if (!daten.title || !daten.project) throw new Error("Bitte Titel und Projekt angeben.");
  daten.tools = eindeutig([
    ...Array.from(dialog.querySelectorAll(".chips [aria-pressed=true]"), (b) => b.dataset.id),
    ...wert("extra").split(","),
  ]);
  return daten;
}
function entscheidung() {
  const [a, b] = paar.map(fund);
  fenster(
    "Entscheidung festhalten",
    `<form id="wahl"><fieldset>
    <label>Wie geht es weiter?${auswahlfeld("wahl", "Entscheidung", [["", "Bitte auswählen"], ["A", "A · " + a.v.name], ["B", "B · " + b.v.name], "Beide kombinieren", "Beide weiterentwickeln", "Beide verwerfen", "Entscheidung vertagen"], "")}</label>
    <label class="promote" hidden><input type="checkbox" name="zeigen">Diese Variante auf der Übersichtskarte zeigen</label>
    ${feld("grund", "Begründung und nächste Schritte", "", "Was hat den Ausschlag gegeben?", 5, true)}
    <small id="ablage">Ablage unter «${esc(a.e.title)}»</small>
  </fieldset>${ende("Speichern")}</form>`,
  );
}
function schliessen() {
  dialog.close();
  modal.replaceChildren();
  aktiv = entwurf = null;
  aufraeumen();
}
function zurueck() {
  const p = fund(aktiv);
  if (dialog.querySelector("form") && p) {
    entwurf = null;
    aufraeumen();
    detail(p.e, p.v);
  } else schliessen();
}
function meldung(err) {
  const text =
    err.name === "QuotaExceededError" ? "Zu wenig Platz im Browser. Bitte eine kleinere Datei wählen." : err.message;
  const box = $("dialog .error");
  if (box) {
    box.textContent = text;
    box.hidden = false;
  } else window.alert(text);
}
async function arbeit(fn) {
  if (arbeitet) return;
  arbeitet = true;
  const feld = dialog.querySelector("fieldset"),
    knopf = dialog.querySelector("button[type=submit]");
  if (feld) feld.disabled = true;
  if (knopf) knopf.disabled = true;
  const box = $("dialog .error");
  if (box) box.hidden = true;
  try {
    await fn();
  } catch (err) {
    meldung(err);
  } finally {
    arbeitet = false;
    $("#fortschritt")?.remove();
    if (feld) feld.disabled = false;
    if (knopf) knopf.disabled = false;
  }
}
async function speichern(e, loeschen = false) {
  const res = await db.speichern(e, loeschen);
  alle = alle.filter((x) => x.id !== e.id);
  if (res) alle.unshift(res);
  return res;
}
dialog.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const d = new FormData(ev.target);
  arbeit(async () => {
    if (ev.target.id === "kopieren") {
      const ziel = !server,
        original = eintrag(ev.target.dataset.key);
      const index = original.variants.findIndex((v) => v.id === aktiv);
      const ablage = await speicher(ziel);
      fortschritt("Kopie wird vorbereitet …");
      const kopiert = await ablage.speichern(await kopie(original));
      schliessen();
      await wechsel(ziel);
      const e = eintrag(kopiert.id);
      if (e) detail(e, e.variants[index]);
    } else if (ev.target.id === "editor") {
      const { modus, v } = entwurf;
      const e = await speichern(lesen(d));
      schliessen();
      if (modus === "new") reset();
      if (modus === "copy" && tab === 1) {
        paar = [e.variants[0].id, v.id];
        zeichne();
      } else {
        zeichne(modus === "new" ? 0 : tab);
        detail(
          e,
          e.variants.find((x) => x.id === v.id),
        );
      }
    } else if (ev.target.id === "wahl") {
      const [a, b] = paar.map(fund);
      await speichern(entscheiden(a, b, d.get("wahl"), d.get("grund"), d.has("zeigen")));
      schliessen();
      zeichne(2);
    } else if (ev.target.id === "loeschen") {
      await speichern(eintrag(ev.target.dataset.key), true);
      schliessen();
      if (!projekte().includes(filter.project)) filter.project = "";
      zeichne();
    }
  });
});
dialog.oncancel = (ev) => {
  ev.preventDefault();
  if (!arbeitet) zurueck();
};
dialog.addEventListener("click", (ev) => {
  if (ev.target === dialog && !arbeitet && dialog.classList.contains("wide")) schliessen();
});
function download(rows) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([rows.map(markdown).join("\n\n---\n\n")], { type: "text/markdown;charset=utf-8" }));
  a.download = (rows.length === 1 ? rows[0].title.replace(/[^\wäöüÄÖÜ-]+/g, "-") : "Ornament-Cloud-LAB") + ".md";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function menueZu() {
  document.querySelectorAll(".popover:not([hidden])").forEach((m) => {
    m.hidden = true;
    m.previousElementSibling.setAttribute("aria-expanded", "false");
  });
}
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-do]");
  const offen = b?.getAttribute("aria-expanded") === "true";
  menueZu();
  if (arbeitet || !b) return;
  if (!db && !["server", "lokal", "aktualisieren"].includes(b.dataset.do)) return;
  const { do: aktion, id: k } = b.dataset;
  const e = eintrag(k),
    v = e?.variants.find((x) => x.id === aktiv) || e?.variants[0];
  switch (aktion) {
    case "server":
    case "lokal":
    case "aktualisieren":
      arbeit(() => wechsel(aktion === "aktualisieren" ? server : aktion === "server"));
      break;
    case "transfer":
      fenster(
        kopierZiel(),
        `<form id="kopieren" data-key="${esc(e.id)}"><p>«${esc(e.title)}» mit allen Varianten, Medien und Entscheidungen ${server ? "in diesem Browser speichern" : "in den privaten Bereich auf Hostpoint hochladen"}? Die Kopie ist unabhängig vom Original. Weitere Änderungen bleiben getrennt.</p>${ende(kopierZiel())}</form>`,
      );
      break;
    case "werkstatt":
      starten(fund(aktiv));
      break;
    case "home":
    case "reset":
      reset();
      zeichne(0);
      break;
    case "info":
      fenster(
        "Speicher und Werkstatt",
        `<div class="notes"><p>Aktive Ablage: ${ort()}. Hostpoint speichert deine Karten und Medien für alle Geräte mit demselben privaten Zugang. «Neu laden» holt den aktuellen Stand.</p>
  <p>«Dieses Gerät» zeigt die bisherige Ablage im Browser. Ihre Daten bleiben nach dem Abmelden und gehen beim Löschen der Websitedaten verloren. Über das Kartenmenü kannst du eine unabhängige Kopie auf die andere Seite übertragen.</p>
  <p>Öffne eine Karte und wähle «In Werkstatt öffnen». In der Werkstatt übergibst du den neuen Stand mit «Als Variante ins Studio». Speichere den Entwurf im Studio. Behalte deine Originaldateien. Markdown sichert nur Text und Verweise.</p>${werkstatt}</div><div class="bar">${taste("close", "Schliessen")}</div>`,
      );
      break;
    case "tab":
      zeichne(Number(k));
      break;
    case "grid":
    case "list":
      liste = aktion === "list";
      zeichne();
      break;
    case "menu":
      if (!offen) {
        b.nextElementSibling.hidden = false;
        b.setAttribute("aria-expanded", "true");
      }
      break;
    case "favorites":
      filter.fav = !filter.fav;
      zeichne();
      break;
    case "fav":
      arbeit(async () => {
        await speichern({ ...e, fav: !e.fav });
        zeichne();
      });
      break;
    case "open":
      detail(e);
      break;
    case "variant":
      detail(fund(k).e, fund(k).v);
      break;
    case "close":
    case "cancel":
      zurueck();
      break;
    case "new": {
      const neu = {
        ...blank(id()),
        project: filter.project,
        status: filter.status || "Idee",
        type: filter.type || "Experiment",
      };
      editor(neu, neu.variants[0], "new");
      break;
    }
    case "copy":
      editor(e, variante(e, v), "copy");
      break;
    case "edit":
      editor(e, v, "edit");
      break;
    case "tool":
      b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
      break;
    case "first":
    case "drop": {
      const a = entwurf.v.assets;
      const [eintrag] = a.splice(Number(k), 1);
      if (aktion === "first") a.unshift(eintrag);
      dateien();
      break;
    }
    case "export":
      download(e ? [e] : auswahl(alle, filter));
      break;
    case "delete":
      fenster(
        "Eintrag löschen?",
        `<form id="loeschen" data-key="${esc(k)}"><p>«${esc(e.title)}» mit allen Varianten, Anhängen und Entscheidungen ${server ? "auf Hostpoint" : "in diesem Browser"} unwiderruflich löschen?</p>${ende("Eintrag löschen", "danger")}</form>`,
      );
      break;
    case "compare":
      paar = [v.id, e.variants.find((x) => x !== v)?.id];
      schliessen();
      zeichne(1);
      window.scrollTo(0, 0);
      break;
    case "decide":
      entscheidung();
      break;
  }
});
document.addEventListener("change", ({ target: t }) => {
  if (t.type === "file") {
    arbeit(async () => {
      try {
        await anhaengen(t);
      } finally {
        t.value = "";
      }
    });
    return;
  }
  if (t.tagName !== "SELECT") return;
  const k = t.name,
    val = t.value;
  if (t.closest("main") && Object.hasOwn(filter, k)) {
    filter[k] = val;
    zeichne();
  }
  if (k === "aktiv") detail(fund(val).e, fund(val).v);
  if (k.startsWith("seite")) {
    const i = Number(k.slice(-1));
    if (paar[1 - i] === val) paar.reverse();
    else paar[i] = val;
    zeichne();
  }
  if (k === "wahl") {
    $(".promote").hidden = !["A", "B"].includes(val);
    $("#ablage").textContent = "Ablage unter «" + fund(paar[val === "B" ? 1 : 0]).e.title + "»";
  }
});
$("#lupe").innerHTML = I.Search;
const suche = $(".search input");
suche.oninput = () => {
  if (db) {
    filter.suche = suche.value;
    zeichne(0);
  }
};
suche.onfocus = () => {
  if (db && tab !== 0) zeichne(0);
};
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") menueZu();
  if (!dialog.open && ev.key === "/" && document.activeElement !== suche) {
    ev.preventDefault();
    suche.focus();
  }
});
function fortschritt(text) {
  const ziel = dialog.open ? dialog.querySelector(".bar") || modal : main;
  let box = $("#fortschritt");
  if (!box) {
    box = document.createElement("small");
    box.id = "fortschritt";
    box.role = "status";
    ziel.prepend(box);
  }
  box.textContent = text;
}
async function speicher(online) {
  if (online) return hostpoint(studies, fortschritt);
  lokalDB ??= await oeffnen(studies);
  return lokalDB;
}
async function wechsel(online) {
  const ziel = await speicher(online);
  const karten = await ziel.liste();
  db = ziel;
  server = online;
  alle = karten;
  reset();
  paar = [];
  aufraeumen();
  zeichne(0);
  try {
    localStorage.setItem("lab-studio-ablage", online ? "hostpoint" : "lokal");
  } catch {}
}
function anschluss(v) {
  const medien = v.assets.map((a, i) => [a, i]).filter(([a]) => ["image", "audio", "video", "archive"].includes(a.kind));
  const erste = medien.find(([a]) => a.kind === "archive") || medien[0];
  return (
    (medien.length > 1
      ? auswahlfeld(
          "material",
          "Material für die Werkstatt",
          medien.map(([a, i]) => [String(i), a.name]),
          String(erste[1]),
        )
      : "") +
    taste(
      "werkstatt",
      erste ? "In Werkstatt öffnen" : "Leere Werkstatt öffnen",
      "ExternalLink",
      "primary",
      erste ? String(erste[1]) : "",
    )
  );
}
function starten({ e, v }) {
  const key = dialog.querySelector('[name="material"]')?.value ?? dialog.querySelector('[data-do="werkstatt"]').dataset.id;
  const a = key === "" ? null : v.assets[Number(key)];
  const speicherort = db;
  werkstattStarten(
    async () => ({ titel: e.title, datei: a ? await dateiHolen(a) : null, archiv: a?.kind === "archive" }),
    async ({ archiv, vorschau }) => {
      const bereit = () =>
        !arbeitet &&
        db === speicherort &&
        eintrag(e.id) === e &&
        (!dialog.open || (aktiv === v.id && dialog.classList.contains("wide")));
      if (!bereit())
        throw new Error(
          "Bitte die ursprüngliche Karte im Studio öffnen und zuerst andere Bearbeitungen abschliessen. Alternativ das Projekt lokal speichern.",
        );
      const projekt = await projektLesen(archiv);
      if (!bereit()) throw new Error("Das Studio hat die Ansicht gewechselt. Bitte erneut übergeben.");
      const neu = variante(e, v);
      neu.assets = [{ name: archiv.name, file: archiv, kind: "archive", projekt }];
      if (vorschau instanceof File && vorschau.type === "image/png")
        neu.assets.unshift({ name: vorschau.name, file: vorschau, kind: "image" });
      neu.notes = [v.notes, projektText(projekt)].filter(Boolean).join("\n\n");
      neu.vonWerkstatt = true;
      aktiv = v.id;
      editor(e, neu, "copy");
    },
    meldung,
  );
}

let online = location.hostname === "ornament.cloud";
try {
  const pref = localStorage.getItem("lab-studio-ablage");
  if (pref) online = pref === "hostpoint";
} catch {}
try {
  await wechsel(online);
} catch (err) {
  main.innerHTML = `<div class="notes"><p role="alert">${esc(err.message)} Bitte die Anmeldung und Verbindung prüfen.</p>
  <div class="chips">${taste("server", "Hostpoint erneut laden")}${taste("lokal", "Dieses Gerät öffnen")}<a href="/privat/?weiter=%2Falpha%2Flab%2Fstudio%2F">Anmelden</a></div></div>`;
}
matchMedia("(max-width: 640px)").addEventListener("change", () => {
  if (db && tab === 0) zeichne();
});
