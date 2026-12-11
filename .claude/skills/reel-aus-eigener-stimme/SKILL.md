---
name: reel-aus-eigener-stimme
description: Animiertes Reel (4:5, 1080×1350, MP4) aus Christians eigener Stimmaufnahme (WAV, Musik schon darin) und seinem Text bauen, mit Untertiteln, Vorschau und Download-Seite.
---

# Reel aus eigener Stimme

So entstehen die Reels von Christian (ornament.cloud, Theorie-Seite): Er liefert eine fertig gemischte Tonspur mit seiner Stimme und den Text. Claude baut dazu eine gezeichnete, ruhige, reiche Animation im Browser (Canvas 2D), rendert sie Bild für Bild mit Playwright, legt den Originalton darunter und liefert MP4, Vorschau, Standbild, Download-Seite und eine kurze Theorie-Einführung.

Schreibe mit Christian Deutsch, Schweizer Rechtschreibung (ss, nie ß), kurz, er liest am Handy.

## 1. Was Christian liefert

- WAV (oft «NN_sprache_Titel_reel_sozial.wav», 44.1 oder 48 kHz, 24 bit, Stereo), 75–115 s. Musik (meist «Indien-Musik» mit Bordun) ist **schon darin**: Vorspiel ~0–4 s, Ausklang die letzten ~8 s, leise in den Absatzpausen. **Nichts hinzumischen**, Ton unverändert lassen.
- Den gesprochenen Text in der Nachricht (Deutsch, Englisch, Französisch, Italienisch, Chinesisch). Bei Italienisch kommt oft eine englische Übersetzung dazu → zweisprachige Untertitel.
- Der Titel wird meist nicht gesprochen, er steht am Schluss als Tafel.
- Aussprachefehler korrigiert Christian selbst in einem anderen Projekt (gemietete GPU) und lädt die WAV neu hoch; dann nur neu ausrichten und rendern.

## 2. Ablauf

1. Ton dekodieren, Stimmprofil, Pausen, Absätze finden (Skripte unten).
2. Satzzeiten bestimmen: Pausen + Silbenzählung (kein Transkript-Modell, Whisper/Hugging Face sind meist gesperrt). Ergebnis `cues.js`.
3. Merkmale für die Animation (`feat.json`: Lautheit, Stimme, Zischlaute, Bordun, Einsätze, 24 Bänder).
4. Bildidee: ein **roter Faden** (ein Gegenstand/Punkt in Rot, der durch alle Bilder wandert und jedes Mal leicht anders wiederkehrt) und je Absatz/Satzgruppe ein eigenes Bild. Kurz skizzieren, dann bauen (Christian will keine Rückfrage, wenn der Auftrag klar ist).
5. Szenen in `reel.js` als Funktion der Zeit `t` bauen, Standbilder prüfen, dann ganzes Video rendern.
6. Ausgaben erzeugen (Master, Vorschau, Standbild, Download-Fassung), Download-Seite als privates Artifact, Theorie-Einführung als .md.
7. Projektgedächtnis: pro Reel eine Notiz (Ton, Zeiten, Bildidee, Dateien, Rückmeldungen).

## 3. Gestaltung (Christians Massstab)

