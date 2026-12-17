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
    var t = station('p' + pr.nr, pr.nr, 'Prozess ' + pr.nr + ' von 7 · ' + pr.ort.art, pr.titel, pr.kern);
    t.appendChild(el('p', { 'class': 'kurz' }, pr.kurztext));
    var b = B[nachName[pr.bewegung]], z = Z[nachId[pr.zettel]];
    var zg = el('dl', { 'class': 'zuege' });
    [['Bewegung', b.nr + ' · ' + b.n + ', «' + b.v + '»'], ['Zettel', z.id + ' · «' + z.t + '»'], ['Schwelle', pr.schwelle != null ? S[pr.schwelle].n : pr.schwelleText],
      ['Karte', pr.bereich ? 'Bereich ' + pr.bereich + ' (Hypothese)' : 'X ' + pr.x + ' / Y ' + pr.y + ' (Hypothese)']].forEach(function (x) { zg.appendChild(el('dt', null, x[0])); zg.appendChild(el('dd', null, x[1])); });
    t.appendChild(zg);
    var ort = el('p', { 'class': 'ort' }); ort.appendChild(el('b', null, gross1(pr.ort.art))); ort.appendChild(document.createTextNode(pr.ort.text)); t.appendChild(ort);
    var d1 = el('details'); d1.appendChild(el('summary', null, 'Wieso, Auslöser, Verortung'));
    d1.appendChild(dl([['Wieso', pr.lang.wieso], ['Wodurch ausgelöst', pr.lang.ausloeser], ['Theoretisch verortet', pr.lang.verortung]])); t.appendChild(d1);
    var d2 = el('details'); d2.appendChild(el('summary', null, 'Ablauf und Prüfung'));
    d2.appendChild(dl([['Ablauf', pr.ablauf], ['Nebeneinander, Nacheinander', pr.form], ['Verteilung', pr.verteilung], ['Was daran neu ist', pr.neu]])); t.appendChild(d2);
    var k = el('button', { type: 'button', 'class': 'still' }, 'Im Rad zeigen');
    k.addEventListener('click', function () { setze(nachName[pr.bewegung], nachId[pr.zettel], pr.schwelle, true); $('rad').scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth', block: 'start' }); });
    t.appendChild(k);
  });
  var tw = station('wachsen', 8, 'Theorie', 'Wie die Theorie wächst', 'Neue Begriffe kommen als Gäste ins Rad.');
  tw.appendChild(el('p', null, 'Drei Wege, auf denen neue Begriffe und Befunde in die Theorie kommen, auch von aussen. Im mittleren Ring steht dafür ein offener Platz.'));
  var ol = el('ol', { 'class': 'wege' });
  (P.wachstum || []).forEach(function (w) { var li = el('li'); li.appendChild(el('h3', null, w.t)); li.appendChild(el('p', null, w.s)); ol.appendChild(li); });
  tw.appendChild(ol);
  var tk = station('karte', 9, 'Prüfraster Nebeneinander, Nacheinander', 'Karte', 'Wo die sieben Prozesse vermutlich liegen.');
  tk.appendChild(el('p', { 'class': 'kurz' }, 'Nach rechts: wie bestimmt man an eine Stelle zurückkehren kann. Nach oben: was sich nicht zurückholen lässt. Die Skala ist geordnet, Abstände sagen nichts. Hohle Kreise sind Hypothesen.'));
  var box = el('div', { 'class': 'kartenbox' }), K = el('svg:svg', { id: 'kartenbild', viewBox: '0 0 700 470', role: 'img', 'aria-label': 'Karte der sieben Prozesse nach Nebeneinander und Nacheinander' });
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
  [['EREIGNIS', 60, Y(3) - 10], ['DOPPELSPALT', X(3) + 10, Y(3) - 10], ['STILLES OPERIEREN', 60, 420], ['ORDNUNG', X(3) + 10, 420]].forEach(function (f) {
    K.appendChild(el('svg:text', { 'class': 'leise', x: f[1], y: f[2], 'font-size': 10.5, 'letter-spacing': '1.2' }, f[0]));
  });
  K.appendChild(el('svg:text', { 'class': 'leise', x: 50, y: 36, 'font-size': 12 }, '↑ Nacheinander (Y)'));
  K.appendChild(el('svg:text', { 'class': 'leise', x: 470, y: 466, 'text-anchor': 'end', 'font-size': 12 }, 'Nebeneinander (X) →'));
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
      var b = B[bi], d = zeile(box, 'Bewegung ' + b.nr + ' · ' + P.bereiche[b.b - 1], b.v, b.n + ': ' + b.s), f = el('div', { 'class': 'bild' });
      f.appendChild(el('iframe', { src: b.pfad, title: 'Bewegungsbild: ' + b.v, loading: 'lazy' })); d.appendChild(f); d.appendChild(el('a', { 'class': 'welt', href: b.pfad, target: '_blank', rel: 'noopener' }, 'Bild auf ornament.world öffnen ›'));
    }
    if (zi != null) {
      var z = ZR[zi];
      if (z.offen) zeile(box, 'Offener Platz', 'Ein neues Konzept', 'Hier steht ein Begriff, der noch kein Zettel ist: deiner, einer aus einem Gespräch, einer aus einem Buch. Er kommt als Gast ins Rad und wird erst Zettel, wenn er in einem ausgeführten Prozess getragen hat.').className += ' an';
      else zeile(box, z.gast ? 'Gast, noch kein Zettel' : 'Zettel ' + z.id + ' · ' + P.bereiche[z.b - 1], z.t, z.s);
    }
    if (si != null) zeile(box, 'Schwelle ' + (si + 1) + ' von 7', S[si].n, S[si].f);
    blatt();
  }
  function liste(tag, items) { var l = el(tag); items.forEach(function (t) { l.appendChild(el('li', null, t)); }); return l; }
  function feld(titel, inhalt) { var d = el('div', { 'class': 'feld' }); d.appendChild(el('b', null, titel)); if (typeof inhalt === 'string') d.appendChild(el('p', null, inhalt)); else d.appendChild(inhalt); return d; }
  function blatt() {
    var bi = wahl[0], zi = wahl[1], si = wahl[2], d = $('blattinhalt'), hülle = $('blatt');
    if (bi == null || zi == null) { hülle.hidden = true; return; }
    d.textContent = ''; hülle.hidden = false;
    var satz = '«' + B[bi].v + '» trifft ' + (ZR[zi].offen ? 'ein neues Konzept' : '«' + ZR[zi].t + '»') + (si != null ? ', an der Schwelle ' + S[si].n + '.' : '.');
    d.appendChild(el('p', { 'class': 'satz' }, satz));
    d.appendChild(feld('1 Übersetzen', 'In einem Satz: Wer tut was mit welchem Material, wie oft, und was bleibt?'));
    d.appendChild(feld('2 Partitur', 'Einheit, Zeitraum, Anzahl Durchgänge, was als Folge zählt, wie jeder Durchgang dokumentiert wird.'));
    d.appendChild(feld('3 Vor dem Ausführen: Nebeneinander und Nacheinander', liste('ol', P.fragen)));
    d.appendChild(feld('4 Vor dem Ausführen: Verteilung', liste('ul', (si != null ? [S[si].f] : []).concat(P.verteilung))));
    d.appendChild(feld('5 Zielposition', 'X _ / Y _ als Hypothese. Erst nach dem Ausführen bestätigen, korrigieren oder offen lassen.'));
    d.appendChild(feld('6 Ausführen und Gegenprobe', 'Spur pro Durchgang festhalten. Passt der Befund in kein bekanntes Muster, wird er ein neuer Zettel.'));
    d.appendChild(el('p', { 'class': 'verweis' }, 'Adresse dieses Zugs: ' + location.href));
  }
  $('ziehen').addEventListener('click', function () { setze(zufall(B.length), zufall(ZR.length), zufall(S.length), true); });
  $('zuege').textContent = (B.length * ZR.length * S.length).toLocaleString('de-CH');
  $('anzahl').textContent = 'mögliche Züge: ' + B.length + ' Bewegungen, ' + Z.length + ' Zettel' + (ZR.length - Z.length > 1 ? ', ' + (ZR.length - Z.length - 1) + ' Gäste' : '') + ' und ein offener Platz, ' + S.length + ' Schwellen';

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
    var n = +t.dataset.szene, b = el('button', { type: 'button', 'data-ziel': t.id, 'aria-label': t.querySelector('h1, h2').textContent }, n === 0 ? 'Rad' : n <= 7 ? String(n) : n === 8 ? 'Neu' : 'Karte');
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

  $('stand').textContent = 'Arbeitsstand ' + P.stand + '. Diese Seite ist nicht verlinkt und nicht für Suchmaschinen.';
  $('texte').textContent = P.texte;
  ausHash();
})();
