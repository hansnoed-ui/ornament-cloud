// ornament.cloud/b/ – das Skript des Neubaus (ES-Modul, ohne Abhängigkeiten, ohne Aufrufe nach aussen).
// Vier Dinge: die Fäden im Feld zeichnen, auf der Startseite den Leitsatz wechseln, Teilen (Web Share oder Link kopieren),
// und auf den Angebotsseiten aus den Wahlen ein Briefing setzen. Ohne Skript bleibt alles lesbar und verlinkt.

const EN = document.documentElement.lang === "en";   // /b/en/: die Meldungen auf Englisch (20. Oktober 2026)
const ZH = document.documentElement.lang.startsWith("zh");   // /zh/ (7. Dezember 2026): die Meldungen auf Chinesisch
const t = (de, en, zh) => (ZH ? zh : EN ? en : de);
const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
const zufall = (n) => { const a = new Uint32Array(1); try { crypto.getRandomValues(a); return a[0] % n; } catch { return Math.floor(Math.random() * n); } };

/* ---------- Meldung unten (Link kopiert) ---------- */
let meldungEl;
function melde(text) {
  if (!meldungEl) { meldungEl = document.createElement("div"); meldungEl.className = "meldung"; meldungEl.setAttribute("role", "status"); document.body.append(meldungEl); }
  meldungEl.textContent = text; meldungEl.classList.add("da");
  clearTimeout(meldungEl._t); meldungEl._t = setTimeout(() => meldungEl.classList.remove("da"), 1800);
}

/* ---------- Das Feld: Fäden zwischen Zellen ---------- */
function feld(rahmen) {
  const feld = rahmen.querySelector(".feld"), svg = rahmen.querySelector(".feld-faeden");
  if (!feld || !svg) return;
  const zellen = [...feld.querySelectorAll("a[data-n]")];
  const byN = new Map(zellen.map((z) => [+z.dataset.n, z]));
  let paare = [];
  try { paare = JSON.parse(rahmen.dataset.faeden || "[]"); } catch {}
  const nachbarn = new Map();
  for (const [a, b] of paare) { (nachbarn.get(a) || nachbarn.set(a, new Set()).get(a)).add(b); (nachbarn.get(b) || nachbarn.set(b, new Set()).get(b)).add(a); }

  const mitte = (z) => { const r = z.getBoundingClientRect(), f = feld.getBoundingClientRect(); return [r.left - f.left + r.width / 2, r.top - f.top + r.height / 2]; };
  let gezeichnet = false;
  function zeichnen() {
    const f = feld.getBoundingClientRect();
    svg.setAttribute("viewBox", `0 0 ${f.width} ${f.height}`);
    svg.replaceChildren();
    paare.forEach(([a, b], i) => {
      const za = byN.get(a), zb = byN.get(b); if (!za || !zb) return;
      const [x1, y1] = mitte(za), [x2, y2] = mitte(zb);
      // leicht gebogen, immer zur selben Seite: so kreuzen sich die Fäden wie in einem Ornament
      const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, k = Math.min(60, l * 0.22);
      const cx = (x1 + x2) / 2 - (dy / l) * k, cy = (y1 + y2) / 2 + (dx / l) * k;
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
      p.dataset.a = a; p.dataset.b = b;
      svg.append(p);
      if (rahmen.dataset.still != null) p.classList.add("leise");
      else if (!gezeichnet && !ruhig) { p.style.setProperty("--l", Math.ceil(p.getTotalLength()) + "px"); p.style.setProperty("--d", `${0.15 + i * 0.09}s`); p.classList.add("wachsen"); }
    });
    gezeichnet = true;
  }
  zeichnen();
  addEventListener("resize", () => { clearTimeout(feld._r); feld._r = setTimeout(zeichnen, 120); });

  function hervor(n) {
    const nah = nachbarn.get(n) || new Set();
    zellen.forEach((z) => z.classList.toggle("nah", nah.has(+z.dataset.n)));
    const still = rahmen.dataset.still != null;
    svg.querySelectorAll("path").forEach((p) => p.classList.toggle("leise", n == null ? still : +p.dataset.a !== n && +p.dataset.b !== n));
  }
  zellen.forEach((z) => {
    z.addEventListener("pointerenter", () => hervor(+z.dataset.n));
    z.addEventListener("focus", () => hervor(+z.dataset.n));
    z.addEventListener("pointerleave", () => hervor(null));
    z.addEventListener("blur", () => hervor(null));
  });
  return { zellen, hervor };
}