- **Satzzeiten mit Spracherkennung prüfen** (11.12.2026): Vor der Prüfseite jeden Abschnitt zwischen zwei Pausen lokal erkennen lassen und mit den Untertiteln vergleichen. In Reel 22 hielt die Ausrichtung eine lange Pause nach einem fremdsprachigen Wort (`[es: Reticulárea]`, 3,9 s) für den Absatzwechsel: Untertitel und Bilder liefen 40 s lang einen Satz zu früh, entdeckt erst nach dem Final. Werkzeug: `pip install sherpa-onnx`, Modell `sherpa-onnx-whisper-base.tar.bz2` aus den GitHub-Releases von k2-fsa/sherpa-onnx (Tag `asr-models`), `language='de'`. Die Aufnahme bleibt im Container; die Erkennung schreibt Namen falsch, die Satzfolge stimmt aber.
- **Stilvoll, kein Cartoon** (10.12.2026): keine Piktogramme (Auto mit Rädern, Handy, Schüssel mit Kartoffeln, Strichbäumchen). Personen-Szenen nehmen die Bilder von ornament.world (`world/bilder/bereich-N/<person>.js`, Christians Fundus: Stein, Ton, Tuch, Licht und Schatten auf warmem Dunkel). Die Brücke `welt.js` in diesem Ordner rechnet ein Weltbild Bild für Bild in einer eigenen Leinwand (360×300 bei D=3 wie am Handy) und legt es weich ins Reel: `index.html` lädt nach `base.js` die `basis.js` des Bereichs, die Personen-Skripte und `welt.js`; `BUILD` ruft `weltBauen(['gego', …])`, `SCENE` beginnt mit `weltGrund(ctx)` und zeichnet `welt(ctx, 'gego', t - start, alpha, y, massstab)`. Etiketten der Welt sind aus, das Reel setzt eigene Tafeln. Die Weltbilder laufen über ihre innere Uhr: Standbilder mit Sprüngen zeigen sie unfertig, erst der fortlaufende Film stimmt. Eigene Szenen (Einstieg, These, Schluss) im selben Ton bauen: modellierter Körper mit Verlauf, Korn und Bodenschatten (`LX.schatten()`, `LX.koerper()`) statt Umriss.
- **Reich und durchgehend bauen**: Material, Licht, Kamerafahrt, 3D-Andeutung, feine Gravurlinien. Ein karger Entwurf («Tisch in Aufsicht, Linien») wurde zurückgewiesen: «nochmals mit etwas mehr Aufwand». Lieber zu viel Sorgfalt als zu wenig.
- Kino-Schwarz `#070708`, Elfenbein `[241,232,214]`, Rot `[216,38,28]` (der rote Faden), Blau `[42,79,208]`/hell `[126,156,255]`, Gold `[222,178,104]`, Ocker, Indigo, Grau. Frankenthaler-Flecken (Ocker, Indigo, Krapp), Guilloche, Mäander, Rosetten, Goldlinien mit feinem Schein, Vignette, leichtes Korn.
- Schriften (selbst gehostet, aus npm `@fontsource`): Bodoni Moda (Titel, Jahreszahlen rot 120 px, Kursive für Glossen), Barlow Condensed (Untertitel, Versalien-Tags mit Sperrung), IBM Plex Mono 300 (kleine Etiketten), bei Handschrift La Belle Aurore, bei Chinesisch Noto Sans/Serif SC.
- Godard-Tafeln: Versalienwort weiss + französische Kursive in Blau darunter (z.B. «ZURECHNUNG / imputation»). Schlusstitel in Versalien + französische Glosse, darunter klein die Namen.
- Jahreszahl-Tafeln oben (rot, Bodoni 700), Personen nur andeuten, keine Porträts, keine Kopien von Werken: eigene Bildsprache, die das Verfahren zeigt.
- Untertitel unten mittig (Barlow 44–48 px, Schatten), zweisprachig: Original oben, Übersetzung kursiv hellblau darunter. Halten über Pausen < 0.6 s. Zeilen ausgewogen umbrechen; «|» im Cue erzwingt Umbruch.
- **Sensible Stellen still**: z.B. Auschwitz → kein Rot, keine Lager- oder Gewaltbilder, ein leeres Blatt mit Name und Lebensdaten in der Stille. Krankheit/Tod ebenso zurückhaltend.
- Kein Wort «Schleimpilz» (stattdessen «wachsendes Netz»).
- Ende: Ausblenden in Schwarz über die letzten ~1.3 s, Anfang aus Schwarz in 0.6 s.

## 4. Werkzeuge im Container

Python mit numpy, ffmpeg, Node mit Playwright/Chromium (vorinstalliert, nicht neu installieren). Arbeitsordner z.B. `/tmp/reel/`, Webseite in `/tmp/reel/web/`.

