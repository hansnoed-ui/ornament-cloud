const fs = require('fs'), vm = require('vm'); globalThis.__SCHARF = +process.argv[2] || .5; globalThis.__VIER = +process.argv[3] || 0; globalThis.__RAND = +process.argv[4] || 0; globalThis.__SW = +process.argv[5] || .42;
const code = fs.readFileSync('probe/licht.js', 'utf8') + '\n' + fs.readFileSync('probe/szenen.js', 'utf8') + '\n' + fs.readFileSync('ms_teil.js', 'utf8') + '\n;globalThis.MS = MS; globalThis.hash = hash;';
vm.runInThisContext(code);
const N = MS.NAMEN; let s = 99991; const z = () => hash(s++) * 2 - 1;
// Kreuztabelle der Durchschnitte
console.log('Durchschnitte untereinander:'); for (let a = 0; a < 5; a++) console.log(N[a].padEnd(9), MS.MU0.map(m => { let q = 0; for (let i = 0; i < 256; i++) q += m[i] * MS.MU0[a][i]; return q.toFixed(2); }).join(' '));
// neue Beispiele (andere Zufallsfolge), stärker verwackelt: Trefferquote und Werte
const V = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0, 0]); const eig = [[], [], [], [], []], zw = [[], [], [], [], []];
for (let c = 0; c < 5; c++) for (let k = 0; k < 400; k++) { const P = MS.form(c, z).map(Q => Q.map(p => [p[0] * (1 + z() * .2) + z() * .03, p[1] + z() * .03])); const W = MS.werte(MS.raster(P).x); let b = 0; for (let i = 1; i < 5; i++) if (W[i] > W[b]) b = i; V[c][W[b] >= MS.SCHWELLE ? b : 5]++; eig[c].push(W[c]); zw[c].push(Math.max(...W.filter((_, i) => i !== c))); }
const med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)], p5 = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length * .05)];
console.log('\nje 400 neue Beispiele → erkannt als [' + N.join(', ') + ', nichts]'); for (let c = 0; c < 5; c++) console.log(N[c].padEnd(9), V[c].join(' ').padEnd(22), 'eigener Wert Mitte', med(eig[c]).toFixed(2), 'untere 5 %', p5(eig[c]).toFixed(2), '| bester fremder Mitte', med(zw[c]).toFixed(2));
// Rauschen: n zufällige Punkte, wie oft sieht sie etwas?
for (const n of [6, 12, 24, 48]) { let ja = 0, mx = 0; for (let k = 0; k < 400; k++) { const x = new Float32Array(256); for (let i = 0; i < n; i++) x[Math.floor(hash(s++) * 256)] = 1; const W = MS.werte(x), m = Math.max(...W); mx = Math.max(mx, m); if (m >= MS.SCHWELLE) ja++; } console.log('Rauschen', n, 'Punkte: sieht etwas in', ja, 'von 400, höchster Wert', mx.toFixed(2)); }
// Störung: wie viele Punkte bis «nichts» oder «anderes», gezielt und zufällig, je Form
for (let c = 0; c < 5; c++) { const g = [], zf = []; for (let k = 0; k < 12; k++) { MS.striche = MS.form(c, z); MS.ruhe(); if (MS.sieht !== c) continue; let n = 0; while (MS.sieht === c && n < 120) { MS.gezielt(1); n++; } g.push(n); MS.ruhe(); n = 0; while (MS.sieht === c && n < 200) { MS.zufall(1); n++; } zf.push(n); }
  console.log(N[c].padEnd(9), 'gezielt Mitte', med(g), 'von', Math.min(...g), 'bis', Math.max(...g), '| zufällig Mitte', med(zf), 'von', Math.min(...zf), 'bis', Math.max(...zf)); }
MS.striche = []; MS.ruhe(); console.log('leer:', MS.sieht, MS.W.map(w => w.toFixed(2)).join(' '));

{ let s2 = 5; const z2 = () => hash(s2++) * 2 - 1; const X = [[[-1,-1],[1,1]],[[1,-1],[-1,1]]]; const W = MS.werte(MS.raster(X).x); console.log('liegendes Kreuz:', W.map(w => w.toFixed(2)).join(' ')); const Q = [[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]]]; console.log('Quadrat sauber:', MS.werte(MS.raster(Q).x).map(w => w.toFixed(2)).join(' ')); const R = [[[0,-1],[1,0],[0,1],[-1,0],[0,-1]]]; console.log('Raute:', MS.werte(MS.raster(R).x).map(w => w.toFixed(2)).join(' ')); }

// Schwelle: wie oft sieht sie in zufälligen Punkten etwas, wie oft verpasst sie eine echte Form?
{ let s3 = 777; const z3 = () => hash(s3++) * 2 - 1; const R = []; for (let k = 0; k < 600; k++) { const x = new Float32Array(256), n = 8 + (k % 5) * 8; for (let i = 0; i < n; i++) x[Math.floor(hash(s3++) * 256)] = 1; R.push(Math.max(...MS.werte(x))); }
  const E = []; for (let c = 0; c < 5; c++) for (let k = 0; k < 200; k++) { const W = MS.werte(MS.raster(MS.form(c, z3)).x); let b = 0; for (let i = 1; i < 5; i++) if (W[i] > W[b]) b = i; E.push(b === c ? W[c] : -1); }
  for (const sw of [.05, .1, .15, .2, .25, .3, .42, .6, .7, .8]) console.log('Schwelle', sw.toFixed(2), '| Rauschen als Form gesehen:', R.filter(v => v >= sw).length, 'von 600 | echte Form erkannt:', E.filter(v => v >= sw).length, 'von 1000'); }
