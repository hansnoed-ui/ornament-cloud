/* Prozesse (17.12.2026): Lichtbühne mit Dreifachrad, sieben Prozessen, Wachstum und Karte.
   Daten in window.PROZESSE (tools/build-prozesse.mjs), Lichtkern makeLK aus /muster/licht.js, Szenen und RAD/KARTE aus szenen.js. */
(function () {
  'use strict';
  var P = window.PROZESSE;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, attrs, text) {
    var e = tag.indexOf('svg:') === 0 ? document.createElementNS('http://www.w3.org/2000/svg', tag.slice(4)) : document.createElement(tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  /* Sprache aus <html lang>: /prozesse/en/ (24.12.2026, Christian: «englisch, ja») */
  var EN = /^en/.test(document.documentElement.lang), tx = function (de, en) { return EN ? en : de; };
  var B = P.bewegungen, Z = P.zettel, S = P.schwellen;
  /* Mittlerer Ring: Zettel, dann Gäste (neue Konzepte, noch keine Zettel), dann ein offener Platz (17.12.2026, Christian: «Ja») */
  var ZR = Z.concat((P.gaeste || []).map(function (g, i) { return { id: 'gast-' + (i + 1), t: g.t, s: g.s, b: 0, gast: true }; }), [{ id: 'offen', offen: true }]);
  var nachName = {}; B.forEach(function (b, i) { nachName[b.n] = i; });
  var nachId = {}; ZR.forEach(function (z, i) { nachId[z.id] = i; });
  var gross1 = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };

  /* ---------- Stationen aufbauen ---------- */
  var main = $('stationen');
  function station(id, szene, marke, titel, gloss) {
    var s = el('section', { id: id, 'class': 'st station', 'data-szene': szene, 'aria-labelledby': id + '-t' }), t = el('div', { 'class': 'text' }), tf = el('div', { 'class': 'tafel' });
    tf.appendChild(el('p', { 'class': 'marke' }, marke)); tf.appendChild(el('h2', { id: id + '-t' }, titel)); if (gloss) tf.appendChild(el('p', { 'class': 'gloss' }, gloss));
    t.appendChild(tf); s.appendChild(t); main.appendChild(s); return t;
  }
  function dl(paare) { var d = el('dl'); paare.forEach(function (x) { d.appendChild(el('dt', null, x[0])); d.appendChild(el('dd', null, x[1])); }); return d; }
  P.prozesse.forEach(function (pr) {
    var t = station('p' + pr.nr, pr.nr, tx('Prozess ', 'Process ') + pr.nr + tx(' von 7 · ', ' of 7 · ') + pr.ort.art, pr.titel, pr.kern);
    t.appendChild(el('p', { 'class': 'kurz' }, pr.kurztext));
    var b = B[nachName[pr.bewegung]], z = Z[nachId[pr.zettel]];
    var zg = el('dl', { 'class': 'zuege' });
    [[tx('Bewegung', 'Movement'), b.nr + ' · ' + b.n + ', «' + b.v + '»'], [tx('Zettel', 'Note'), z.id + ' · «' + z.t + '»'], [tx('Schwelle', 'Threshold'), pr.schwelle != null ? S[pr.schwelle].n : pr.schwelleText],
      [tx('Karte', 'Map'), pr.bereich ? tx('Bereich 4–5', 'Area 4–5') + tx(' (Hypothese)', ' (hypothesis)') : 'X ' + pr.x + ' / Y ' + pr.y + tx(' (Hypothese)', ' (hypothesis)')]].forEach(function (x) { zg.appendChild(el('dt', null, x[0])); zg.appendChild(el('dd', null, x[1])); });
    t.appendChild(zg);
    var ort = el('p', { 'class': 'ort' }); ort.appendChild(el('b', null, gross1(pr.ort.art))); ort.appendChild(document.createTextNode(pr.ort.text)); t.appendChild(ort);
    var d1 = el('details'); d1.appendChild(el('summary', null, tx('Wieso, Auslöser, Verortung', 'Why, trigger, theory')));
    d1.appendChild(dl([[tx('Wieso', 'Why'), pr.lang.wieso], [tx('Wodurch ausgelöst', 'What triggers it'), pr.lang.ausloeser], [tx('Theoretisch verortet', 'Where it stands in theory'), pr.lang.verortung]])); t.appendChild(d1);
    var d2 = el('details'); d2.appendChild(el('summary', null, tx('Ablauf und Prüfung', 'Procedure and test')));
    d2.appendChild(dl([[tx('Ablauf', 'Procedure'), pr.ablauf], [tx('Nebeneinander, Nacheinander', 'Side by side, one after another'), pr.form], [tx('Verteilung', 'Distribution'), pr.verteilung], [tx('Was daran neu ist', 'What is new about it'), pr.neu]])); t.appendChild(d2);
    var k = el('button', { type: 'button', 'class': 'still' }, tx('Im Rad zeigen', 'Show in the wheel'));
    k.addEventListener('click', function () { setze(nachName[pr.bewegung], nachId[pr.zettel], pr.schwelle, true); $('rad').scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth', block: 'start' }); });
    t.appendChild(k);
  });
  var tw = station('wachsen', 8, tx('Theorie', 'Theory'), tx('Wie die Theorie wächst', 'How the theory grows'), tx('Neue Begriffe kommen als Gäste ins Rad.', 'New concepts enter the wheel as guests.'));
  tw.appendChild(el('p', null, tx('Drei Wege, auf denen neue Begriffe und Befunde in die Theorie kommen, auch von aussen. Im mittleren Ring steht dafür ein offener Platz.', 'Three ways in which new concepts and findings enter the theory, also from outside. The middle ring keeps an open slot for this.')));
  var ol = el('ol', { 'class': 'wege' });
  (P.wachstum || []).forEach(function (w) { var li = el('li'); li.appendChild(el('h3', null, w.t)); li.appendChild(el('p', null, w.s)); ol.appendChild(li); });
  tw.appendChild(ol);
  var tk = station('karte', 9, tx('Prüfraster Nebeneinander, Nacheinander', 'Test grid side by side, one after another'), tx('Karte', 'Map'), tx('Wo die sieben Prozesse vermutlich liegen.', 'Where the seven processes probably lie.'));
  tk.appendChild(el('p', { 'class': 'kurz' }, tx('Nach rechts: wie bestimmt man an eine Stelle zurückkehren kann. Nach oben: was sich nicht zurückholen lässt. Die Skala ist geordnet, Abstände sagen nichts. Hohle Kreise sind Hypothesen.', 'To the right: how definitely one can return to a place. Upwards: what cannot be taken back. The scale is ordered, distances mean nothing. Hollow circles are hypotheses.')));
  var box = el('div', { 'class': 'kartenbox' }), K = el('svg:svg', { id: 'kartenbild', viewBox: '0 0 700 470', role: 'img', 'aria-label': tx('Karte der sieben Prozesse nach Nebeneinander und Nacheinander', 'Map of the seven processes by side by side and one after another') });
  box.appendChild(K); tk.appendChild(box);

  /* ---------- Karte (SVG zum Lesen, im Lichtbild als Szene 9) ---------- */
  var X = function (v) { return 80 + (v - 1) * 90; }, Y = function (v) { return 400 - (v - 1) * 80; };
  K.appendChild(el('svg:rect', { 'class': 'rahmen', x: 50, y: 50, width: 420, height: 380 }));
  K.appendChild(el('svg:line', { 'class': 'gitter', x1: X(3), x2: X(3), y1: 50, y2: 430 }));
  K.appendChild(el('svg:line', { 'class': 'gitter', x1: 50, x2: 470, y1: Y(3), y2: Y(3) }));
  for (var v = 1; v <= 5; v++) {
    K.appendChild(el('svg:text', { 'class': 'leise', x: X(v), y: 450, 'text-anchor': 'middle', 'font-size': 12 }, String(v)));
    K.appendChild(el('svg:text', { 'class': 'leise', x: 38, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 12 }, String(v)));
  }
  [[tx('EREIGNIS', 'EVENT'), 60, Y(3) - 10], [tx('DOPPELSPALT', 'DOUBLE SLIT'), X(3) + 10, Y(3) - 10], [tx('STILLES OPERIEREN', 'SILENT OPERATING'), 60, 420], [tx('ORDNUNG', 'ORDER'), X(3) + 10, 420]].forEach(function (f) {
    K.appendChild(el('svg:text', { 'class': 'leise', x: f[1], y: f[2], 'font-size': 10.5, 'letter-spacing': '1.2' }, f[0]));
  });
  K.appendChild(el('svg:text', { 'class': 'leise', x: 50, y: 36, 'font-size': 12 }, tx('↑ Nacheinander (Y)', '↑ One after another (Y)')));
  K.appendChild(el('svg:text', { 'class': 'leise', x: 470, y: 466, 'text-anchor': 'end', 'font-size': 12 }, tx('Nebeneinander (X) →', 'Side by side (X) →')));
  var lage = {};
  P.prozesse.forEach(function (pr) {
    if (pr.bereich) {
      var m = String(pr.bereich).match(/(\d)\D+(\d)/), a = m ? +m[1] : 4, e = m ? +m[2] : 5;
      KARTE.lage.push({ x0: a - .35, x1: e + .35, y0: a - .35, y1: e + .35 });
      K.appendChild(el('svg:rect', { 'class': 'bereich', x: X(a) - 18, y: Y(e) - 18, width: X(e) - X(a) + 36, height: Y(a) - Y(e) + 36 }));
      K.appendChild(el('svg:text', { x: X(5) + 26, y: Y(5) - 4, 'font-size': 12.5 }, pr.nr + ' ' + pr.titel));
      return;
    }
    var key = pr.x + ',' + pr.y; (lage[key] = lage[key] || []).push(pr);
  });
  Object.keys(lage).forEach(function (key) {
    var g = lage[key], x = X(g[0].x), y = Y(g[0].y);
    g.forEach(function (pr, i) { KARTE.lage.push({ x: pr.x, y: pr.y, d: g.length > 1 ? i - (g.length - 1) / 2 : 0 }); });
    var a = el('svg:a', { href: '#p' + g[0].nr });
    if (g.length > 1) a.appendChild(el('svg:circle', { 'class': 'punkt', cx: x, cy: y, r: 12 }));
    a.appendChild(el('svg:circle', { 'class': 'punkt', cx: x, cy: y, r: 7 }));
    K.appendChild(a);
    var rechts = x >= X(5), tx = rechts ? x + 22 : x - 14, anker = rechts ? 'start' : 'end';
    if (g[0].x === 4 && g[0].y === 4) { tx = x; anker = 'middle'; }
    g.forEach(function (pr, i) {
      var ty = (g[0].x === 4 && g[0].y === 4) ? y + 30 + i * 16 : y + 4 + i * 16 - (g.length - 1) * 8;
      K.appendChild(el('svg:text', { x: tx, y: ty, 'text-anchor': anker, 'font-size': 12.5 }, pr.nr + ' ' + pr.titel));
    });
  });

  /* ---------- Rad ---------- */
  RAD.n = [B.length, ZR.length, S.length]; RAD.offen = ZR.length - 1;
  var wahl = [null, null, null], zeigeNach = 0;
  var zufall = function (n) {
    if (window.crypto && crypto.getRandomValues) { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }
    return Math.floor(Math.random() * n);
  };
  function drehe(k, i, schwung) {
    var ziel = radZiel(k, i), alt = RAD.ziel[k];
    // Aussen und innen vorwärts, die Mitte rückwärts; mit Schwung zwei bis vier Runden
    var T2 = Math.PI * 2, d = ((ziel - alt) % T2 + T2) % T2; if (k === 1) d -= T2;
    RAD.ziel[k] = alt + d + (schwung && !ruhig ? (k === 1 ? -1 : 1) * (1 + k) * T2 : 0);
    if (!schwung || ruhig) RAD.ang[k] = RAD.ziel[k];
    RAD.wahl[k] = i;
  }
  function setze(bi, zi, si, schwung) {
    wahl = [bi, zi, si]; RAD.faden = 0; RAD.wahl = [-1, -1, -1];
    RAD.bild = 0; RAD.motiv = bi != null ? { b: B[bi].b, k: 2 + ((zi == null ? 0 : zi) % 6), s: si == null ? 0 : si } : null;
    if (bi != null) drehe(0, bi, schwung);
    if (zi != null) drehe(1, zi, schwung);
    if (si != null) drehe(2, si, schwung);
    var h = [];
    if (bi != null) h.push('b=' + B[bi].nr);
    if (zi != null) h.push('z=' + ZR[zi].id);
    if (si != null) h.push('s=' + (si + 1));
    try { history.replaceState(null, '', '#' + h.join('&')); } catch (e) {}
    clearTimeout(zeigeNach); zeigeNach = setTimeout(zeigeZug, schwung && !ruhig ? 1500 : 0);
  }
  function zeile(box, art, titel, text) { var d = el('div', { 'class': 'z' }); d.appendChild(el('div', { 'class': 'art' }, art)); d.appendChild(el('div', { 'class': 'titel' }, titel)); if (text) d.appendChild(el('p', null, text)); box.appendChild(d); return d; }
  function zeigeZug() {
    var bi = wahl[0], zi = wahl[1], si = wahl[2], box = $('zug');
    box.textContent = '';
    if (bi != null) {
      var b = B[bi], d = zeile(box, tx('Bewegung ', 'Movement ') + b.nr + ' · ' + P.bereiche[b.b - 1], b.v, b.n + ': ' + b.s), f = el('div', { 'class': 'bild' });
      f.appendChild(el('iframe', { src: b.pfad, title: tx('Bewegungsbild: ', 'Movement image: ') + b.v, loading: 'lazy' })); d.appendChild(f); d.appendChild(el('a', { 'class': 'welt', href: b.pfad, target: '_blank', rel: 'noopener' }, tx('Bild auf ornament.world öffnen ›', 'Open image on ornament.world ›')));
    }
    if (zi != null) {
      var z = ZR[zi];
      if (z.offen) zeile(box, tx('Offener Platz', 'Open slot'), tx('Ein neues Konzept', 'A new concept'), tx('Hier steht ein Begriff, der noch kein Zettel ist: deiner, einer aus einem Gespräch, einer aus einem Buch. Er kommt als Gast ins Rad und wird erst Zettel, wenn er in einem ausgeführten Prozess getragen hat.', 'This is the place for a concept that is not yet a note: yours, one from a conversation, one from a book. It enters the wheel as a guest and becomes a note only once it has carried weight in a process that was carried out.')).className += ' an';
      else zeile(box, z.gast ? tx('Gast, noch kein Zettel', 'Guest, not yet a note') : tx('Zettel ', 'Note ') + z.id + ' · ' + P.bereiche[z.b - 1], z.t, z.s);
    }
    if (si != null) zeile(box, tx('Schwelle ', 'Threshold ') + (si + 1) + tx(' von 7', ' of 7'), S[si].n, S[si].f);
    blatt();
  }
  function liste(tag, items) { var l = el(tag); items.forEach(function (t) { l.appendChild(el('li', null, t)); }); return l; }
  function feld(titel, inhalt) { var d = el('div', { 'class': 'feld' }); d.appendChild(el('b', null, titel)); if (typeof inhalt === 'string') d.appendChild(el('p', null, inhalt)); else d.appendChild(inhalt); return d; }
  function blatt() {
    var bi = wahl[0], zi = wahl[1], si = wahl[2], d = $('blattinhalt'), hülle = $('blatt');
    if (bi == null || zi == null) { hülle.hidden = true; return; }
    d.textContent = ''; hülle.hidden = false;
    var satz = '«' + B[bi].v + tx('» trifft ', '» meets ') + (ZR[zi].offen ? tx('ein neues Konzept', 'a new concept') : '«' + ZR[zi].t + '»') + (si != null ? tx(', an der Schwelle ', ', at the threshold ') + S[si].n + '.' : '.');
    d.appendChild(el('p', { 'class': 'satz' }, satz));
    d.appendChild(feld(tx('1 Übersetzen', '1 Translate'), tx('In einem Satz: Wer tut was mit welchem Material, wie oft, und was bleibt?', 'In one sentence: who does what with which material, how often, and what remains?')));
    d.appendChild(feld(tx('2 Partitur', '2 Score'), tx('Einheit, Zeitraum, Anzahl Durchgänge, was als Folge zählt, wie jeder Durchgang dokumentiert wird.', 'Unit, period, number of passes, what counts as a consequence, how each pass is documented.')));
    d.appendChild(feld(tx('3 Vor dem Ausführen: Nebeneinander und Nacheinander', '3 Before carrying out: side by side and one after another'), liste('ol', P.fragen)));
    d.appendChild(feld(tx('4 Vor dem Ausführen: Verteilung', '4 Before carrying out: distribution'), liste('ul', (si != null ? [S[si].f] : []).concat(P.verteilung))));
    d.appendChild(feld(tx('5 Zielposition', '5 Target position'), tx('X _ / Y _ als Hypothese. Erst nach dem Ausführen bestätigen, korrigieren oder offen lassen.', 'X _ / Y _ as a hypothesis. Confirm, correct or leave open only after carrying out.')));
    d.appendChild(feld(tx('6 Ausführen und Gegenprobe', '6 Carry out and counter-test'), tx('Spur pro Durchgang festhalten. Passt der Befund in kein bekanntes Muster, wird er ein neuer Zettel.', 'Record a trace for each pass. If the finding fits no known pattern, it becomes a new note.')));
    d.appendChild(el('p', { 'class': 'verweis' }, tx('Adresse dieses Zugs: ', 'Address of this draw: ') + location.href));
  }
  $('ziehen').addEventListener('click', function () { setze(zufall(B.length), zufall(ZR.length), zufall(S.length), true); });
  $('zuege').textContent = (B.length * ZR.length * S.length).toLocaleString(tx('de-CH', 'en-GB'));
  $('anzahl').textContent = tx('mögliche Züge: ', 'possible draws: ') + B.length + tx(' Bewegungen, ', ' movements, ') + Z.length + tx(' Zettel', ' notes') + (ZR.length - Z.length > 1 ? ', ' + (ZR.length - Z.length - 1) + tx(' Gäste', ' guests') : '') + tx(' und ein offener Platz, ', ' and an open slot, ') + S.length + tx(' Schwellen', ' thresholds');

  function ausHash() {
    var q = {}; location.hash.slice(1).split('&').forEach(function (t) { var p = t.split('='); if (p[1]) q[p[0]] = decodeURIComponent(p[1]); });
    var bi = null, zi = null, si = null;
    if (q.b) B.forEach(function (b, i) { if (b.nr === q.b) bi = i; });
    if (q.z && nachId[q.z] != null) zi = nachId[q.z];
    if (q.s && +q.s >= 1 && +q.s <= S.length) si = +q.s - 1;
    if (bi != null || zi != null) setze(bi, zi, si, false);
  }

  /* ---------- Schiene ---------- */
  var teile = [].slice.call(document.querySelectorAll('[data-szene]'));
  var schiene = $('schiene'), marken = teile.map(function (t) {
    var n = +t.dataset.szene, b = el('button', { type: 'button', 'data-ziel': t.id, 'aria-label': t.querySelector('h1, h2').textContent }, n === 0 ? tx('Rad', 'Wheel') : n <= 7 ? String(n) : n === 8 ? tx('Neu', 'New') : tx('Karte', 'Map'));
    b.addEventListener('click', function () { t.scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth', block: 'start' }); });
    schiene.appendChild(b); return b;
  });

  /* ---------- Lichtbild ---------- */
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv = $('licht'), o = cv.getContext('2d'), buehne = $('buehne');
  var hx = function (h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; };
  // Kleid «dunkel» der Musterseite: Nachtblau, Tinte hell, Licht für Faden und Punkt im Blau des Neubaus, goldene Linien warm
  var KLEID = { papier: hx('#121b30'), tinte: hx('#eeeae2'), licht: hx('#9fb8ff'), gold: [1, .8, .5], kg: .85, hof: .95 };
  var SS = { alter: 0, cy: .46, still: ruhig }, LK = null, BW = 0, BH = 0, breit = false, stufe = 0, zaehl = 0, rest = 12, BUDGET = [330000, 215000, 140000, 95000];
  function gross(neu) {
    var cw = buehne.clientWidth, ch = buehne.clientHeight; if (LK && neu !== true && cw === BW && Math.abs(ch - BH) < 60) return; BW = cw; BH = ch;
    var s = Math.min(1, Math.sqrt(BUDGET[stufe] / (cw * ch))), W = Math.round(cw * s), H = Math.round(ch * s); breit = innerWidth >= 900 && innerWidth > innerHeight * 1.1;
    cv.width = W; cv.height = H; LK = makeLK(W, H, breit ? .7 : .5, breit ? .5 : .5, KLEID); rest = 12;
  }
  gross(true); addEventListener('resize', gross);
  var t0 = performance.now(), zuletzt = 0, ys = -1, ort = ''; window.__ms = 0;
  function bild(jetzt) {
    requestAnimationFrame(bild); if (document.hidden || jetzt - zuletzt < 31) return;
    if (ruhig) { if (scrollY !== ys) { ys = scrollY; rest = 10; } if (rest <= 0 && RAD.faden >= 1) return; rest--; }
    zuletzt = jetzt; var a = performance.now(), t = ruhig ? 0 : (jetzt - t0) / 1000, vh = innerHeight, mid = vh * (breit ? .5 : .66), band = vh * (breit ? .28 : .2);
    radSchritt();
    var G = teile.map(function (e, i) { var r = e.getBoundingClientRect(), ein = i === 0 ? 1 : sstep(r.top - band, r.top + band, mid), aus = i === teile.length - 1 ? 0 : sstep(r.bottom - band, r.bottom + band, mid);
      return { n: +e.dataset.szene, w: ein * (1 - aus), q: clamp((mid - r.top) / Math.max(1, r.height)) }; });
    var dec = 0, sum = 0; G.forEach(function (g) { dec += g.w * SZENEN[g.n].dec; sum += g.w; }); LK.decay(sum ? dec / sum : .74);
    G.forEach(function (g) { if (g.w <= .004) return; var sz = SZENEN[g.n]; LK.useCam(sz.kam(LK, g.q, t, SS)); sz.mal(LK, g.q, g.w, t, SS); });
    LK.finish(o); window.__ms = window.__ms * .9 + (performance.now() - a) * .1;
    // Rechnet das Gerät zu langsam, sinkt die Auflösung eine Stufe (nie wieder hinauf, damit es nicht pendelt)
    if (++zaehl > 24 && window.__ms > 27 && stufe < BUDGET.length - 1) { stufe++; zaehl = 0; window.__ms = 12; gross(true); } window.__stufe = stufe;
    var best = G[0]; G.forEach(function (g) { if (g.w > best.w) best = g; }); var hier = teile[G.indexOf(best)].id;
    if (hier !== ort) { ort = hier; marken.forEach(function (b) { b.setAttribute('aria-current', b.dataset.ziel === ort ? 'true' : 'false'); }); }
  }
  requestAnimationFrame(bild);

  $('stand').textContent = tx('Arbeitsstand ', 'Working state ') + P.stand + tx('. Diese Seite ist nicht verlinkt und nicht für Suchmaschinen.', '. This page is not linked and not for search engines.');
  $('texte').textContent = P.texte;
  ausHash();
})();