/* ---------- Startseite: der Leitsatz wechselt mit dem Feld ---------- */
function buehne(el) {
  const daten = document.getElementById("zettel-daten");
  if (!daten) return;
  let zettel = [];
  try { zettel = JSON.parse(daten.textContent); } catch { return; }
  const satz = el.querySelector(".leitsatz"), woher = el.querySelector(".woher a"), nochmal = el.querySelector(".nochmal");
  const vt = el.querySelector(".vorschau-titel");
  const rahmen = el.querySelector(".feld-rahmen"), f = rahmen && feld(rahmen);
  let aktuell = +(el.dataset.aktuell || 0);
  function zeige(n, { markieren = true } = {}) {
    const z = zettel.find((x) => x.n === n); if (!z) return;
    aktuell = n;
    satz.textContent = z.leitsatz;
    if (vt) { vt.querySelector(".n").textContent = `${t("Zettel", "Note", "卡片")} ${z.n}`; vt.querySelector(".t").textContent = z.titel; }
    woher.href = `${t("/", "/en/", "/zh/")}zettel/${z.slug}/`;   // seit 16. November 2026 an der Wurzel   // auf Englisch zum englischen Zettel (22. Oktober 2026: «lande ich in der deutschen Version»)
    if (!ruhig) { satz.classList.remove("wechsel"); void satz.offsetWidth; satz.classList.add("wechsel"); }
    if (f && markieren) f.zellen.forEach((c) => c.classList.toggle("aktiv", +c.dataset.n === n));
  }
  // beim Aufruf ein anderer als der eingebaute, jedes Mal ein anderer
  let n = 1 + zufall(zettel.length); if (n === aktuell) n = (n % zettel.length) + 1;
  zeige(n);
  const naechster = () => { let m = 1 + zufall(zettel.length); if (m === aktuell) m = (m % zettel.length) + 1; zeige(m); };
  nochmal?.addEventListener("click", naechster);
  // der Leitsatz wechselt von selbst alle neun Sekunden, solange niemand im Feld ist; nicht bei «weniger Bewegung»
  if (!ruhig && el.dataset.takt !== "0") {
    let takt = setInterval(naechster, 9000);
    el.addEventListener("pointerenter", () => clearInterval(takt));
    el.addEventListener("pointerleave", () => { clearInterval(takt); takt = setInterval(naechster, 9000); });
    el.addEventListener("focusin", () => clearInterval(takt));
  }
  if (f) {
    let beruehrt = null;
    f.zellen.forEach((c) => {
      c.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") zeige(+c.dataset.n, { markieren: false }); });
      c.addEventListener("focus", () => zeige(+c.dataset.n, { markieren: false }));
      // auf dem Telefon: das erste Tippen zeigt den Satz, das zweite öffnet den Zettel
      c.addEventListener("click", (e) => {
        if (!matchMedia("(hover: none)").matches) return;
        const m = +c.dataset.n;
        if (beruehrt !== m) { e.preventDefault(); beruehrt = m; zeige(m); f.hervor(m); el.querySelector(".buehne-satz")?.scrollIntoView({ block: "nearest", behavior: ruhig ? "auto" : "smooth" }); }
      });
    });
  }
}