```bash
mkdir -p /tmp/reel/web && cd /tmp/reel
cp "<upload>" in.wav            # Original, wird unverändert gemuxt
ffprobe -hide_banner in.wav
ffmpeg -v error -y -i in.wav -f f32le -ac 1 -ar 22050 mono.raw
ffmpeg -v error -y -i in.wav -f f32le -ac 2 -ar 22050 st.raw
# Schriften
cd /tmp/reel && npm i @fontsource/bodoni-moda @fontsource/barlow-condensed @fontsource/ibm-plex-mono @fontsource/la-belle-aurore
ls node_modules/@fontsource/*/files/ | grep latin-   # passende woff2 nach web/ kopieren, z.B.:
# cp node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-400-normal.woff2 web/barlow-condensed-400.woff2
```

### vox.py – Stimmprofil (Musik liegt stereo, Stimme mittig)

Stimme = |Mitte| − 3·|Seite| im Sprachband 250–3500 Hz, 10 ms Raster. Viel sauberer als reine Lautheit.

```python
import numpy as np
x=np.fromfile('/tmp/reel/st.raw',dtype=np.float32).reshape(-1,2); sr=22050
M=(x[:,0]+x[:,1])/2; S=(x[:,0]-x[:,1])/2
n=1024; hop=sr//100; win=np.hanning(n); f=np.fft.rfftfreq(n,1/sr); band=(f>250)&(f<3500)
V=[]
for i in range(len(M)//hop):
  a=i*hop; m=M[a:a+n]; s=S[a:a+n]
  if len(m)<n: break
  Fm=np.abs(np.fft.rfft(m*win))[band]; Fs=np.abs(np.fft.rfft(s*win))[band]
  V.append(np.maximum(0,Fm-3*Fs).sum())
V=np.array(V); Vd=20*np.log10(V/np.percentile(V,95)+1e-6)
Vd=np.convolve(Vd,np.ones(5)/5,'same'); np.save('/tmp/reel/V.npy',Vd)
for s in range(0,len(Vd),50): print(f'{s/100:6.1f} v={Vd[s:s+50].mean():6.1f}')
```

Aus dem Ausdruck: Vorspiel-Ende, Absatzpausen (≥ 1.5 s), Ausklang-Beginn ablesen. Ist der Ton mono (Seite ≈ 0), statt dessen RMS in 50 ms mit Schwelle ~ −19.5 dB nehmen.

### align.py – Satzzeiten aus Pausen und Silben

Text in Absätze mit Start/Ende (aus vox.py) gliedern. Pro Satz Silben zählen, die stimmhafte Zeit proportional verteilen und mit den nahen Pausen vergleichen. Dann die Cues **von Hand** auf die Pausen setzen. Sprechtempo ~6 Silben/s (Chinesisch: Zeichen = Silben, ~5.5/s). Jahreszahlen als Wörter ausschreiben, Eigennamen nach Aussprache vereinfachen.

```python
import numpy as np, re
V=np.load('/tmp/reel/V.npy'); on=(V>-22).astype(float)
gaps=[];s=None
for i,v in enumerate(on):
  if not v and s is None: s=i
  if v and s is not None:
    if i-s>=12: gaps.append((s/100,i/100))
    s=None
NUM={'1969':'neunzehnhundertneunundsechzig'}          # je Sprache anpassen
def syl(t):
  for k,v in NUM.items(): t=t.replace(k,v)
  t=t.lower(); t=re.sub(r'(ei|ie|au|eu|äu|ai|ee|aa|oo)','a',t)   # Doppellaute (it: io|ia|ie|uo|ai|au …)
  return len(re.findall(r'[aeiouäöüyàèéìòù]+',t))
P=[(4.09,12.80,["Erster Satz.","Zweiter Satz."]),   # (Absatzbeginn, -ende, Sätze)
   ]
for a,b,cs in P:
  ss=[syl(c) for c in cs]; i0,i1=int(a*100),int(b*100); vt=on[i0:i1].sum()/100
  print(f'\n== {a}-{b} syl={sum(ss)} voiced={vt:.1f}s rate={sum(ss)/vt:.2f}')
  cum=np.cumsum(on[i0:i1])/100; c=0
  for txt,n in zip(cs,ss):
    c+=n; t=a+np.searchsorted(cum,c/sum(ss)*vt)/100
    near=[g for g in gaps if a<g[0]<b and abs(g[0]-t)<1.2]
    print(f'{n:3d} end~{t:6.2f} | '+' '.join(f'{g[0]:.2f}({g[1]-g[0]:.2f})' for g in near)+f' | {txt}')
```

