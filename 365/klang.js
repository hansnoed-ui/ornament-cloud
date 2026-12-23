/* Klang: Das Zeichen wird auf aufgenommenen Instrumenten gespielt.
   Jeder Ton ist eine echte Aufnahme (Ordner klang/): Konzertflügel in zwei Anschlagstärken. Nachweise stehen auf der Seite «Haltung».
   Aufnahmen je Instrument: Tonhöhe (MIDI), Stärke (0 leise, 1 kräftig), Verstimmung der Aufnahme in Cent, Datei */
const AUFNAHMEN = {
  fluegel: [[39,0,-4,"Ds2l"],[42,0,-5,"Fs2l"],[45,0,-1,"A2l"],[48,0,-2,"C3l"],[51,0,-1,"Ds3l"],[54,0,-4,"Fs3l"],[57,0,0,"A3l"],[60,0,1,"C4l"],[63,0,1,"Ds4l"],[66,0,0,"Fs4l"],[69,0,5,"A4l"],[72,0,8,"C5l"],[75,0,5,"Ds5l"],[78,0,5,"Fs5l"],[81,0,8,"A5l"],[39,1,-5,"Ds2s"],[42,1,-5,"Fs2s"],[45,1,-1,"A2s"],[48,1,-2,"C3s"],[51,1,-2,"Ds3s"],[54,1,-4,"Fs3s"],[57,1,0,"A3s"],[60,1,1,"C4s"],[63,1,1,"Ds4s"],[66,1,0,"Fs4s"],[69,1,5,"A4s"],[72,1,8,"C5s"],[75,1,5,"Ds5s"],[78,1,5,"Fs5s"],[81,1,8,"A5s"]]
};
const INSTRUMENTE = { fluegel: "Flügel" };
/* Fünf Töne auf G, tief unten im Bild, hoch oben: G A H D E */
const LEITER = [55, 57, 59, 62, 64, 67, 69, 71, 74, 76, 79, 81];
/* Tiefe Begleitung, je Runde eine andere: G, E, C und zum Schluss wieder G */
const BASS = [[43, 50], [40, 47], [48, 55], [43, 50]];

/* Aus der Linie wird eine Melodie: Töne stehen dort, wo sie beginnt, wendet und endet. Lange Wege ergeben lange Töne. */
function melodie(form) {
  const p = abtasten(form, 48).map(q => Math.max(0, Math.min(1, 1 - q[1]))), n = p.length; if (n < 4) return [{ u: 0, h: p[0] ?? .5 }, { u: .5, h: p[n - 1] ?? .5 }];
  const g = p.map((_, i) => (p[Math.max(0, i - 1)] + p[i] * 2 + p[Math.min(n - 1, i + 1)]) / 4); let e = [0];
  for (let i = 1; i < n - 1; i++) if ((g[i] - g[i - 1]) * (g[i + 1] - g[i]) <= 0 && g[i - 1] !== g[i]) e.push(i); e.push(n - 1);
  /* kleine Zitterer weglassen */
  for (let weg = true; weg && e.length > 2;) { weg = false; let k = -1, m = e.length > 7 ? 9 : .11; for (let j = 1; j < e.length - 1; j++) { const d = Math.min(Math.abs(g[e[j]] - g[e[j - 1]]), Math.abs(g[e[j]] - g[e[j + 1]])); if (d < m) { m = d; k = j; } } if (k > 0) { e.splice(k, 1); weg = true; } }
  /* wenige Wendepunkte: die längsten Wege unterteilen */
  while (e.length < 5) { let k = 1; for (let j = 2; j < e.length; j++) if (e[j] - e[j - 1] > e[k] - e[k - 1]) k = j; if (e[k] - e[k - 1] < 4) break; e.splice(k, 0, Math.round(e[k - 1] + (e[k] - e[k - 1]) * .45)); }
  /* Eine fast gerade Linie soll trotzdem singen: kleine Höhenunterschiede werden gespreizt */
  const w = e.map(i => g[i]), lo = Math.min(...w), hi = Math.max(...w), mal = hi - lo > .01 ? Math.max(1, .45 / (hi - lo)) : 1, mitte = (lo + hi) / 2, ort = Math.max(.23, Math.min(.77, mitte));
  return e.map(i => ({ u: i / n, h: mal > 1 ? ort + (g[i] - mitte) * mal : g[i] }));
}

