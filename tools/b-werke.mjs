// Werke zum Kaufen im Neubau (2. Dezember 2026, Christian: «einige kunstwerke … zum verkauf anbieten auf einer speziellen sektion der website …
// eine professionelle präsentation für die bestellung inklusive zertifikat»; Vorschlag «Werke verkaufen auf ornament.cloud», Entscheid: zuerst
// Anfrage mit Reservation, Bezahlen mit Stripe später).
//
// Aus src/art/werke.json entstehen je Werk und Sprache:
//   /werke/<slug>/                Werkseite: Bilder, Angaben, Preis, Status, Im Raum (in echter Grösse), Anfrage mit Reservation, Gut zu wissen
//   /werke/echtheit/<nummer>/     Eintrag im Echtheitsregister (noindex), dahin führt der QR-Code auf Zertifikat und Etikett
// Die Anfrage geht an b/werke/anfrage.php (Mail an Christian, Reservation 48 h). Das Zertifikat als PDF: node tools/werke-zertifikat.mjs <slug> [exemplar].
// Muster ("muster": true) kommen nie in den Neubau, ausser für eine Vorschau mit WERKE_MUSTER=1 (dann noindex und mit Hinweis) – so nie committen.
import { readFileSync, existsSync } from "node:fs";

const ROOT = new URL("../", import.meta.url);
export const MUSTER_VORSCHAU = process.env.WERKE_MUSTER === "1";