`web/cues.js`:

```js
window.CUES = [
[4.08, 6.41, "Originalsatz.", "English line (optional)"],
// [start, ende, original, übersetzung]
];
```

Unsichere Grenzen in der Notiz festhalten; Christian meldet, wenn etwas springt.

### feat.py – Merkmale für die Animation (30 fps)

```python
import numpy as np, json
x=np.fromfile('/tmp/reel/mono.raw',dtype=np.float32); sr=22050
fps=30; N=int(len(x)/sr*fps)+1; n=2048
x=np.concatenate([np.zeros(n),x,np.zeros(n)])
win=np.hanning(n); f=np.fft.rfftfreq(n,1/sr); edges=np.geomspace(30,8000,25)
rows=[]; prev=None
for i in range(N):
  c=int(i/fps*sr)+n; seg=x[c-n//2:c+n//2]*win; S=np.abs(np.fft.rfft(seg))
  b=lambda a,z: S[(f>=a)&(f<z)].sum()
  fl=0 if prev is None else np.maximum(0,S-prev).sum(); prev=S
  bands=[S[(f>=edges[k])&(f<edges[k+1])].mean() for k in range(24)]
  rows.append([np.sqrt((seg**2).mean()),b(20,170),b(180,3000),b(3000,9000),fl]+bands)
A=np.array(rows)
norm=lambda v,p=98: np.clip(v/(np.percentile(v,p)+1e-9),0,1.5)
out={'fps':fps,'n':N,'rms':norm(A[:,0]).round(4).tolist(),'drone':norm(A[:,1]).round(4).tolist(),
     'voice':norm(A[:,2]).round(4).tolist(),'sib':norm(A[:,3]).round(4).tolist()}
fl=np.clip(A[:,4]/np.percentile(A[:,4],99),0,1.5); out['flux']=fl.round(4).tolist()
B=np.log1p(A[:,5:]/np.percentile(A[:,5:],95,axis=0)*5)/np.log1p(5); out['bands']=np.clip(B,0,1.5).round(3).tolist()
out['onsets']=[i for i in range(1,N-1) if fl[i]>fl[i-1] and fl[i]>=fl[i+1] and fl[i]>0.45]
json.dump(out,open('/tmp/reel/web/feat.json','w'))
```

### web/index.html

```html
<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
@font-face{font-family:"Bodoni Moda";src:url("bodoni-moda.woff2") format("woff2");font-weight:400 900}
@font-face{font-family:"Bodoni Moda";src:url("bodoni-moda-kursiv.woff2") format("woff2");font-weight:400 900;font-style:italic}
@font-face{font-family:"Barlow Condensed";src:url("barlow-condensed-400.woff2") format("woff2");font-weight:400}
@font-face{font-family:"Plex Mono";src:url("plex-mono-300.woff2") format("woff2");font-weight:300}
html,body{margin:0;background:#070708} canvas{display:block}
</style></head><body>
<canvas id="out" width="1080" height="1350"></canvas>
<script src="cues.js"></script><script src="base.js"></script><script src="reel.js"></script>
</body></html>
```

### base.js – Grundbausteine (gekürzt, nach Bedarf erweitern)