const Klang = {
  an: true, ctx: null, uhren: [], geladen: new Map(), lauf: 0, instrument: "fluegel",
  bereit() {
    if (!this.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; this.aufbau(new C()); }
    this.ctx.resume?.(); this.laden(); return true;
  },
  aufbau(c) {
    /* Kein künstlicher Nachhall: Der Raum steckt schon in den Aufnahmen. Der Begrenzer fängt nur Spitzen ab. */
    this.ctx = c; this.geladen.clear(); this.aus = c.createGain(); this.aus.gain.value = .95; const ende = c.createDynamicsCompressor(); ende.threshold.value = -6; ende.knee.value = 6; ende.ratio.value = 6; ende.attack.value = .005; ende.release.value = .25; this.aus.connect(ende); ende.connect(c.destination);
  },
  /* Zuerst die leisen Aufnahmen, dann ist das Instrument spielbar; die kräftigen kommen nach */
  laden(name = this.instrument) {
    let g = this.geladen.get(name); if (g) return g.da;
    g = { toene: [] }; this.geladen.set(name, g);
    const hole = async ([m, st, cent, datei]) => { const r = await fetch(`klang/${name}-${datei}.mp3`); if (!r.ok) throw new Error(datei); const b = await this.ctx.decodeAudioData(await r.arrayBuffer()); g.toene.push({ m, st, cent, b }); };
    g.da = Promise.all(AUFNAHMEN[name].filter(a => !a[1]).map(hole)).then(() => { Promise.all(AUFNAHMEN[name].filter(a => a[1]).map(hole)).catch(() => {}); return true; });
    g.da.catch(() => { if (this.geladen.get(name) === g) this.geladen.delete(name); }); return g.da;
  },
  /* laut 0 bis 1. Die nächstgelegene Aufnahme wird um höchstens zwei Halbtöne verschoben. */
  spiele(m, wann, laut = .5, { pan = 0, dauer = 0, ziel = this.aus } = {}) {
    const toene = this.geladen.get(this.instrument)?.toene || [], stark = laut > .56 && toene.some(t => t.st), a = toene.filter(t => t.st === (stark ? 1 : 0)).sort((x, y) => Math.abs(x.m - m) - Math.abs(y.m - m))[0]; if (!a) return;
    const c = this.ctx, q = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner?.(); q.buffer = a.b; q.playbackRate.value = 2 ** ((m - a.m - a.cent / 100) / 12);
    g.gain.value = (stark ? .3 + laut * .75 : .2 + laut * 1.1) * .8; if (dauer) g.gain.setTargetAtTime(0, wann + dauer, .16);
    q.connect(g); if (p) { p.pan.value = pan; g.connect(p); p.connect(ziel); } else g.connect(ziel); q.start(wann);
  },
  leiter(h) { return LEITER[Math.round(Math.max(0, Math.min(1, h)) * (LEITER.length - 1))]; },
  ton(h, x) {
    if (!this.an || !this.bereit()) return; const t = performance.now();
    this.laden().then(() => { if (performance.now() - t < 500) this.spiele(this.leiter(h), this.ctx.currentTime + .005, .42 + Math.random() * .1, { pan: x * .5 - .25 }); }).catch(() => {});
  },
  halt() { this.lauf++; this.uhren.forEach(clearTimeout); this.uhren = []; if (this.gruppe) { const g = this.gruppe; g.gain.setTargetAtTime(0, this.ctx.currentTime, .12); setTimeout(() => g.disconnect(), 1200); this.gruppe = null; } const f = this.fertig; this.fertig = null; f?.(); },
  /* Zeichen vorspielen. Die Züge verändern auch, was man hört. */
  lied(zuege, stoff, fertig) {
    this.halt(); if (!this.bereit()) return false; this.fertig = fertig; const lauf = this.lauf;
    this.laden().then(() => { if (lauf === this.lauf) this.vorspielen(zuege, stoff); }).catch(() => { if (lauf === this.lauf) this.halt(); }); return true;
  },
  vorspielen(zuege, stoff) {
    const c = this.ctx, ziel = this.gruppe = c.createGain(), hat = z => zuege.includes(z), motiv = melodie(Zeichen.form), n = motiv.length, spitze = motiv.reduce((b, x, i) => x.h > motiv[b].h ? i : b, 0), runden = hat("Lösen") ? 2 : 3; ziel.connect(this.aus);
    const zufall = s => (Math.random() + Math.random() - 1) * s, zeig = (u, w) => { if (stoff) this.uhren.push(setTimeout(() => stoff.spalteAn(Math.min(stoff.spalten - 1, Math.floor(u * stoff.spalten))), Math.max(0, w - c.currentTime) * 1000)); };
    let t = c.currentTime + .12, frei = 0;
    const bass = (k, w, laut) => BASS[k].forEach((m, i) => { if (this.instrument === "gitarre" && m < 40) m += 12; this.spiele(m, w + i * (.05 + Math.random() * .03), laut * (i ? .82 : 1), { pan: -.15, ziel }); });
    for (let q = 0; q < runden; q++) {
      const schluss = q === runden - 1, werk = .44 + zufall(.02); let vor = -1;
      if (!hat("Lösen") || !q) bass(schluss && q ? 2 : q, t, .4);
      for (let i = 0; i < n; i++) {
        const x = motiv[i], naechst = i < n - 1 ? motiv[i + 1].u : 1, weg = Math.max(.6, Math.min(2.6, (naechst - x.u) * n * 1.05)), wann = Math.max(c.currentTime + .01, t + zufall(.018)); let h = x.h, m = LEITER.indexOf(this.leiter(h * .82 + .04)), da = true;
        if (hat("Lösen")) da = q ? i >= n - 2 : i < 2;
        if (hat("Abweichen") && q === 1 && i === Math.floor(n / 2)) m += h > .5 ? -3 : 3;
        if (hat("Weitergeben")) m += q;
        if (hat("Rahmen und wiederkehren") && i && i < n - 1) da = false;
        if (schluss && i === n - 1) m = m > 7 ? 10 : m > 3 ? 5 : 0; /* zuletzt heim auf G */
        const ton = LEITER[Math.max(0, Math.min(LEITER.length - 1, m))];
        /* Bogen: zum höchsten Ton wird es kräftiger und etwas rascher, danach nimmt es ab */
        const bogen = 1 - Math.abs(i - spitze) / Math.max(1, n - 1), laut = Math.min(.8, .34 + bogen * .24 + (q === 1 ? .06 : schluss ? -.04 : 0) + zufall(.04)), dehnen = 1.12 - bogen * .16 + (schluss ? i / n * .4 : 0) + zufall(.05);
        if (da) {
          if (ton !== vor || weg > 1.1) this.spiele(ton, wann + (i ? 0 : .09), laut, { pan: x.u * .3 - .1, ziel }); vor = ton; zeig(x.u, wann);
          if (hat("Übersetzen") && i % 2 === 0) this.spiele(ton + 12 > 81 ? ton - 12 : ton + 12, wann + werk * .5, laut * .55, { pan: .2, ziel });
        }
        if (hat("Verkörpern") && i) this.spiele(43, wann + .02, i % 2 ? .22 : .4, { dauer: .5, pan: -.1, ziel });
        t += werk * weg * dehnen * (da ? 1 : hat("Rahmen und wiederkehren") ? .55 : .3);
      }
      t += schluss ? 0 : .75 + Math.random() * .2; /* Atem holen */
    }
    bass(3, t + .15, .34); this.spiele(59, t + .33, .3, { ziel }); this.spiele(67, t + .46, .28, { pan: .1, ziel }); frei = t - c.currentTime + 2.6;
    this.uhren.push(setTimeout(() => { const f = this.fertig; this.fertig = null; f?.(); }, frei * 1000));
  }
};