/* ---------- Teilen ---------- */
function teilen(knopf) {
  knopf.addEventListener("click", async () => {
    const url = knopf.dataset.url || location.href, title = knopf.dataset.titel || document.title, text = knopf.dataset.text || "";
    if (navigator.share) { try { await navigator.share({ title, text, url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(url); melde(t("Link kopiert", "Link copied", "链接已复制")); } catch { prompt(t("Link zum Teilen", "Link to share", "分享链接"), url); }
  });
}

/* ---------- Prüfraster: den Anwendungsprompt kopieren (20. Oktober 2026) ---------- */
for (const k of document.querySelectorAll(".prompt-kopieren")) k.addEventListener("click", async () => {
  const text = document.getElementById(k.dataset.ziel)?.textContent || "";
  try { await navigator.clipboard.writeText(text); melde(EN ? "Prompt copied – now paste it into an AI assistant" : "Prompt kopiert – jetzt in einen KI-Assistenten einfügen"); }
  catch { melde(EN ? "Copying not possible – «Read prompt» opens the text" : "Kopieren nicht möglich – «Prompt lesen» öffnet den Text"); }
});

/* ---------- Briefing auf den Angebotsseiten ---------- */
function briefing(form) {
  const out = form.querySelector("output"), mail = form.querySelector(".brief-mail"), kopieren = form.querySelector(".brief-kopieren");
  const angebot = form.dataset.angebot || "";
  function setzen() {
    const zeilen = [`${t("Angebot", "Service", "服务 / Service")}: ${angebot}`];
    for (const fs of form.querySelectorAll("fieldset")) {
      const frage = fs.querySelector("legend")?.textContent.trim(), wahl = fs.querySelector("input:checked");
      // auf Chinesisch steht die englische Fassung dahinter, damit die Mail auch ohne Chinesisch lesbar ist
      if (wahl) zeilen.push(`${frage} ${wahl.nextElementSibling.textContent.trim()}${ZH && wahl.dataset.en ? ` (${fs.querySelector("legend")?.dataset.en || ""} ${wahl.dataset.en})` : ""}.`);
    }
    const fertig = zeilen.length === 1 ? "" : zeilen.join("\n");
    out.textContent = fertig || form.dataset.leer || "Wähle oben, dann steht hier dein Briefing.";
    out.classList.toggle("leer", !fertig);
    const body = (fertig || `${t("Angebot", "Service", "服务 / Service")}: ${angebot}`) + t("\n\nDazu noch:\n", "\n\nAnd also:\n", "\n\n补充 / And also:\n");
    mail.href = `mailto:info@ornament.cloud?subject=${encodeURIComponent((form.dataset.anfrage || "Anfrage: ") + angebot)}&body=${encodeURIComponent(body)}`;
    return fertig;
  }
  form.addEventListener("change", setzen);
  kopieren?.addEventListener("click", async () => { const text = setzen(); if (!text) { melde(t("Erst wählen", "Choose first", "请先选择")); return; } try { await navigator.clipboard.writeText(text); melde(t("Briefing kopiert", "Briefing copied", "简报已复制")); } catch { prompt("Briefing", text); } });
  setzen();
}

/* ---------- Die Bühne: eine Web-Anwendung in der neuen Seite (/b/apps/<app>/oeffnen/) ---------- */
const rahmen = document.querySelector(".app-rahmen");
if (rahmen) {
  document.querySelector(".app-knoepfe .vollbild")?.addEventListener("click", () => { const q = rahmen.requestFullscreen?.(); if (q && q.catch) q.catch(() => {}); });
  const zurueck = document.querySelector(".app-knoepfe .zurueck");
  const esc = (e) => { if (e.key === "Escape" && zurueck) location.href = zurueck.href; };
  addEventListener("keydown", esc);
  rahmen.addEventListener("load", () => { try { rahmen.contentWindow.addEventListener("keydown", esc); } catch {} });   // auch wenn die App den Fokus hat (gleiche Herkunft)
  // Die Leiste trägt die Farben der App, nicht Flieder oder Nachtblau der Website (10. Dezember 2026, Christians Bildschirmfoto von ORMA: Flieder über
  // weisser App). Die Apps haben ihr eigenes Aussehen (schwarz, oder hell/dunkel nach dem Gerät); gelesen wird, was die App gerade zeigt.
  const farbe = (s) => { const m = s && s.match(/[\d.]+/g); return m && (m.length < 4 || +m[3] > 0) ? m.slice(0, 3).map(Number) : null; };
  const appFarben = () => {
    try {
      const d = rahmen.contentDocument; if (!d || !d.body || d.URL === "about:blank") return false;
      const w = rahmen.contentWindow, b = w.getComputedStyle(d.body), h = w.getComputedStyle(d.documentElement);
      const grund = farbe(b.backgroundColor) || farbe(h.backgroundColor) || [255, 255, 255];
      const schrift = farbe(b.color) || [0, 0, 0];
      const mische = (k) => `rgb(${grund.map((g, i) => Math.round(g + (schrift[i] - g) * k)).join(", ")})`;
      const dunkel = grund.reduce((a, g) => a + g, 0) < 384;
      const s = document.body.style;
      s.setProperty("--papier", `rgb(${grund.join(", ")})`); s.setProperty("--tinte", `rgb(${schrift.join(", ")})`);
      s.setProperty("--linie", mische(0.18)); s.setProperty("--flaeche", mische(0.08)); s.setProperty("--grau", mische(0.6));
      s.setProperty("--faden", dunkel ? "#8fb0ff" : "#1d3fd6");
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", `rgb(${grund.join(", ")})`);
      w.matchMedia?.("(prefers-color-scheme: dark)").addEventListener?.("change", () => setTimeout(appFarben, 50), { once: true });
      return true;
    } catch { return false; }   // fremde Herkunft: die Leiste bleibt in den Farben der Website
  };
  let versuche = 0;
  const warten = setInterval(() => { if ((rahmen.contentDocument?.readyState !== "loading" && appFarben()) || ++versuche > 100) clearInterval(warten); }, 50);
  rahmen.addEventListener("load", () => setTimeout(appFarben, 50));   // nach dem Laden noch einmal: manche Apps setzen ihre Farben erst mit dem Skript
}

/* ---------- Die Titel der Apps: Buchstaben aus «ornament» (20. Oktober 2026, Wunsch: «bei diesen Titeln … sollen sich diese Wörter bzw. Buchstaben
   bilden, transformieren») – das Wort «ornament» steht da, die Buchstaben, die der Name braucht, bleiben und rücken an ihren Platz, die anderen
   verblassen, neue kommen dazu (ORNA aus o-r-n-a, ORMA aus o-r-m-a, PHORMA mit PH davor, OMNA COLOR aus o-m-n-a). Einmal beim Laden, nie bei «weniger Bewegung». */
const titelEl = document.querySelector(".stueck-kopf .titel[data-wort]");
if (titelEl && !ruhig) (async () => {
  const QUELLE = "ornament", wort = titelEl.dataset.wort;
  if (!/OR[NM]A|OMNA/i.test(wort)) return;   // nur die Namen, die mit «ornament» spielen (ORNA, ORMA, PHORMA, OMNA COLOR, später INPHORMA, PERPHORMA …)
  const text = [...titelEl.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()); if (!text) return;
  try { await document.fonts.ready; } catch {}
  const frei = QUELLE.split("").map((z, i) => ({ z, i, frei: true }));
  const ziel = wort.split("").map((z) => { const q = z === " " ? null : frei.find((f) => f.frei && f.z === z.toLowerCase()); if (q) q.frei = false; return { z, von: q ? q.i : -1 }; });
  if (!ziel.some((t) => t.von >= 0)) return;   // nichts aus «ornament»: der Titel bleibt, wie er ist (The Fictory)
  const span = (z, cls) => { const e = document.createElement("span"); e.className = "buchstabe " + cls; e.textContent = z === " " ? "\u00a0" : z; return e; };
  // 1. «ornament» steht da
  const quelle = QUELLE.split("").map((z, i) => span(z, ziel.some((t) => t.von === i) ? "bleibt" : "geht"));
  const halter = document.createElement("span"); halter.className = "wort"; halter.append(...quelle); text.replaceWith(halter);
  await new Promise((r) => setTimeout(r, 900));
  const lagen = quelle.map((e) => e.getBoundingClientRect());
  // 2. das Zielwort, die bleibenden Buchstaben kommen von ihrem alten Platz
  const neu = ziel.map((t) => span(t.z, t.von >= 0 ? "bleibt" : "kommt"));
  halter.replaceChildren(...neu);
  neu.forEach((e, k) => { const t = ziel[k]; if (t.von >= 0) { const a = lagen[t.von], b = e.getBoundingClientRect(); e.style.transform = `translate(${a.left - b.left}px, ${a.top - b.top}px)`; } });
  void halter.offsetWidth;
  halter.classList.add("bewegt");
  neu.forEach((e) => { e.style.transform = ""; });
  setTimeout(() => { halter.replaceWith(document.createTextNode(wort)); }, 1400);
})();

/* ---------- Signet: der Punkt läuft die Schlaufe entlang ---------- */
if (!ruhig) document.querySelectorAll(".signet animateMotion").forEach((a) => { try { a.beginElement(); } catch {} });


/* ---------- Start ---------- */
const start = document.querySelector(".buehne");
if (start) buehne(start); else document.querySelectorAll(".feld-rahmen").forEach(feld);
document.querySelectorAll(".teilen-knopf").forEach(teilen);
document.querySelectorAll("form.brief").forEach(briefing);

/* ---------- «Beta» in der Hauptnavigation: schliesst bei einem Klick daneben und mit Escape (28. Oktober 2026) ---------- */
// am Telefon öffnet die Beta-Liste zur freien Bildschirmhälfte hin (b.css .nach-rechts)
for (const d of document.querySelectorAll("details.beta")) d.addEventListener("toggle", () => { if (!d.open) return; const r = d.getBoundingClientRect(); d.classList.toggle("nach-rechts", r.left + r.width / 2 < innerWidth / 2); });
document.addEventListener("click", (e) => { for (const d of document.querySelectorAll("details.beta[open]")) if (!d.contains(e.target)) d.open = false; });
document.addEventListener("keydown", (e) => { if (e.key !== "Escape") return; const d = document.querySelector("details.beta[open]"); if (d) { d.open = false; d.querySelector("summary").focus(); } });

/* ---------- Bildansicht: ein Foto gross auf derselben Seite (13. November 2026, Christian: «geht jedesmal eine eigene seite auf, das ist unelegant») ---------- */
{
  let ansicht, bild, reihe = [], stelle = 0;
  const zeige = (i) => { stelle = (i + reihe.length) % reihe.length; const a = reihe[stelle]; bild.src = a.href; bild.alt = a.querySelector("img")?.alt || ""; ansicht.classList.toggle("einzeln", reihe.length < 2); };
  function baue() {
    ansicht = document.createElement("dialog"); ansicht.className = "bildansicht";
    ansicht.innerHTML = `<button type="button" class="zu" aria-label="${t("Schliessen", "Close", "关闭")}">×</button><button type="button" class="vor" data-s="-1" aria-label="${t("Vorheriges Bild", "Previous image", "上一张")}">‹</button><img alt=""><button type="button" class="vor" data-s="1" aria-label="${t("Nächstes Bild", "Next image", "下一张")}">›</button>`;
    bild = ansicht.querySelector("img");
    ansicht.addEventListener("click", (e) => { const s = e.target.closest("[data-s]"); if (s) zeige(stelle + +s.dataset.s); else ansicht.close(); });
    ansicht.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") zeige(stelle - 1); if (e.key === "ArrowRight") zeige(stelle + 1); });
    let x0 = null;
    ansicht.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    ansicht.addEventListener("touchend", (e) => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 50) { zeige(stelle + (d < 0 ? 1 : -1)); e.preventDefault(); } });
    ansicht.addEventListener("close", () => { bild.removeAttribute("src"); });
    document.body.append(ansicht);
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.(".fotos figure.foto > a");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || typeof HTMLDialogElement === "undefined") return;
    e.preventDefault();
    if (!ansicht) baue();
    reihe = [...a.closest(".fotos").querySelectorAll("figure.foto > a")];
    zeige(reihe.indexOf(a)); ansicht.showModal();
  });
}