```js
'use strict';
const W = 1080, H = 1350, DUR = 109.5;                 // DUR = Tonlänge
const out = document.getElementById('out'), o = out.getContext('2d');
const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const win = (t, a, b, fi = 0.5, fo = 0.5) => sstep(a, a + fi, t) * (1 - sstep(b - fo, b, t)); // Szenenfenster
const IVORY = [241,232,214], ROUGE = [216,38,28], BLEU = [42,79,208], BLEU_L = [126,156,255], OR = [222,178,104], INDIGO = [44,52,120], GRIS = [150,146,138];
const rgba = (c, a) => `rgba(${c[0]|0},${c[1]|0},${c[2]|0},${clamp(a)})`;
const spaced = (ctx, px) => { if (ctx.letterSpacing !== undefined) ctx.letterSpacing = px + 'px'; };
let F = null, vign, grains = [];
// Polylinie, die sich zeichnet: poly(pts) → {pts,L,total}; tracePart(ctx,P,p) zeichnet Anteil p
function poly(pts, closed = false) { if (closed) pts = pts.concat([pts[0]]); const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i-1] + Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1])); return { pts, L, total: L[L.length-1] }; }
function tracePart(ctx, P, p) { if (p <= 0) return false; const e = p * P.total, pts = P.pts, L = P.L; ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) { if (L[i] <= e) ctx.lineTo(pts[i][0], pts[i][1]); else { const u = (e - L[i-1]) / ((L[i]-L[i-1]) || 1); ctx.lineTo(mix(pts[i-1][0], pts[i][0], u), mix(pts[i-1][1], pts[i][1], u)); break; } } return true; }
function goldStroke(ctx, pathFn, a, lw = 1.6, col = OR, glow = 0.18) { if (a <= 0.004) return; ctx.save(); ctx.beginPath(); pathFn(ctx);
  ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rgba(col, a * glow); ctx.lineWidth = lw * 5; ctx.stroke();
  ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = rgba(col, a); ctx.lineWidth = lw; ctx.stroke(); ctx.restore(); }
function yearCard(ctx, t, a, b, year, cap, capFr) { const al = win(t, a, b, 0.6, 0.9); if (al <= 0) return; ctx.save(); ctx.globalAlpha = al; ctx.textAlign = 'center';
  ctx.fillStyle = rgba(ROUGE, 1); ctx.font = '700 120px "Bodoni Moda"'; spaced(ctx, 2); ctx.fillText(year, W/2, 160);
  ctx.fillStyle = rgba(IVORY, .9); ctx.font = '400 32px "Barlow Condensed"'; spaced(ctx, 9); ctx.fillText(cap, W/2, 218);
  if (capFr) { ctx.fillStyle = rgba(BLEU_L, .95); ctx.font = 'italic 400 42px "Bodoni Moda"'; spaced(ctx, 0); ctx.fillText(capFr, W/2, 270); } ctx.restore(); }
function tag(ctx, x, y, cap, fr, a) { if (a <= 0.004) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
  ctx.fillStyle = rgba(IVORY, .88); ctx.font = '400 28px "Barlow Condensed"'; spaced(ctx, 8); ctx.fillText(cap, x, y);
  if (fr) { ctx.fillStyle = rgba(BLEU_L, .95); ctx.font = 'italic 400 36px "Bodoni Moda"'; spaced(ctx, 0); ctx.fillText(fr, x, y + 42); } ctx.restore(); }
function buildStatic() { vign = mk(); const v = vign.getContext('2d'); const g = v.createRadialGradient(W/2, H*.47, H*.2, W/2, H*.5, H*.72);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.8)'); v.fillStyle = g; v.fillRect(0, 0, W, H);
  for (let k = 0; k < 3; k++) { const c = mk(), x = c.getContext('2d'), id = x.createImageData(W, H), r = rng(77 + k);
    for (let i = 0; i < id.data.length; i += 4) { const n = (r()+r()+r())/3*255; id.data[i] = id.data[i+1] = id.data[i+2] = n; id.data[i+3] = 255; } x.putImageData(id, 0, 0); grains.push(c); } }
function wrap(ctx, txt, maxW) { const parts = txt.split('|').map(s => s.trim()); if (parts.length > 1) return parts;
  const ws = txt.split(' '), lines = []; let cur = ''; for (const w of ws) { const tr = cur ? cur + ' ' + w : w; if (ctx.measureText(tr).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tr; } if (cur) lines.push(cur);
  if (lines.length === 2) { let best = null; for (let k = 1; k < ws.length; k++) { const a = ws.slice(0, k).join(' '), b = ws.slice(k).join(' '), wa = ctx.measureText(a).width, wb = ctx.measureText(b).width;
    if (wa <= maxW && wb <= maxW && (!best || Math.abs(wa - wb) < best[0])) best = [Math.abs(wa - wb), [a, b]]; } if (best) return best[1]; } return lines; }
function drawSubs(ctx, t) { const C = window.CUES;
  for (let k = 0; k < C.length; k++) { const [a, b0, l1, l2] = C[k]; let b = b0;
    if (k + 1 < C.length) { const na = C[k+1][0]; b = na - b0 < 0.6 ? na - 0.1 : Math.min(b0 + 0.25, na - 0.3); }
    const al = sstep(a - 0.08, a + 0.1, t) * (1 - sstep(b - 0.1, b + 0.04, t)); if (al <= 0) continue;
    ctx.save(); ctx.globalAlpha = al; ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 16;
    ctx.font = '400 44px "Barlow Condensed"'; spaced(ctx, 0.8); const L1 = wrap(ctx, l1, 940);
    ctx.font = 'italic 400 33px "Bodoni Moda"'; spaced(ctx, 0); const L2 = l2 ? wrap(ctx, l2, 920) : [];
    let y = 1296 - (L1.length * 52 + (L2.length ? 12 + L2.length * 40 : 0)) + 40;
    ctx.font = '400 44px "Barlow Condensed"'; spaced(ctx, 0.8); ctx.fillStyle = 'rgba(244,238,226,0.97)'; L1.forEach(l => { ctx.fillText(l, W/2, y); y += 52; });
    y += 4; ctx.font = 'italic 400 33px "Bodoni Moda"'; spaced(ctx, 0); ctx.fillStyle = 'rgba(170,190,250,0.92)'; L2.forEach(l => { ctx.fillText(l, W/2, y); y += 40; });
    ctx.restore(); } }
```

