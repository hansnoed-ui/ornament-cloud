/* Suche über die 365 und die weiteren Übungen.
   Wörter zählen am Wortanfang, im Inneren eines längeren Wortes nur ab fünf Buchstaben und nur für zusammengesetzte Wörter.
   Rangfolge: Titel, Kurztext, Material, Rahmen (Alter, Ort, Sinn, Thema), Bücher und Kunst. Verwandte Wörter zählen weniger. */
const Suche = (() => {
  const glatt = t => " " + t.toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim() + " ";
  const FUELL = new Set("aber alle als am an auch auf aus bei beim da das dem den der des die dich dir du ein eine einem einen einer eines er es etwas fuer fur gibt haben hat ich im in ins ist kann man mein meine meinem meinen mich mir mit nach nicht oder sein seine sich sie sind so suche ubung ubungen uebung uebungen um und vom von vor was wenn wie will wir wo zu zum zur zwischen moglichkeit idee ideen aufgabe".split(" "));
  // Zusammengehörige Wörter, jeweils als Wortanfang
  const VERWANDT = [
    "wut wutend zorn arger argerlich aggress", "angst furcht angstlich panik bang", "trauer traurig weinen tranen kummer", "tod sterben abschied verlust trauer verstorben", "einsam allein alleinsein einsamkeit",
    "freude frohlich gluck glucklich lachen heiter", "scham schamen peinlich", "schuld gewissen", "ruhe ruhig entspannung entspannen beruhigen stille", "mude erschopft erschopfung mudigkeit kraftlos", "stress anspannung uberforder hektik druck",
    "schlaf schlafen einschlafen nacht bett", "traum traume alptraum albtraum", "ton lehm knete kneten modellier plastilin", "klang musik gerausch horen klingen", "singen stimme lied summen gesang", "geruch duft riechen",
    "beruhren tasten haptisch fuhlen", "korper leib", "atem atmen atmung", "tanz tanzen bewegung bewegen", "gehen spazieren spaziergang laufen", "draussen natur wald garten", "baby saugling kleinkind", "kind kinder madchen junge", "jugendlich teenager puberta", "alt alter senior betagt hochbetagt", "demenz vergess gedachtnis",
    "erinnerung erinnern andenken", "familie eltern mutter vater geschwister", "paar partner zuzweit", "gruppe team gemeinsam zusammen", "streit konflikt", "grenze grenzen rand abstand", "haus wohnen zuhause wohnung zimmer", "foto fotografie kamera bild", "handy smartphone telefon bildschirm", "computer digital ki", "kleben collage ausschneiden schnipsel", "nahen sticken faden garn stoff textil", "weben gewebe flechten", "falten papierfalten origami", "drucken stempel druck", "farbe malen pinsel", "zeichnen stift kritzeln strich linie", "muster ornament verzieren schmuck schmucken", "wiederholen wiederholung rhythmus", "symbol zeichen bedeutung", "maske gesicht", "puppe figur marionette", "schreiben brief text gedicht", "geschichte erzahlen marchen", "essen kochen kuche brot", "wasser fluss meer regen", "feuer kerze licht", "schatten licht taschenlampe", "sand kies", "holz ast rinde", "stein kiesel", "blockade blockiert klemmt festgefahren stocken", "schmerz weh", "trauma traumatisch", "langeweile langweilig", "spiel spielen", "mut mutig trauen", "vertrauen halt sicherheit sicher"
  ].map(z => z.split(" "));
  const stamm = v => { if (v.length < 5) return v; const s = v.replace(/(ungen|innen|ern|en|er|es|em|e|n|s)$/, ""); return s.length >= 4 ? s : v; };

  // Eingabe lesen: «ganze Wendung», ohne X, höchstens n Minuten, übrige Wörter
  let zerlegtFuer = null, zerlegt = null;
  function lies(q) {
    if (q === zerlegtFuer) return zerlegt;
    const o = { wendung: [], ohne: [], wort: [], min: 0, nr: 0 };
    let r = q.replace(/["„“”«»]([^"„“”«»]+)["„“”«»]/g, (_, w) => { o.wendung.push(glatt(w).trim()); return " "; });
    const nr = r.trim().match(/^(?:nr\.?\s*)?(\d{1,4})$/i); if (nr) { o.nr = +nr[1]; r = ""; }
    r = glatt(r).replace(/ (?:bis |hochstens |maximal )?(\d{1,3}) ?min(?:uten?)? /, (_, m) => { o.min = +m; return " "; });
    r = r.replace(/ ohne ([a-z]{3,})(?= )/g, (_, w) => { o.ohne.push(w); return " "; });
    const alle = r.trim().split(" ").filter(Boolean), ohneFuell = alle.filter(v => !FUELL.has(v));
    // Kennungen wie BU-7423 bleiben beisammen
    const kenn = r.match(/ (bu|kw|ps|kst|skm|oc)((?: [a-z]{1,3})? [a-z]?\d+) /); if (kenn) { o.kennung = (kenn[1] + kenn[2]).trim(); o.wort = []; }
    else o.wort = [...new Set(ohneFuell.length || o.min || o.ohne.length || o.wendung.length || o.nr ? ohneFuell : alle)];
    zerlegtFuer = q; return zerlegt = o;
  }

  const FELDER = [["t", 100], ["b", 30], ["m", 26], ["g", 14], ["s", 6]];
  // Wert eines Wortes in einem Feld: ganzes Wort, Wortanfang, Inneres
  const imFeld = (feld, v, innen) => feld.includes(" " + v + " ") ? 1 : feld.includes(" " + v) && (v !== "einsam" || / einsam(?!m)/.test(feld)) ? (v.length < 4 ? .3 : .75) : innen && v.length >= 5 && feld.includes(v) ? .25 : 0;
  const FALSCH = { einsam: 1, ander: 1, innen: 1, ein: 1 };
  function wert(S, vs, weit) {
    let best = 0;
    for (const [v, g, genau] of vs) if (S.a.includes(v)) for (const [f, p] of FELDER) {
      if (p * g <= best) break;
      if (g < .5 && (f === "g" || (f === "s" && !weit))) continue; // Verwandte Wörter in Büchern und Kunst nur, wenn mehrere Wörter gesucht sind
      const w = (genau ? +S[f].includes(" " + v + " ") : imFeld(S[f], v, g === 1 && !(v in FALSCH))) * p * g; if (w > best) best = w;
    }
    return best;
  }
  const formen = v => {
    // Ein gekürztes Wort mit nur vier Buchstaben gilt nur als ganzes Wort: «Kinder» findet «Kind», «Trauer» aber nicht «Traum»
    const s = stamm(v), lang = s.length > 4 ? s : v, m = new Map([[v, 1]]); if (s !== v) m.set(s, .8);
    if (v.length > 2) for (const g of VERWANDT) if (g.some(w => w === v || w === s || (lang.length > 4 && w.startsWith(lang)) || (w.length > 4 && v.startsWith(w)))) g.forEach(w => { if (!m.has(w)) m.set(w, .22); });
    return [...m].map(([w, g]) => [w, g, w === s && s !== v && s.length < 5]);
  };
  const ohneUmlaut = v => v.replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u");
  const MEIDE = { papier: ["papier", "blatt", "blatter", "heft", "karton"], farbe: ["farbe", "farben", "pinsel", "kreide", "kreiden"], farben: ["farbe", "farben", "pinsel", "kreide", "kreiden"] };
  const kommtVor = (S, w) => (MEIDE[w] || [stamm(w)]).some(v => ["t", "b", "m"].some(f => S[f].includes(" " + v) || (v.length > 4 && S[f].includes(v))));

  let wortschatz = null;
  const abstand = (a, b, max) => {
    if (Math.abs(a.length - b.length) > max) return 9;
    let vor2 = null, vor = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const z = [i]; let klein = i;
      for (let j = 1; j <= b.length; j++) {
        z[j] = Math.min(vor[j] + 1, z[j - 1] + 1, vor[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) z[j] = Math.min(z[j], vor2[j - 2] + 1);
        klein = Math.min(klein, z[j]);
      }
      if (klein > max) return 9; vor2 = vor; vor = z;
    }
    return vor[b.length];
  };
  function naechstes(v, L) {
    if (v.length < 4) return "";
    if (!wortschatz) { wortschatz = new Map(); for (const x of L) for (const f of "tbms") for (const w of x.S[f].split(" ")) if (w.length > 3) wortschatz.set(w, (wortschatz.get(w) || 0) + 1); }
    const max = v.length > 6 ? 2 : 1; let best = "", bd = 9, bh = 0;
    for (const [w, h] of wortschatz) { const d = abstand(v, w, max); if (d < bd || (d === bd && h > bh)) { best = w; bd = d; bh = h; } }
    return bd <= max ? best : "";
  }

  let fertigFuer = null, fertig = null; const zwischen = new Map();
  // Ergebnis für eine Eingabe: Werte je Übung, dazu, was die Suche verstanden hat
  function suche(q, L) {
    if (q === fertigFuer) return fertig;
    const o = lies(q), W = new Map(), e = { werte: W, teil: false, statt: [], min: o.min, ohne: o.ohne, wort: [...o.wort, ...o.wendung], leer: !o.wort.length && !o.wendung.length && !o.ohne.length && !o.min && !o.nr && !o.kennung };
    fertigFuer = q; fertig = e; if (e.leer) return e;
    const passt = S => o.wendung.every(w => S.t.includes(" " + w) || S.b.includes(" " + w) || S.m.includes(" " + w) || S.s.includes(" " + w))
      && o.ohne.every(w => S.t.includes(" ohne " + w) || S.b.includes(" ohne " + w) || (w === "sehen" ? !S.g.includes(" sehen ") : !kommtVor(S, w)));
    const reihe = L.filter(x => (!o.min || x.m <= o.min && !(x.w && x.f === "reihe")) && (!o.nr || (x.nr === o.nr)) && (!o.kennung || x.S.i.includes(" " + o.kennung + " ")) && passt(x.S));
    let teile = o.wort.map(v => ({ v, f: formen(v) }));
    const zaehle = () => teile.forEach(t => {
      const weit = teile.length > 1, k = t.v + (weit ? "+" : ""); let c = zwischen.get(k); if (!c) { const w = L.map(x => wert(x.S, t.f, weit)); zwischen.set(k, c = { w, n: w.reduce((s, y) => s + (y > 0), 0) }); if (zwischen.size > 40) zwischen.delete(zwischen.keys().next().value); }
      t.w = c.w; t.n = c.n;
    });
    zaehle();
    // Kein einziger Treffer für ein Wort: das ähnlichste Wort der Sammlung nehmen
    let neu = false;
    teile.forEach(t => { if (!t.n) { const u = ohneUmlaut(t.v), da = u !== t.v && L.some(x => wert(x.S, [[u, 1]])); const w = da ? u : naechstes(t.v, L); if (w) { if (!da) e.statt.push([t.v, w]); t.f = formen(w); t.v = w; neu = true; } } });
    if (neu) { zaehle(); e.wort = [...teile.map(t => t.v), ...o.wendung]; }
    const ort = new Map(L.map((x, i) => [x, i])), selten = teile.map(t => Math.log(1 + L.length / (1 + t.n)));
    const rechne = mindest => reihe.forEach(x => {
      let s = 0, n = 0; teile.forEach((t, j) => { const w = t.w[ort.get(x)]; if (w) { n++; s += w * selten[j]; } });
      if (n >= mindest) W.set(x, (n / (teile.length || 1)) ** 2 * s + (teile.length > 1 && x.S.t.includes(" " + o.wort.join(" ")) ? 400 : 0) + (x.w ? 0 : 4) + o.ohne.reduce((s, w) => s + (x.S.t.includes(" ohne " + w) ? 400 : x.S.b.includes(" ohne " + w) ? 200 : 0), 0));
    });
    rechne(teile.length);
    if (!W.size && teile.length > 1) for (let k = teile.length - 1; k >= 1 && !W.size; k--) { rechne(k); e.teil = W.size > 0; }
    return e;
  }

  const zeichen = c => c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "s");
  // Gefundene Wörter im Text auszeichnen. Bekommt den rohen Text und gibt sicheres HTML zurück.
  function markiere(t, e, esc) {
    if (!e || !e.wort.length) return esc(t);
    const v = e.wort.flatMap(w => w.includes(" ") ? w.split(" ") : [w, ...formen(w).filter(f => f[1] >= .8).map(f => f[0])]);
    return t.split(/([\p{L}\p{N}]+)/u).map((s, i) => { if (i % 2 === 0) return esc(s); const g = zeichen(s); return v.some(w => w.length < 4 ? g === w : g.startsWith(w) || (w.length >= 5 && !(w in FALSCH) && g.includes(w))) ? `<mark>${esc(s)}</mark>` : esc(s); }).join("");
  }
  const neu = () => { fertigFuer = null; wortschatz = null; zwischen.clear(); };
  // Die Vergleichstexte entstehen erst beim Suchen oder in kleinen Portionen nebenbei, damit die Liste sofort da ist
  const bereite = (x, rahmen) => { let S = null; Object.defineProperty(x, "S", { configurable: true, get: () => { if (!S) { S = { t: glatt(x.t), b: glatt(x.kb + " " + x.kf), m: glatt(x.mat || ""), s: glatt(x.roh || ""), i: glatt(x.id || x.k), g: glatt(rahmen(x)) }; S.a = S.t + S.b + S.m + S.g + S.s; } return S; } }); };
  const vorweg = (L, i = 0) => { for (const bis = Math.min(L.length, i + 250); i < bis; i++) L[i].S; if (i < L.length) setTimeout(() => vorweg(L, i), 30); };
  return { glatt, suche, markiere, neu, bereite, vorweg };
})();