/** Breite und Höhe eines WebP-Bildes aus dem Kopf der Datei (VP8, VP8L, VP8X) */
export function webpMass(pfad) {
  const b = readFileSync(new URL(pfad, ROOT));
  const art = b.toString("ascii", 12, 16);
  if (art === "VP8X") return { b: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (art === "VP8L") { const n = b.readUInt32LE(21); return { b: 1 + (n & 0x3fff), h: 1 + ((n >> 14) & 0x3fff) }; }
  if (art === "VP8 ") return { b: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  throw new Error(`${pfad}: kein WebP`);
}

/** Die Werke, die der Neubau zeigt: echte Werke, mit WERKE_MUSTER=1 auch Muster */
export function verkaufsWerke(daten) {
  return daten.werke.filter((w) => (!w.muster || MUSTER_VORSCHAU) && w.status !== "entwurf").map((w) => ({ ...w, nummer: w.inventar || w.slug }));
}

/** Ein Werk in der Sprache: englische Felder aus w.en überschreiben die deutschen */
export const inSprache = (w, sprache) => (sprache === "en" && w.en ? { ...w, ...w.en, masse: w.masse } : w);

export const bildPfad = (w, i, breite) => `art/bilder/${w.slug}-${i + 1}-${breite}.webp`;
export const echtheitPfad = (w) => `werke/echtheit/${w.nummer.toLowerCase()}/`;

/** Status für Anzeige und schema.org */
export function zustand(w) {
  if (w.status === "verkauft" || (w.auflage && w.auflage.verfuegbar === 0)) return { s: "verkauft", schema: "https://schema.org/SoldOut" };
  if (w.status === "reserviert") return { s: "reserviert", schema: "https://schema.org/LimitedAvailability" };
  return { s: "verfuegbar", schema: w.auflage ? "https://schema.org/LimitedAvailability" : "https://schema.org/InStock" };
}

const runde5 = (x) => Math.round(x / 5) * 5;

export function baueWerke(ctx) {
  const { T, B, sprache, esc, attr, veroeffentliche, BASIS, SEITE, daten } = ctx;
  const W = T.werk, werke = verkaufsWerke(daten), kurse = daten.kurse;
  const artName = (w) => (w.art === "original" ? W.original : W.print);

  const preisBlock = (w) => {
    if (!w.preis) return `<p class="werk-preis">${esc(W.aufAnfrage)}</p>`;
    const ca = kurse ? `<span class="werk-ca">${esc(W.ca(runde5(w.preis * kurse.EUR), runde5(w.preis * kurse.USD)))}</span>` : "";
    return `<p class="werk-preis">${esc(W.preis(w.preis))}${ca}</p>`;
  };
  const statusZeile = (w) => {
    const z = zustand(w);
    const noch = w.auflage && z.s !== "verkauft" ? `<span class="werk-noch">· ${esc(W.noch(w.auflage.verfuegbar, w.auflage.gesamt))}</span>` : "";
    return `<p class="werk-status" data-status="${z.s}"><span class="punkt" aria-hidden="true"></span><span class="werk-status-text">${esc(W[z.s])}</span>${noch}</p>`;
  };
  const angaben = (w) => {
    const z = [];
    if (w.jahr) z.push([W.jahr, w.jahr]);
    z.push([W.technik, w.technik]);
    z.push([W.masse, W.masseText(w.masse) + (W.zoll ? ` (${W.zoll(w.masse)})` : "")]);
    if (w.art === "original" || w.rahmen) z.push([W.rahmen, w.rahmen || W.ohneRahmen]);
    if (w.signatur) z.push([W.signatur, w.signatur]);
    if (w.auflage) z.push([W.auflage, W.exemplare(w.auflage.gesamt)]);
    for (const [k, v] of w.details || []) if (!["Signatur", "Zertifikat", "Signature", "Certificate"].includes(k)) z.push([k, v]);
    z.push([W.nummer, w.nummer]);
    return `<dl class="werk-daten">${z.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
  };

  // Im Raum: Wand 400 × 250 cm, Sofa 200 cm (Sitz 45, Lehne 85), Person 175 cm; das Werk mittig über dem Sofa,
  // die Mitte auf 150 cm, aber mindestens 20 cm über der Lehne; Masseinheit des Bildes = Zentimeter
  const imRaum = (w) => {
    const wb = 400, wh = 250, bw = w.masse.b, bh = w.masse.h;
    const unten = Math.max(105, 150 - bh / 2), x = 170 - bw / 2, y = wh - unten - bh;
    const boden = wh, sofa = { x: 70, b: 200 };
    return `<figure class="werk-raum">
  <svg viewBox="0 0 ${wb} ${wh + 14}" role="img" aria-label="${attr(W.raumText)}">
    <line class="linie" x1="0" y1="${boden}" x2="${wb}" y2="${boden}"/>
    <image href="/${bildPfad(w, 0, 800)}" x="${x}" y="${y}" width="${bw}" height="${bh}" preserveAspectRatio="none"/>
    <rect class="kante" x="${x}" y="${y}" width="${bw}" height="${bh}"/>
    <path class="linie" d="M${sofa.x} ${boden - 8}V${boden - 45}H${sofa.x + sofa.b}V${boden - 8} M${sofa.x + 6} ${boden - 45}V${boden - 85}Q${sofa.x + 6} ${boden - 90} ${sofa.x + 12} ${boden - 90}H${sofa.x + sofa.b - 12}Q${sofa.x + sofa.b - 6} ${boden - 90} ${sofa.x + sofa.b - 6} ${boden - 85}V${boden - 45} M${sofa.x + 8} ${boden - 8}V${boden} M${sofa.x + sofa.b - 8} ${boden - 8}V${boden}"/>
    <g class="linie" transform="translate(330 ${boden - 175})"><circle cx="0" cy="11" r="10"/><path d="M-15 28Q0 22 15 28L19 95M-15 28L-19 95M-11 88L-9 175M11 88L9 175M-11 88H11"/></g>
    <text x="${sofa.x + sofa.b / 2}" y="${boden + 11}" text-anchor="middle">${esc(W.sofa)}</text>
    <text x="330" y="${boden + 11}" text-anchor="middle">${esc(W.person)}</text>
  </svg>
  <figcaption>${esc(W.raumText)}</figcaption>
</figure>`;
  };

  const mailtoAnfrage = (w) => `mailto:${SEITE.person.mail}?subject=${encodeURIComponent(`${W.anfrageTitel}: ${w.titel} (${w.nummer})`)}&body=${encodeURIComponent(W.nachrichtVor(w.titel))}`;

  for (const roh of werke) {
    const w = inSprache(roh, sprache), z = zustand(w), pfad = `werke/${w.slug}/`;
    const bilder = (w.bilder || []).map((b, i) => ({ ...b, klein: bildPfad(w, i, 800), gross: bildPfad(w, i, 1600) })).filter((b) => existsSync(new URL(b.klein, ROOT)));
    const mass = bilder.length ? webpMass(bilder[0].klein) : { b: 800, h: 800 };
    const titel = `${w.titel} – ${artName(w)}, Christian Strickler`;
    const ld = {
      "@context": "https://schema.org", "@type": "VisualArtwork", name: w.titel, url: `${BASIS}${B}${pfad}`,
      creator: { "@type": "Person", name: SEITE.person.name, url: `${BASIS}${B}ueber/` },
      artform: w.art === "original" ? (sprache === "en" ? "Painting" : "Malerei") : (sprache === "en" ? "Print" : "Druck"), artMedium: w.technik,
      width: { "@type": "Distance", name: `${w.masse.b} cm` }, height: { "@type": "Distance", name: `${w.masse.h} cm` },
      ...(w.masse.t ? { depth: { "@type": "Distance", name: `${w.masse.t} cm` } } : {}),
      ...(w.jahr ? { dateCreated: String(w.jahr) } : {}), ...(w.auflage ? { artEdition: w.auflage.gesamt } : {}),
      identifier: w.nummer, image: bilder.map((b) => `${BASIS}/${b.gross}`),
      ...(w.preis ? { offers: { "@type": "Offer", price: w.preis, priceCurrency: "CHF", availability: z.schema, url: `${BASIS}${B}${pfad}`, seller: { "@type": "Person", name: SEITE.person.name }, shippingDetails: { "@type": "OfferShippingDetails", shippingOrigin: { "@type": "DefinedRegion", addressCountry: "CH" } } } } : {}),
    };
    const galerie = bilder.length ? `<div class="werk-bilder" data-werk-galerie>
      <a class="werk-haupt" href="/${attr(bilder[0].gross)}" target="_blank" rel="noopener" title="${attr(W.gross)}"><img src="/${attr(bilder[0].klein)}" srcset="/${attr(bilder[0].klein)} ${mass.b}w, /${attr(bilder[0].gross)} ${mass.b * 2}w" sizes="(min-width: 901px) 56vw, 100vw" alt="${attr(bilder[0].alt)}" width="${mass.b}" height="${mass.h}" fetchpriority="high"></a>
      ${bilder.length > 1 ? `<div class="werk-daumen">${bilder.map((b, i) => `<button type="button" data-klein="/${attr(b.klein)}" data-gross="/${attr(b.gross)}" data-alt="${attr(b.alt)}" aria-label="${attr(W.zeigeBild(i + 1))}"${i === 0 ? ' aria-current="true"' : ""}><img src="/${attr(b.klein)}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}
    </div>` : "";
    const kaufbar = z.s !== "verkauft";
    const body = `
<section class="werk-seite"><div class="spalte">
  ${w.muster ? `<p class="werk-muster">${esc(W.muster)}</p>` : ""}
  <p class="werk-pfad"><a href="${B}werke/">${esc(W.werke)}</a> · ${esc(artName(w))}</p>
  <div class="werk-raster">
    ${galerie}
    <div class="werk-angaben">
      <h1 class="werk-titel">${esc(w.titel)}<small>${esc(W.von)}${w.jahr ? `, ${w.jahr}` : ""}</small></h1>
      ${preisBlock(w)}
      ${statusZeile(w)}
      ${kaufbar ? `<p class="knopfreihe"><a class="knopf voll" href="#anfrage">${esc(W.reservieren)}</a></p>` : ""}
      <p class="klein">${esc(W.kurzVersand)}</p>
      ${angaben(w)}
      ${w.text ? `<p class="werk-text">${esc(w.text)}</p>` : ""}
    </div>
  </div>
</div></section>
<section class="abschnitt" aria-labelledby="raum-titel"><div class="spalte">
  <div class="abschnitt-kopf"><h2 id="raum-titel">${esc(W.raum)}</h2></div>
  ${imRaum(w)}
</div></section>
${kaufbar ? `<section class="abschnitt" id="anfrage" aria-labelledby="anfrage-titel"><div class="spalte">
  <div class="abschnitt-kopf"><h2 id="anfrage-titel">${esc(W.anfrageTitel)}</h2><p>${esc(W.anfrageText)}</p></div>
  <form class="werk-anfrage" data-werk="${attr(w.slug)}" data-nummer="${attr(w.nummer)}" data-titel="${attr(w.titel)}" data-sprache="${sprache}" data-mailto="${attr(mailtoAnfrage(w))}" action="${attr(mailtoAnfrage(w))}" method="post">
    <p class="werk-hinweis" data-reserviert-hinweis hidden>${esc(W.schonReserviert)}</p>
    <label>${esc(W.name)}<input name="name" autocomplete="name" required maxlength="120"></label>
    <label>${esc(W.mail)}<input name="mail" type="email" autocomplete="email" required maxlength="200"></label>
    <label>${esc(W.land)}<input name="land" autocomplete="country-name" required maxlength="80"></label>
    <label>${esc(W.nachricht)}<textarea name="nachricht" rows="4" maxlength="3000">${esc(W.nachrichtVor(w.titel))}</textarea></label>
    <label class="werk-wahl"><input type="checkbox" name="reservieren" value="1"> <span>${esc(W.reservierenFeld)}<small>${esc(W.reservierenHilfe)}</small></span></label>
    <label class="werk-honig" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
    <p class="knopfreihe"><button class="knopf voll" type="submit">${esc(W.senden)}</button></p>
    <p class="klein">${esc(W.datenschutz)}</p>
    <p class="werk-antwort" role="status" aria-live="polite"></p>
  </form>
</div></section>` : ""}
<section class="abschnitt" aria-labelledby="fragen-titel"><div class="spalte">
  <div class="abschnitt-kopf"><h2 id="fragen-titel">${esc(W.fragen)}</h2></div>
  <div class="werk-fragen">
    <details><summary>${esc(W.versandFrage)}</summary><p>${esc(W.versandText)}</p></details>
    <details><summary>${esc(W.zollFrage)}</summary><p>${esc(W.zollText)}</p></details>
    <details><summary>${esc(W.bezahlenFrage)}</summary><p>${esc(W.bezahlenText)}</p></details>
    <details><summary>${esc(W.rueckgabeFrage)}</summary><p>${esc(W.rueckgabeText)}</p></details>
    <details><summary>${esc(W.zertifikatFrage)}</summary><p>${esc(W.zertifikatText(w.nummer))} <a href="${B}${echtheitPfad(w)}">${esc(W.register)}</a></p></details>
  </div>
  <p class="knopfreihe"><a class="knopf still" href="${B}werke/">${esc(W.zurueck)}</a></p>
</div></section>`;
    veroeffentliche({ pfad, aktiv: "werke/", titel, beschreibung: W.beschreibung(w, artName(w)), body, noindex: !!w.muster, jsonld: [ld], typ: "product",
      bild: bilder.length ? `${BASIS}/${bilder[0].gross}` : undefined, bildAlt: bilder[0]?.alt, module: ["werk.js"] });

    // Echtheitsregister
    const eBody = `
<section class="werk-seite werk-echt"><div class="spalte">
  ${w.muster ? `<p class="werk-muster">${esc(W.muster)}</p>` : ""}
  <p class="werk-pfad">${esc(W.echtTitel)}</p>
  <div class="werk-raster">
    ${bilder.length ? `<div class="werk-bilder"><img src="/${attr(bilder[0].klein)}" alt="${attr(bilder[0].alt)}" width="${mass.b}" height="${mass.h}"></div>` : ""}
    <div class="werk-angaben">
      <p class="werk-nummer">${esc(w.nummer)}</p>
      <h1 class="werk-titel">${esc(w.titel)}<small>${esc(W.von)}${w.jahr ? `, ${w.jahr}` : ""}</small></h1>
      <p class="werk-bestaetigt">${esc(W.echtBestaetigt)}</p>
      ${angaben(w)}
      <p class="knopfreihe"><a class="knopf still" href="${B}${pfad}">${esc(W.zumWerk)}</a></p>
      <p class="klein">${esc(W.echtFrage)}<a href="mailto:${SEITE.person.mail}?subject=${encodeURIComponent(`${W.echtTitel}: ${w.nummer}`)}">${SEITE.person.mail}</a></p>
    </div>
  </div>
</div></section>`;
    veroeffentliche({ pfad: echtheitPfad(w), aktiv: "werke/", titel: `${w.nummer} · ${w.titel} – ${W.echtTitel}`, beschreibung: W.echtBestaetigt, body: eBody, noindex: true,
      bild: bilder.length ? `${BASIS}/${bilder[0].gross}` : undefined });
  }

  /** Kacheln für die Übersicht «Werke» */
  return {
    werke,
    kacheln: () => werke.map((roh) => {
      const w = inSprache(roh, sprache), z = zustand(w), b = existsSync(new URL(bildPfad(w, 0, 800), ROOT)) ? webpMass(bildPfad(w, 0, 800)) : { b: 800, h: 800 };
      return `<article class="werk werk-kachel" id="${attr(w.slug)}"><a href="${B}werke/${w.slug}/"><span class="bild"><img src="/${bildPfad(w, 0, 800)}" alt="${attr(w.bilder?.[0]?.alt || w.titel)}" loading="lazy" width="${b.b}" height="${b.h}"></span></a><h3><a href="${B}werke/${w.slug}/">${esc(w.titel)}</a></h3><p class="klein">${esc(artName(w))}${w.jahr ? `, ${w.jahr}` : ""} · ${esc(W.masseText(w.masse))}</p><p class="preis">${w.preis ? esc(W.preis(w.preis)) : esc(W.aufAnfrage)}${z.s !== "verfuegbar" ? ` <span class="werk-marke" data-status="${z.s}">${esc(W[z.s])}</span>` : ""}</p></article>`;
    }).join(""),
  };
}

/* ---------- Erfassen (2. Schritt, 6. Dezember 2026, Christian: «bauen») ----------
   /werke/erfassen/ (noindex, nicht verlinkt, nur deutsch): Werke am Handy anlegen und ändern. Fotos aufnehmen oder wählen, im Browser
   gerade ziehen (vier Ecken), verkleinern und als WebP schreiben; Angaben eintragen; Speichern ist ein Commit auf main über die Git-API
   (derselbe Schlüssel wie in der Redaktion, social-media/js/redaktion/). Der Workflow «Neubau nach neuem Zettel» baut danach die Seiten.
   Status «entwurf» bleibt unsichtbar. Das Zertifikat druckt der Browser (A5, mit QR-Code aus b/qr.mjs). Verhalten: src/b/erfassen.js. */
export const TECHNIKEN = ["Acryl auf Leinwand", "Öl auf Leinwand", "Mischtechnik auf Leinwand", "Acryl auf Papier", "Mischtechnik auf Papier", "Tusche auf Papier", "Giclée auf Hahnemühle Photo Rag 308 g", "Siebdruck auf Papier"];

export function baueErfassen({ esc, veroeffentliche }) {
  const feld = (name, text, extra = "", hilfe = "") => `<label class="ef-feld">${esc(text)}<input name="${name}"${extra}>${hilfe ? `<small>${esc(hilfe)}</small>` : ""}</label>`;
  const body = `
<section class="werk-seite erfassen"><div class="spalte">
  <h1 class="werk-titel">Werke erfassen<small>Fotos, Angaben, Preis. Gespeichert wird direkt auf ornament.cloud.</small></h1>
  <noscript><p class="werk-muster">Diese Seite braucht JavaScript.</p></noscript>

  <form class="ef-zugang" data-zugang hidden>
    <p>Einmal den GitHub-Schlüssel eintragen, derselbe wie in der Redaktion. Er bleibt nur in diesem Browser.</p>
    ${feld("schluessel", "GitHub-Schlüssel", ' type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…" required')}
    <label class="werk-wahl"><input type="checkbox" name="merken" checked> <span>Auf diesem Gerät merken</span></label>
    <p class="knopfreihe"><button class="knopf voll" type="submit">Verbinden</button></p>
  </form>

  <div class="ef-liste-teil" data-liste hidden>
    <p class="knopfreihe"><button class="knopf voll" type="button" data-neu>Neues Werk erfassen</button><button class="knopf still" type="button" data-abmelden>Schlüssel vergessen</button></p>
    <ul class="ef-liste" data-werke></ul>
  </div>

  <form class="ef-formular" data-formular hidden novalidate>
    <h2 class="ef-kopf" data-formular-titel>Neues Werk</h2>

    <fieldset class="ef-gruppe"><legend>Fotos</legend>
      <p class="klein">Zuerst die Ansicht von vorn, danach Details, Kante, Rückseite oder das Werk an der Wand. «Gerade ziehen» setzt die vier Ecken des Werks; das Bild wird dann rechtwinklig und im Seitenverhältnis der Masse.</p>
      <div class="ef-fotos" data-fotos></div>
      <p class="knopfreihe"><label class="knopf"><input type="file" accept="image/*" capture="environment" data-kamera hidden>Foto aufnehmen</label><label class="knopf still"><input type="file" accept="image/*" multiple data-galerie hidden>Aus der Galerie</label></p>
    </fieldset>

    <fieldset class="ef-gruppe"><legend>Werk</legend>
      <div class="chips ef-chips"><label><input type="radio" name="art" value="original" checked><span class="chip">Original</span></label><label><input type="radio" name="art" value="print"><span class="chip">Print</span></label></div>
      ${feld("titel", "Titel", ' required maxlength="120"')}
      ${feld("jahr", "Jahr", ' inputmode="numeric" pattern="[0-9]{4}" maxlength="4"')}
      ${feld("technik", "Technik und Träger", ' list="ef-techniken" required maxlength="140"')}
      <datalist id="ef-techniken">${TECHNIKEN.map((t) => `<option value="${esc(t)}">`).join("")}</datalist>
      <div class="ef-drei">${feld("h", "Höhe cm", ' inputmode="decimal" required')}${feld("b", "Breite cm", ' inputmode="decimal" required')}${feld("t", "Tiefe cm", ' inputmode="decimal"')}</div>
      <label class="ef-feld">Rahmen<select name="rahmenArt"><option value="">ohne Rahmen</option><option value="Schattenfugenrahmen">Schattenfugenrahmen</option><option value="Bilderrahmen">Bilderrahmen</option></select></label>
      <div data-nur-rahmen hidden>${feld("rahmenText", "Rahmen: Material und Aussenmass", ' maxlength="120" placeholder="Eiche, 84 × 64 × 4 cm"')}</div>
      ${feld("signatur", "Signatur", ' maxlength="120" placeholder="Vorderseite unten rechts, Rückseite datiert"')}
      <div class="ef-zwei" data-nur-print hidden>${feld("auflageGesamt", "Auflage", ' inputmode="numeric"')}${feld("auflageVerfuegbar", "davon noch zu haben", ' inputmode="numeric"')}</div>
      <label class="ef-feld">Text (freiwillig, ein bis drei Sätze)<textarea name="text" rows="3" maxlength="600"></textarea></label>
    </fieldset>

    <fieldset class="ef-gruppe"><legend>Verkauf</legend>
      ${feld("preis", "Preis in CHF", ' inputmode="numeric"', "Leer lassen für «Preis auf Anfrage».")}
      ${feld("gewicht", "Gewicht kg, ungefähr", ' inputmode="decimal"', "Nur für den Versand, erscheint nicht auf der Seite.")}
      <label class="ef-feld">Status<select name="status"><option value="entwurf">Entwurf (nicht sichtbar)</option><option value="verfuegbar">Verfügbar</option><option value="reserviert">Reserviert</option><option value="verkauft">Verkauft</option></select></label>
      <p class="klein" data-nummer></p>
    </fieldset>

    <details class="ef-gruppe ef-englisch"><summary>Englisch</summary>
      <p class="klein">Vorgeschlagen aus dem Deutschen, bitte prüfen. Leer bleibt auf der englischen Seite der deutsche Text.</p>
      ${feld("en_technik", "Medium")}
      ${feld("en_rahmen", "Frame")}
      ${feld("en_signatur", "Signature")}
      <label class="ef-feld">Text<textarea name="en_text" rows="3" maxlength="600"></textarea></label>
    </details>

    <div class="ef-vorschau" data-vorschau aria-live="polite"></div>

    <p class="werk-antwort" data-meldung role="status" aria-live="polite"></p>
    <p class="knopfreihe ef-knoepfe"><button class="knopf voll" type="submit" data-speichern>Speichern</button><button class="knopf still" type="button" data-zurueck>Zurück zur Liste</button></p>
    <div class="ef-gruppe" data-druck-teil hidden>
      <p class="klein">Zertifikat A5 und Etikett drucken oder als PDF sichern. Unterschreiben von Hand.</p>
      <p class="knopfreihe"><label class="ef-feld ef-exemplar" data-nur-print hidden>Exemplar<input name="exemplar" inputmode="numeric" value="1"></label><button class="knopf" type="button" data-zertifikat>Zertifikat drucken</button></p>
    </div>
  </form>

  <div class="ef-ecken" data-ecken hidden role="dialog" aria-label="Ecken setzen">
    <p>Ziehe die vier Punkte auf die Ecken des Werks.</p>
    <div class="ef-ecken-flaeche" data-ecken-flaeche><canvas></canvas><svg aria-hidden="true"><polygon></polygon></svg></div>
    <p class="knopfreihe"><button class="knopf voll" type="button" data-ecken-ok>Übernehmen</button><button class="knopf still" type="button" data-ecken-weg>Ohne Ecken</button><button class="knopf still" type="button" data-ecken-ab>Abbrechen</button></p>
  </div>
</div></section>`;
  veroeffentliche({ pfad: "werke/erfassen/", aktiv: "werke/", titel: "Werke erfassen", beschreibung: "Werke von Christian Strickler erfassen.", body, noindex: true, nurDe: true, zaehlen: false, module: ["erfassen.js"] });
}