### reel.js – Gerüst der Szenen

```js
window.renderFrame = i => {
  const t = i / F.fps, v = F.voice[i] || 0;
  o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1;
  o.fillStyle = '#070708'; o.fillRect(0, 0, W, H);
  // ===== 1: Vorspiel + erster Absatz (0–12.8) =====
  { const a = win(t, 0, 13.4, 0.8, 0.8); if (a > 0) { /* Bild 1, Kamera: mix(..., sstep(a0,a1,t)) */ } }
  // ===== 2 … n: je Absatz/Satzgruppe ein Bild, Übergänge überlappen ~0.6 s =====
  yearCard(o, t, 15.2, 19.0, '1896', 'HENRI BERGSON', 'matière et mémoire');
  // ===== Schluss: Titel + Namen =====
  o.drawImage(vign, 0, 0); drawSubs(o, t);
  o.globalAlpha = 0.05; o.drawImage(grains[i % 3], 0, 0); o.globalAlpha = 1;
  const fade = sstep(0, 0.6, t) * (1 - sstep(DUR - 1.3, DUR, t));
  if (fade < 1) { o.fillStyle = `rgba(7,7,8,${1 - fade})`; o.fillRect(0, 0, W, H); }
};
window.ready = (async () => {
  F = await (await fetch('feat.json')).json();
  await document.fonts.load('700 96px "Bodoni Moda"'); await document.fonts.load('italic 400 76px "Bodoni Moda"');
  await document.fonts.load('400 30px "Barlow Condensed"'); await document.fonts.load('300 13px "Plex Mono"');
  buildStatic(); /* teure Dinge (Flecken, Sprites, 3D-Geometrie) einmal vorberechnen */
  return Math.min(F.n, Math.round(DUR * F.fps));
})();
```

Regeln für die Szenen: alles deterministisch (nur `rng(seed)`, nie `Math.random`), alles aus `t` berechnen (kein Zustand von Bild zu Bild), Stimme/Bordun aus `F` für feine Reaktion (Atmen, Funken bei Zischlauten, Ringe bei Einsätzen). Teure Bilder (Flecken, Haufen aus Tausenden Sprites, Gouachen) in `build*()` vorberechnen.

