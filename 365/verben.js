/* Zu jedem der 48 Verben ein kleines Bild: Das eigene Zeichen erlebt, was das Verb sagt.
   Alle Masse in Einheiten der Bildbreite (0 bis 1). */
{
const FELD = { "lösen": "ornament", "halten": "bewegung", "beides": "zuzweit" };
const reihen = (n, f) => { for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) f((c + .5) / n, (r + .5) / n, r, c); };
const BILD = {
  "wiederholen": m => reihen(3, (x, y) => m.z(x, y, .3)),
  "spiegeln": m => { m.z(.27, .5, .42); m.z(.73, .5, .42, { fx: -1 }); m.l([.5, .1], [.5, .9]); },
  "drehen": m => reihen(2, (x, y, r, c) => m.z(x, y, .42, { d: r ? 3 - c : c })),
  "vergrössern und verkleinern": m => { m.z(.44, .54, .84); m.z(.86, .14, .16, { f: m.ak }); },
  "rahmen": m => { m.z(.5, .5, .46); m.k(.14, .14, .72, .72); },
  "säumen": m => { m.z(.5, .5, .42); for (let i = 0; i < 6; i++) { m.z((i + .5) / 6, .09, .13, { f: m.ak }); m.z((i + .5) / 6, .91, .13, { f: m.ak, fy: -1 }); } },
  "den Grund tauschen": m => { m.r(.5, 0, .5, 1, m.ak); m.z(.5, .5, .74); },
  "umgeben": m => { m.z(.5, .5, .3, { f: m.ak }); for (let i = 0; i < 8; i++) m.z(.5 + .37 * Math.cos(i * .785), .5 + .37 * Math.sin(i * .785), .19, { d: i / 2 }); },
  "stören": m => reihen(3, (x, y, r, c) => r === 1 && c === 1 ? m.z(x + .03, y, .34, { d: .6, f: m.ak }) : m.z(x, y, .28)),
  "durchstreichen": m => { m.z(.5, .5, .72); m.l([.1, .78], [.9, .24], m.ak, .06); },
  "zerlegen": m => [0, 1, 2].forEach(i => m.schnitt(.08, .08 + i * .3, .84, .24, () => m.z(.5 + (i - 1) * .1, .5, .8))),
  "verbinden": m => { m.z(.25, .3, .38); m.z(.75, .7, .38); m.b([.32, .42], [.3, .85], [.7, .15], [.68, .58]); },
  "schichten": m => [0, 1, 2, 3].forEach(i => m.z(.38 + i * .08, .38 + i * .08, .62, { a: .3 + i * .23, f: i === 3 ? m.ak : m.li })),
  "weglassen": m => { m.z(.5, .5, .76, { a: .16 }); m.schnitt(0, 0, 1, .5, () => m.z(.5, .5, .76)); },
  "verlangsamen": m => m.punkte(26, .8).forEach(([x, y], i) => m.p(x, y, .012 + i * .0013)),
  "in Serie stellen": m => [0, 1, 2, 3].forEach(i => m.z(.14 + i * .24, .5, .12 + i * .05, { f: i === 3 ? m.ak : m.li })),
  "in einen anderen Sinn übersetzen": m => m.punkte(9, .84).forEach(([, y], i) => m.l([.1 + i * .1, .92], [.1 + i * .1, Math.min(.88, y)], i % 3 ? m.li : m.ak, .055)),
  "weitergeben": m => [0, 2, 4, 6].forEach((k, i) => m.z(.17 + i * .22, .2 + i * .2, .27, { k, d: i * .22, f: i === 3 ? m.ak : m.li })),
  "abschreiben und abbiegen": m => { m.z(.28, .5, .42); m.z(.72, .5, .42, { k: 6, d: .3, f: m.ak }); },
  "anweisen": m => { const q = m.punkte(6, .76); q.slice(1).forEach((p, i) => m.l(q[i], p, m.li, .012)); q.forEach(([x, y], i) => m.p(x, y, .05, i ? m.li : m.ak)); },
  "würfeln": m => [[.24, .24, 1], [.76, .24, 2.4], [.5, .5, .3], [.24, .76, 3.2], [.76, .76, 1.7]].forEach(([x, y, d], i) => m.z(x, y, .27, { d, f: i === 2 ? m.ak : m.li })),
  "benutzen": m => { m.l([.1, .12], [.9, .12]); m.z(.5, .38, .46); m.l([.5, .6], [.5, .74], m.ak, .02); m.p(.5, .82, .1, m.ak); },
  "verorten": m => { [.25, .5, .75].forEach(t => { m.l([t, 0], [t, 1], m.li, .008); m.l([0, t], [1, t], m.li, .008); }); m.z(.625, .375, .24, { f: m.ak }); },
  "vergehen lassen": m => reihen(3, (x, y, r, c) => m.z(x, y, .28, { a: 1 - (r * 3 + c) * .115 })),
  "umbenennen": m => { m.z(.5, .36, .52); m.k(.2, .74, .6, .16, m.ak); },
  "verschenken": m => { m.k(.14, .14, .72, .72); m.l([.5, .14], [.5, .86], m.ak); m.l([.14, .5], [.86, .5], m.ak); m.z(.5, .5, .36, { f: m.li }); },
  "schützen": m => { m.b([.12, .9], [.12, -.12], [.88, -.12], [.88, .9]); m.z(.5, .64, .4, { f: m.ak }); },
  "im Muster aufgehen lassen": m => reihen(4, (x, y, r, c) => m.z(x, y, .27, { fx: c % 2 ? -1 : 1, fy: r % 2 ? -1 : 1, f: r === 2 && c === 1 ? m.ak : m.li })),
  "verspäten": m => { m.z(.3, .34, .46); m.z(.76, .76, .26, { a: .55 }); },
  "beurlauben": m => reihen(3, (x, y, r, c) => r === 1 && c === 1 ? m.p(x, y, .02, m.ak) : m.z(x, y, .28)),
  "anprobieren": m => { m.z(.2, .5, .32, { w: .05 }); m.z(.5, .5, .32, { w: .2 }); m.z(.8, .5, .32, { w: .12, f: m.ak }); },
  "balancieren": m => { m.l([.12, .72], [.88, .62]); m.l([.5, .67], [.4, .9]); m.l([.5, .67], [.6, .9]); m.z(.34, .44, .4); m.p(.8, .56, .06, m.ak); },
  "anstossen": m => [-.5, .5, 0].forEach((d, i) => m.z(.5 + d * .5, .5 - Math.abs(d) * .16, .46, { d: -d * .7, a: i === 2 ? 1 : .35 })),
  "inventarisieren": m => { [1, 2].forEach(i => { m.l([0, i / 3], [1, i / 3], m.li, .012); m.l([i / 3, 0], [i / 3, 1], m.li, .012); }); reihen(3, (x, y, r, c) => m.z(x, y, .12 + ((r * 3 + c) % 4) * .035, { d: (r + c) % 4 })); },
  "kosten": m => m.rund(.5, .5, .32, () => { m.r(0, 0, 1, 1, m.ak); m.z(.36, .6, 1.3); }),
  "aussparen": m => { m.r(0, 0, 1, 1, m.li); m.z(.5, .5, .72, { f: m.gr }); },
  "ausradieren": m => { m.z(.5, .5, .76); m.l([.08, .66], [.94, .4], m.gr, .15); m.l([.2, .86], [.8, .68], m.gr, .08); },
  "umhüllen": m => { m.z(.5, .5, .56, { w: .62 }); m.z(.5, .5, .56, { w: .46, f: m.gr }); m.z(.5, .5, .56, { w: .3 }); m.z(.5, .5, .56, { w: .14, f: m.ak }); },
  "beleuchten": m => { m.z(.5, .5, .78, { a: .25 }); m.rund(.6, .38, .26, () => { m.r(0, 0, 1, 1, m.ak); m.z(.5, .5, .78, { f: m.gr }); }); },
  "versetzen": m => { for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) m.z(c / 3 + (r % 2) / 6 , (r + .5) / 3, .28); },
  "angleichen": m => [.9, .6, .3, 0].forEach((d, i) => m.z(.14 + i * .24, .5, .24, { d: d * 1.4, f: i === 3 ? m.ak : m.li })),
  "offen lassen": m => { m.l([.62, .12], [.12, .12]); m.l([.12, .12], [.12, .88]); m.l([.12, .88], [.88, .88]); m.l([.88, .88], [.88, .4]); m.z(.5, .52, .44); },
  "reisen lassen": m => { for (let i = 0; i < 16; i++) m.p(.08 + i * .055, .72 - .3 * Math.sin(i * .42), .011); m.z(.12, .82, .18, { a: .5 }); m.z(.5, .24, .22, { a: .75 }); m.z(.86, .72, .26, { f: m.ak }); },
  "erneuern": m => { m.z(.5, .5, .74, { a: .28, w: .2 }); m.z(.5, .5, .74, { f: m.ak, w: .07 }); },
  "umsiedeln": m => { m.k(.06, .3, .4, .4); m.r(.54, .3, .4, .4, m.li); m.z(.26, .5, .3, { a: .2 }); m.z(.74, .5, .3, { f: m.gr }); },
  "abgiessen": m => { m.r(.5, 0, .5, 1, m.li); m.z(.25, .5, .4); m.z(.75, .5, .4, { fx: -1, f: m.gr }); },
  "tauschen": m => { m.r(0, 0, .5, .5, m.li); m.r(.5, .5, .5, .5, m.li); reihen(2, (x, y, r, c) => m.z(x, y, .38, { f: r === c ? m.gr : m.li })); },
  "unterbrechen": m => { m.schnitt(0, 0, 1, .44, () => m.z(.5, .5, .78)); m.schnitt(0, .56, 1, .44, () => m.z(.5, .5, .78)); m.p(.5, .5, .022, m.ak); }
};
window.verbBild = (cv, verb, richtung) => {
  const b = cv.clientWidth || 72, d = Math.min(devicePixelRatio || 1, 2), g = cv.getContext("2d"), f = formen(), [gr, , li, ak] = FARBEN[FELD[richtung]] || FARBEN.ornament;
  cv.width = cv.height = Math.round(b * d); g.scale(b * d, b * d); g.fillStyle = gr; g.fillRect(0, 0, 1, 1); g.lineCap = g.lineJoin = "round";
  const m = { gr, li, ak,
    z(x, y, s, { d = 0, fx = 1, fy = 1, a = 1, f: farbe = li, w = .13, k = 0 } = {}) { g.save(); g.globalAlpha = a; g.strokeStyle = farbe; g.translate(x, y); g.rotate(d * Math.PI / 2); g.scale(s * fx, s * fy); g.translate(-.5, -.5); g.lineWidth = w; g.stroke(k ? f.kopien[k] : f.pfad); g.restore(); },
    l(a, z, farbe = li, w = .03) { g.strokeStyle = farbe; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...z); g.stroke(); },
    b(a, p, q, z) { g.strokeStyle = ak; g.lineWidth = .035; g.beginPath(); g.moveTo(...a); g.bezierCurveTo(...p, ...q, ...z); g.stroke(); },
    k(x, y, w, h, farbe = li) { g.strokeStyle = farbe; g.lineWidth = .03; g.strokeRect(x, y, w, h); },
    r(x, y, w, h, farbe) { g.fillStyle = farbe; g.fillRect(x, y, w, h); },
    p(x, y, r, farbe = li) { g.fillStyle = farbe; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); },
    schnitt(x, y, w, h, tu) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); tu(); g.restore(); },
    rund(x, y, r, tu) { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); tu(); g.restore(); },
    punkte: (n, s) => abtasten(Zeichen.form, n).map(([x, y]) => [.5 + (x - .5) * s, .5 + (y - .5) * s])
  };
  (BILD[verb] || BILD.wiederholen)(m);
};
window.verbBilder = Object.keys(BILD);
}
