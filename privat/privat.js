// Privater Bereich (privat/, 8. Dezember 2026; Seite aus tools/build-b.mjs): anmelden, Werkzeuge zeigen, in Christians Texten suchen.
// Alles Geheime bleibt in privat/*.php und ausserhalb der Website; die Seite kennt weder Passwort noch Texte, nur das Cookie (HttpOnly).
const $ = (id) => document.getElementById(id);
const zeige = (text, fehler = false) => { const stand = $("stand"); stand.textContent = text; stand.classList.toggle("fehler", fehler); stand.hidden = !text; };
const holen = (url) => fetch(url, { credentials: "same-origin" }).then(async (r) => ({ status: r.status, json: await r.json().catch(() => ({})) }));
const schicken = (daten) => fetch("zugang.php", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(daten) })
  .then(async (r) => ({ status: r.status, json: await r.json().catch(() => ({})) }));

const ART = { eigen: "mein Text", "eigen-gemischt": "gemischt", arbeitsdokument: "Arbeitsdokument", gespraech: "Gespräch", wiki: "Wiki" };

/** nur Wege auf dieser Website zurück, nie fremde Adressen (?weiter=/alpha/kunst/) */
export function weiterZiel(such) {
  const w = new URLSearchParams(such).get("weiter") || "";
  return /^\/(?![/\\])[\w\-./]*$/.test(w) && !w.includes("..") ? w : "";
}

function zeigeBereich(an) {
  $("anmeldung").hidden = an;
  for (const id of ["bereich", "filme", "suche", "ende"]) $(id).hidden = !an;
  if (an) document.dispatchEvent(new Event("privat-offen"));   // film.js holt dann die Liste der Filme
}

async function start() {
  const r = await holen("zugang.php");
  if (!r.json.bereit) { zeige("Der private Bereich ist noch nicht eingerichtet: Es fehlt das Passwort (GitHub-Secret STIMME_PASSWORT).", true); return; }
  if (r.json.angemeldet) {
    const weiter = weiterZiel(location.search);
    if (weiter) { location.replace(weiter); return; }
    zeige(""); zeigeBereich(true); return;
  }
  zeige(weiterZiel(location.search) ? "Diese Seite ist privat. Bitte anmelden." : "");
  zeigeBereich(false);
  $("passwort").focus();
}

function treffer(t) {
  const li = document.createElement("li");
  const kopf = document.createElement("div"); kopf.className = "reihe-knopf";
  const art = document.createElement("span"); art.className = `art ${t.art}`; art.textContent = ART[t.art] ?? t.art;
  const wo = document.createElement("span"); wo.className = "klein"; wo.textContent = t.datei;
  kopf.append(art, wo);
  const h = document.createElement("h3"); h.textContent = t.abschnitt && t.abschnitt !== t.titel ? `${t.titel} · ${t.abschnitt}` : t.titel;
  const text = document.createElement("p"); text.className = "text"; text.textContent = t.text;
  li.append(kopf, h, text);
  const knoepfe = document.createElement("div"); knoepfe.className = "reihe-knopf";
  if (!t.ganz) {
    const mehr = document.createElement("button"); mehr.type = "button"; mehr.className = "knopf still"; mehr.textContent = "Ganz lesen";
    mehr.addEventListener("click", async () => {
      mehr.disabled = true;
      const r = await holen(`suche.php?lies=${encodeURIComponent(t.id)}`);
      if (r.status === 200) { text.textContent = r.json.eintrag.text; mehr.remove(); } else mehr.disabled = false;
    });
    knoepfe.append(mehr);
  }
  if (/^\/[\w\-./#?=&%]*$/.test(t.adresse || "")) {
    const a = document.createElement("a"); a.className = "knopf still"; a.href = t.adresse; a.textContent = "Auf der Website"; a.target = "_blank"; a.rel = "noopener";
    knoepfe.append(a);
  }
  if (knoepfe.childElementCount) li.append(knoepfe);
  return li;
}

function verbinden() {
  $("anmeldeform").addEventListener("submit", async (e) => {
    e.preventDefault();
    const knopf = e.submitter; if (knopf) knopf.disabled = true;
    const r = await schicken({ aktion: "anmelden", passwort: $("passwort").value });
    if (knopf) knopf.disabled = false;
    if (r.status !== 200) { zeige(r.json.fehler ?? "Anmelden ging nicht.", true); return; }
    $("passwort").value = "";
    const weiter = weiterZiel(location.search);
    if (weiter) { location.replace(weiter); return; }
    zeige(""); zeigeBereich(true);
  });

  $("abmelden").addEventListener("click", async () => {
    await schicken({ aktion: "abmelden" });
    $("treffer").replaceChildren(); $("suchstand").textContent = "";
    zeige("Abgemeldet."); zeigeBereich(false);
  });

  $("suchform").addEventListener("submit", async (e) => {
    e.preventDefault();
    const q = $("frage").value.trim(); if (!q) return;
    const art = document.querySelector('input[name="art"]:checked')?.value || "";
    const st = $("suchstand"); st.classList.remove("fehler"); st.textContent = "Ich suche …";
    const r = await holen(`suche.php?q=${encodeURIComponent(q)}${art ? `&art=${art}` : ""}`);
    if (r.status === 401) { zeige("Bitte wieder anmelden."); zeigeBereich(false); return; }
    if (r.status !== 200) { st.classList.add("fehler"); st.textContent = r.json.fehler ?? "Die Suche ging nicht."; $("treffer").replaceChildren(); return; }
    const stand = r.json.stand ? `, Stand ${new Date(r.json.stand).toLocaleDateString("de-CH")}` : "";
    st.textContent = r.json.treffer.length ? `${r.json.treffer.length} Treffer in ${r.json.abschnitte} Abschnitten${stand}.` : `Nichts gefunden${stand}.`;
    $("treffer").replaceChildren(...r.json.treffer.map(treffer));
  });
}

if (typeof document !== "undefined" && document.getElementById("stand")) { verbinden(); start(); }