### render.js – Bilder rendern, Ton muxen

```js
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs');
const [,, mode, outPath, ...rest] = process.argv;           // mode: stills|video
(async () => {
  const b = await chromium.launch({ args: ['--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  p.on('console', m => console.log('page:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://127.0.0.1:8765/index.html');
  const n = await p.evaluate(() => window.ready);
  const frames = mode === 'video' ? [...Array(n).keys()] : rest.map(Number);
  let ff;
  if (mode === 'video') ff = spawn('ffmpeg', ['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-i','/tmp/reel/in.wav',
    '-c:v','libx264','-preset','slow','-crf','21','-pix_fmt','yuv420p','-profile:v','high','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart', outPath], { stdio: ['pipe','inherit','inherit'] });
  const t0 = Date.now();
  for (const i of frames) {
    const url = await p.evaluate(i => { window.renderFrame(i); return document.getElementById('out').toDataURL('image/jpeg', 0.96); }, i);
    const buf = Buffer.from(url.split(',')[1], 'base64');
    if (ff) { if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    else fs.writeFileSync(`${outPath}/f${String(i).padStart(4, '0')}.jpg`, buf);
    if (i % 150 === 0) console.log(i, ((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
  if (ff) { ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
  await b.close();
})();
```

```bash
cd /tmp/reel/web && python3 -m http.server 8765 --bind 127.0.0.1 &   # im Hintergrund
mkdir -p /tmp/reel/stills && node /tmp/reel/render.js stills /tmp/reel/stills 120 450 900 1800 2700
# Standbilder selbst ansehen (Read-Werkzeug), Fehler beheben, dann:
node /tmp/reel/render.js video /tmp/reel/titel-4x5.mp4      # 2–7 min
```

Vor dem Liefern mehrere Standbilder pro Szene prüfen: keine groben Kanten, keine Rasterartefakte, Untertitel lesbar und nicht über wichtigen Bildteilen, Rot nur für den Faden.

## 5. Ausgaben

```bash
T=titel-4x5; D=/mnt/project-files/reel
cp /tmp/reel/$T.mp4 $D/$T.mp4                                                    # Master (CRF 21, AAC 256k)
ffmpeg -v error -y -ss 30 -i $D/$T.mp4 -frames:v 1 -q:v 2 $D/$T-standbild.jpg     # Standbild aus starker Szene
# Vorschau fürs Handy, ~2.5 MB: 540 px, Bild knapp, Ton gut (48k AAC war Christian zu schlecht)
ffmpeg -v error -y -i $D/$T.mp4 -vf scale=540:-2 -c:v libx264 -b:v 95k -preset slow -c:a aac -b:a 128k -movflags +faststart $D/$T-vorschau.mp4
# Download-Fassung unter 30 MB (Artifact-Grenze 32 MiB): 1080×1350, 2-Pass
mkdir -p $D/$T-seite && cd /tmp/reel
ffmpeg -v error -y -i $D/$T.mp4 -c:v libx264 -b:v 2200k -preset slow -pass 1 -an -f mp4 /dev/null
ffmpeg -v error -y -i $D/$T.mp4 -c:v libx264 -b:v 2200k -preset slow -pass 2 -c:a aac -b:a 192k -movflags +faststart $D/$T-seite/$T.mp4
cp $D/$T-standbild.jpg $D/$T-seite/$T.jpg
```

Bitrate senken, wenn die Datei bei langen Reels über 30 MB kommt (z.B. 1900k bei 115 s).

### Download-Seite (privates Artifact)

Christian kann grosse MP4 in der App am Handy nicht herunterladen. Darum pro Reel eine private Artifact-Seite mit Video und Knopf «Herunterladen» (Fähigkeit `downloads`). Vorher `guide` (Thema pages) und `describe_capabilities` lesen, dann mit `publish_files` die drei Dateien hochladen (index.html, MP4, JPG).

