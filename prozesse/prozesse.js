/* Prozesse (17.12.2026): Dreifachrad, sieben Prozesse, Karte. Daten in window.PROZESSE aus tools/build-prozesse.mjs. */
(function () {
  'use strict';
  var P = window.PROZESSE, NS = 'http://www.w3.org/2000/svg';
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, attrs, text) {
    var e = tag.indexOf('svg:') === 0 ? document.createElementNS(NS, tag.slice(4)) : document.createElement(tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  var B = P.bewegungen, Z = P.zettel, S = P.schwellen;
  /* Mittlerer Ring: Zettel, dann Gäste (neue Konzepte, noch keine Zettel), dann ein offener Platz (17.12.2026, Christian: «Ja») */
  var ZR = Z.concat((P.gaeste || []).map(function (g, i) { return { id: 'gast-' + (i + 1), t: g.t, s: g.s, b: 0, gast: true }; }), [{ id: 'offen', offen: true }]);
  var nachName = {}; B.forEach(function (b, i) { nachName[b.n] = i; });
  var nachId = {}; ZR.forEach(function (z, i) { nachId[z.id] = i; });

  /* ---------- Rad ---------- */
  var svg = $('radbild'), ringe = [], dreh = [0, 0, 0], wahl = [null, null, null];
  var MASS = [{ n: B.length, r0: 168, r1: 192 }, { n: ZR.length, r0: 124, r1: 152 }, { n: S.length, r0: 74, r1: 108 }];
  function ring(k) {
    var g = el('svg:g', { 'class': 'ring r' + (k + 1) }), m = MASS[k];
    g.appendChild(el('svg:circle', { cx: 200, cy: 200, r: (m.r0 + m.r1) / 2, fill: 'none', stroke: 'var(--linie)', 'stroke-width': m.r1 - m.r0, opacity: '.35' }));
    for (var i = 0; i < m.n; i++) {
      var a = (i / m.n) * 2 * Math.PI - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
      g.appendChild(el('svg:line', { x1: 200 + c * m.r0, y1: 200 + s * m.r0, x2: 200 + c * m.r1, y2: 200 + s * m.r1,
        stroke: 'var(--grau)', 'stroke-width': k === 2 ? 2 : 1, 'data-i': i, opacity: k === 2 ? '.8' : '.55' }));
      if (k === 1 && ZR[i].offen) {
        g.appendChild(el('svg:circle', { cx: 200 + c * 138, cy: 200 + s * 138, r: 5, fill: 'none', stroke: 'var(--faden)', 'stroke-width': 1.5, 'stroke-dasharray': '2 2' }));
      }
      if (k === 2) {
        var am = ((i + 0.5) / m.n) * 2 * Math.PI - Math.PI / 2, rr = 91;
        var t = el('svg:text', { x: 200 + Math.cos(am) * rr, y: 200 + Math.sin(am) * rr + 3, 'text-anchor': 'middle', 'font-size': 9, fill: 'var(--grau)' }, String(i + 1));
        g.appendChild(t);
      }
    }
    svg.appendChild(g); ringe.push(g);
  }
  [0, 1, 2].forEach(ring);
  svg.appendChild(el('svg:path', { d: 'M200 8 L193 -4 L207 -4 Z', fill: 'var(--faden)', transform: 'translate(0 6)' }));
  svg.appendChild(el('svg:line', { x1: 200, y1: 10, x2: 200, y2: 112, stroke: 'var(--faden)', 'stroke-width': 1.5 }));

  function markiere(k, i) {
    var ls = ringe[k].querySelectorAll('line');
    for (var j = 0; j < ls.length; j++) {
      var an = Number(ls[j].getAttribute('data-i')) === i;
      ls[j].setAttribute('stroke', an ? 'var(--faden)' : 'var(--grau)');
      ls[j].setAttribute('stroke-width', an ? 3 : (k === 2 ? 2 : 1));
      ls[j].setAttribute('opacity', an ? '1' : (k === 2 ? '.8' : '.55'));
    }
  }
  function drehe(k, i, schwung) {
    var n = MASS[k].n, ziel = -(i + (k === 2 ? 0.5 : 0)) / n * 360;
    var alt = dreh[k], basis = alt - (((alt % 360) + 360) % 360);
    var neu = basis + ((ziel % 360) + 360) % 360 - 360 * (schwung ? 2 + k : 0);
    if (!schwung) neu = ziel;
    dreh[k] = neu;
    ringe[k].style.transform = 'rotate(' + neu + 'deg)';
    markiere(k, i);
  }
  var zufall = function (n) {
    if (window.crypto && crypto.getRandomValues) { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }
    return Math.floor(Math.random() * n);
  };

  function setze(bi, zi, si, schwung) {
    wahl = [bi, zi, si];
    if (bi != null) drehe(0, bi, schwung);
    if (zi != null) drehe(1, zi, schwung);
    if (si != null) drehe(2, si, schwung);
    var h = [];
    if (bi != null) h.push('b=' + B[bi].nr);
    if (zi != null) h.push('z=' + ZR[zi].id);
    if (si != null) h.push('s=' + (si + 1));
    try { history.replaceState(null, '', '#' + h.join('&')); } catch (e) {}
    setTimeout(zeigeZug, schwung ? 1200 : 0);
  }
  function zeigeZug() {
    var bi = wahl[0], zi = wahl[1], si = wahl[2], box = $('zug');
    box.textContent = '';
    if (bi != null) {
      var b = B[bi], k = el('div', { 'class': 'karte3' });
      k.appendChild(el('div', { 'class': 'art' }, 'Bewegung ' + b.nr + ' · ' + P.bereiche[b.b - 1]));
      k.appendChild(el('div', { 'class': 'titel' }, b.v));
      k.appendChild(el('p', null, b.n + ': ' + b.s));
      var f = el('div', { 'class': 'bild' });
      f.appendChild(el('iframe', { src: b.pfad, title: 'Bewegungsbild: ' + b.v, loading: 'lazy' }));
      k.appendChild(f);
      box.appendChild(k);
    }
    if (zi != null) {
      var z = ZR[zi], k2 = el('div', { 'class': 'karte3' });
      if (z.offen) {
        k2.appendChild(el('div', { 'class': 'art' }, 'Offener Platz'));
        k2.appendChild(el('div', { 'class': 'titel' }, 'Ein neues Konzept'));
        k2.appendChild(el('p', null, 'Hier steht ein Begriff, der noch kein Zettel ist: deiner, einer aus einem Gespräch, einer aus einem Buch. Er kommt als Gast ins Rad und wird erst Zettel, wenn er in einem ausgeführten Prozess getragen hat.'));
      } else {
        k2.appendChild(el('div', { 'class': 'art' }, z.gast ? 'Gast, noch kein Zettel' : 'Zettel ' + z.id + ' · ' + P.bereiche[z.b - 1]));
        k2.appendChild(el('div', { 'class': 'titel' }, z.t));
        k2.appendChild(el('p', null, z.s));
      }
      box.appendChild(k2);
    }
    if (si != null) {
      var s = S[si], k3 = el('div', { 'class': 'karte3' });
      k3.appendChild(el('div', { 'class': 'art' }, 'Schwelle ' + (si + 1) + ' von 7'));
      k3.appendChild(el('div', { 'class': 'titel' }, s.n));
      k3.appendChild(el('p', null, s.f));
      box.appendChild(k3);
    }
    blatt();
  }
  function liste(tag, items) { var l = el(tag); items.forEach(function (t) { l.appendChild(el('li', null, t)); }); return l; }
  function feld(titel, inhalt) { var d = el('div', { 'class': 'feld' }); d.appendChild(el('b', null, titel)); if (typeof inhalt === 'string') d.appendChild(el('p', null, inhalt)); else d.appendChild(inhalt); return d; }
  function blatt() {
    var bi = wahl[0], zi = wahl[1], si = wahl[2], d = $('blatt');
    if (bi == null || zi == null) { d.hidden = true; return; }
    d.textContent = ''; d.hidden = false;
    d.appendChild(el('h3', null, 'Prozessblatt'));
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
  $('anzahl').textContent = 'Aussen ' + B.length + ' Bewegungen, in der Mitte ' + Z.length + ' Zettel' + (ZR.length - Z.length > 1 ? ', ' + (ZR.length - Z.length - 1) + ' Gäste' : '') +
    ' und ein offener Platz, innen ' + S.length + ' Schwellen: ' + (B.length * ZR.length * S.length).toLocaleString('de-CH') + ' mögliche Züge, jeder gleich wahrscheinlich.';

  function ausHash() {
    var q = {}; location.hash.slice(1).split('&').forEach(function (t) { var p = t.split('='); if (p[1]) q[p[0]] = decodeURIComponent(p[1]); });
    var bi = null, zi = null, si = null;
    if (q.b) B.forEach(function (b, i) { if (b.nr === q.b) bi = i; });
    if (q.z && nachId[q.z] != null) zi = nachId[q.z];
    if (q.s && +q.s >= 1 && +q.s <= S.length) si = +q.s - 1;
    if (bi != null || zi != null) setze(bi, zi, si, false);
  }

  /* ---------- Sieben Prozesse ---------- */
  var L = $('liste');
  P.prozesse.forEach(function (pr) {
    var a = el('article', { 'class': 'prozess', id: 'p' + pr.nr });
    var kz = el('div', { 'class': 'kopfz' }); kz.appendChild(el('div', { 'class': 'nr' }, String(pr.nr))); kz.appendChild(el('h3', null, pr.titel)); a.appendChild(kz);
    a.appendChild(el('p', { 'class': 'kern' }, pr.kern));
    a.appendChild(el('p', { 'class': 'kurz' }, pr.kurztext));
    var b = B[nachName[pr.bewegung]], z = Z[nachId[pr.zettel]];
    var sw = pr.schwelle != null ? 'Schwelle ' + S[pr.schwelle].n : pr.schwelleText;
    a.appendChild(el('p', { 'class': 'quelle' }, 'Bewegung ' + b.nr + ' ' + b.n + ', «' + b.v + '» · Zettel ' + z.id + ' «' + z.t + '» · ' + sw));
    var ort = el('p', { 'class': 'ort' }); ort.appendChild(el('b', null, pr.ort.art.charAt(0).toUpperCase() + pr.ort.art.slice(1) + '. ')); ort.appendChild(document.createTextNode(pr.ort.text)); a.appendChild(ort);
    var d1 = el('details'); d1.appendChild(el('summary', null, 'Wieso, Auslöser, Verortung'));
    var dl = el('dl');
    [['Wieso', pr.lang.wieso], ['Wodurch ausgelöst', pr.lang.ausloeser], ['Theoretisch verortet', pr.lang.verortung]].forEach(function (x) { dl.appendChild(el('dt', null, x[0])); dl.appendChild(el('dd', null, x[1])); });
    d1.appendChild(dl); a.appendChild(d1);
    var d2 = el('details'); d2.appendChild(el('summary', null, 'Ablauf und Prüfung'));
    var dl2 = el('dl');
    [['Ablauf', pr.ablauf], ['Nebeneinander, Nacheinander', pr.form], ['Verteilung', pr.verteilung], ['Was daran neu ist', pr.neu]].forEach(function (x) { dl2.appendChild(el('dt', null, x[0])); dl2.appendChild(el('dd', null, x[1])); });
    d2.appendChild(dl2); a.appendChild(d2);
    var k = el('button', { type: 'button', 'class': 'knopf still' }, 'Im Rad zeigen');
    k.addEventListener('click', function () { setze(nachName[pr.bewegung], nachId[pr.zettel], pr.schwelle, true); $('rad').scrollIntoView({ behavior: 'smooth' }); });
    a.appendChild(k);
    L.appendChild(a);
  });

  /* ---------- Wie die Theorie wächst ---------- */
  var WW = $('wege');
  (P.wachstum || []).forEach(function (w, i) {
    var a = el('div', { 'class': 'weg' });
    a.appendChild(el('div', { 'class': 'nr' }, String(i + 1)));
    var t = el('div'); t.appendChild(el('h3', null, w.t)); t.appendChild(el('p', null, w.s)); a.appendChild(t);
    WW.appendChild(a);
  });

  /* ---------- Karte ---------- */
  var K = $('kartenbild');
  var X = function (v) { return 80 + (v - 1) * 90; }, Y = function (v) { return 400 - (v - 1) * 80; };
  K.appendChild(el('svg:rect', { 'class': 'rahmen', x: 50, y: 50, width: 420, height: 380, rx: 8 }));
  K.appendChild(el('svg:line', { 'class': 'gitter', x1: X(3), x2: X(3), y1: 50, y2: 430 }));
  K.appendChild(el('svg:line', { 'class': 'gitter', x1: 50, x2: 470, y1: Y(3), y2: Y(3) }));
  for (var v = 1; v <= 5; v++) {
    K.appendChild(el('svg:text', { 'class': 'leise', x: X(v), y: 450, 'text-anchor': 'middle', 'font-size': 12 }, String(v)));
    K.appendChild(el('svg:text', { 'class': 'leise', x: 38, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 12 }, String(v)));
  }
  [['Ereignis', 60, Y(3) - 10], ['Doppelspalt', X(3) + 10, Y(3) - 10], ['Stilles Operieren', 60, 420], ['Ordnung', X(3) + 10, 420]].forEach(function (f) {
    K.appendChild(el('svg:text', { 'class': 'leise', x: f[1], y: f[2], 'font-size': 12, 'font-weight': 600 }, f[0]));
  });
  K.appendChild(el('svg:text', { 'class': 'leise', x: 50, y: 36, 'font-size': 12 }, '↑ Nacheinander (Y)'));
  K.appendChild(el('svg:text', { 'class': 'leise', x: 470, y: 466, 'text-anchor': 'end', 'font-size': 12 }, 'Nebeneinander (X) →'));
  var lage = {};
  P.prozesse.forEach(function (pr) {
    if (pr.bereich) {
      K.appendChild(el('svg:rect', { 'class': 'bereich', x: X(4) - 18, y: Y(5) - 18, width: X(5) - X(4) + 36, height: Y(4) - Y(5) + 36, rx: 8 }));
      K.appendChild(el('svg:text', { x: X(5) + 26, y: Y(5) - 4, 'font-size': 12.5 }, pr.nr + ' ' + pr.titel));
      return;
    }
    var key = pr.x + ',' + pr.y; (lage[key] = lage[key] || []).push(pr);
  });
  Object.keys(lage).forEach(function (key) {
    var g = lage[key], x = X(g[0].x), y = Y(g[0].y);
    var a = el('svg:a', { href: '#p' + g[0].nr });
    if (g.length > 1) a.appendChild(el('svg:circle', { 'class': 'punkt', cx: x, cy: y, r: 12 }));
    a.appendChild(el('svg:circle', { 'class': 'punkt', cx: x, cy: y, r: 7 }));
    K.appendChild(a);
    var rechts = x >= X(5), tx = rechts ? x + 22 : x - 14, anker = rechts ? 'start' : 'end';
    if (g[0].x === 4 && g[0].y === 4) { tx = x; anker = 'middle'; }
    g.forEach(function (pr, i) {
      var ty = (g[0].x === 4 && g[0].y === 4) ? y + 30 : y + 4 + i * 16 - (g.length - 1) * 8;
      K.appendChild(el('svg:text', { x: tx, y: ty, 'text-anchor': anker, 'font-size': 12.5 }, pr.nr + ' ' + pr.titel));
    });
  });

  $('stand').textContent = 'Arbeitsstand ' + P.stand + '. Diese Seite ist nicht verlinkt und nicht für Suchmaschinen.';
  $('texte').textContent = P.texte;
  ausHash();
})();