```html
<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>TITEL</title>
<style>:root{color-scheme:dark;--g:#070708;--t:#f1eee6;--l:#8f8b82;--r:#d8261c}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--g);color:var(--t);font:16px/1.5 system-ui,sans-serif;padding:24px max(16px,4vw) 40px}
main{max-width:620px;margin:0 auto;display:grid;gap:16px}.m{font-size:13px;color:var(--r);letter-spacing:.06em}
h1{font:700 clamp(28px,7vw,42px)/1.05 Georgia,serif;margin:0}.u{font:italic 18px Georgia,serif;color:#aabef8;margin:0}
video{width:100%;aspect-ratio:4/5;background:#000;display:block}.z{display:flex;gap:14px;align-items:center;flex-wrap:wrap}
button{font:600 16px system-ui,sans-serif;color:var(--g);background:var(--t);border:0;border-radius:999px;padding:12px 22px;min-height:44px;cursor:pointer}
button:focus-visible{outline:2px solid var(--r);outline-offset:2px}button[disabled]{opacity:.5}.s{color:var(--l);font-size:14px}</style></head><body>
<main><span class="m">Reel · 4:5 · DAUER</span><h1>TITEL</h1><p class="u">glosse</p>
<video controls playsinline preload="metadata" poster="DATEI.jpg" src="DATEI.mp4"></video>
<div class="z"><button type="button" id="b">Herunterladen</button><span class="s" id="s">MP4, 1080×1350, mit Ton, GRÖSSE MB</span></div></main>
<script>{const b=document.getElementById('b'),s=document.getElementById('s'),f='DATEI.mp4';let d=null;
(async()=>{try{d=window.claude?await window.claude.use('downloads'):null}catch(e){d=null}if(!d){b.hidden=true;s.textContent='Herunterladen geht in dieser Ansicht nicht; der Film läuft oben.'}})();
b.addEventListener('click',async()=>{if(!d)return;b.disabled=true;s.textContent='Wird geladen …';
try{const r=await fetch(f);if(!r.ok)throw new Error('Datei nicht erreichbar');await d.save({filename:f,data:await r.blob()});s.textContent='Gespeichert: '+f}
catch(e){s.textContent=e&&e.code==='declined'?'Abgebrochen.':'Herunterladen hat nicht geklappt'+(e&&e.message?': '+e.message:'.')}finally{b.disabled=false}});}</script>
</body></html>
```

### Theorie-Einführung

Pro Reel eine kurze deutsche Einführung (ein Absatz, worum es geht, welche Werke, welche These) und eine Liste «Verweise» mit vollständigen Quellen (Autor, Titel, Ort, Verlag, Jahr; Werke mit Jahr und Sammlung). Datei `<titel>-theorie.md` neben dem Reel.

## 6. Weitere Fassungen

- Andere Sprache mit gleichem Bild: neue WAV ausrichten, dann Zeitabbildung `TMAP` (stückweise linear, Anker an den Satzanfängen: neue Zeit → Bildzeit der Erstfassung), `renderFrame` mit `tb = TMAP(t)` rechnen; Tafeln übersetzen, französische Glossen bleiben.
- Chinesisch: Noto Sans SC / Noto Serif SC (fontsource, deren CSS einbinden), Umbrüche mit «|».
- Hochformat 9:16 (1080×1920) nur auf Wunsch; Standard ist 4:5.

## 7. Liefern

1. Kurze Nachricht: was das Bild erzählt (2–3 Sätze, roter Faden), Hinweis auf unsichere Untertitelzeiten.
2. Anhängen: Vorschau-MP4 und Standbild (die volle Datei ist am Handy zu gross), Link zur Download-Seite.
3. Notiz im Projektgedächtnis anlegen (Ton, Pausen, Zeiten, Bildidee je Szene, Dateien, Quelle, Rückmeldungen).
4. Quellcode (reel.js, base.js, cues.js, feat.py, align.py, render.js, index.html; ohne Schriften) in einen Ordner `quelle-<kürzel>/` neben die Videos legen, damit spätere Fassungen darauf aufbauen.
