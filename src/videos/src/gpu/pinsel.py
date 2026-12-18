# Pinselsimulation aus malen.py: Vorlage, Striche, Reihenfolge, Leinwand (FARBE, HOEHE) und setzen()
# Erwartet QUELLE vom Aufrufer.
# Malen als Zeit – das Bild entsteht Strich um Strich neu, pastos, im Streiflicht; die Kamera folgt dem Pinsel.
# python malen.py QUELLE AUSGABEORDNER [--probe t1,t2,…]
import sys, os, math, numpy as np
from PIL import Image
from scipy import ndimage as nd

rng = np.random.default_rng(7)
# ---------- Vorlage ----------
im = Image.open(QUELLE).convert('RGB').crop((232, 234, 879, 1138))         # das Bild ohne Passepartout
SC = 2.8; CW, CH = int(im.width * SC), int(im.height * SC)                  # Leinwand in Pixeln
T = np.asarray(im.resize((CW, CH), Image.BICUBIC)).astype(np.float32) / 255
LUM = T @ np.array([.3, .59, .11], np.float32)
# Richtung der Striche: senkrecht zum Gradienten, aus dem Strukturtensor
g = nd.gaussian_filter(LUM, 3); gy, gx = np.gradient(g)
def richtung(sig):
    jxx, jxy, jyy = nd.gaussian_filter(gx * gx, sig), nd.gaussian_filter(gx * gy, sig), nd.gaussian_filter(gy * gy, sig)
    th = .5 * np.arctan2(2 * jxy, jxx - jyy) + np.pi / 2
    koh = np.sqrt((jxx - jyy) ** 2 + 4 * jxy ** 2) / (jxx + jyy + 1e-6)
    return th.astype(np.float32), koh.astype(np.float32)
# ---------- Striche erzeugen ----------
SCHICHTEN = [(54, 26, .0), (28, 16, .035), (14, 10, .05), (7, 7, .06), (4, 4, .085)]        # Halbbreite R, Rasterabstand-Faktor, Schwelle
striche = []; vorher = None
for lage, (R, _, schw) in enumerate(SCHICHTEN):
    ref = np.stack([nd.gaussian_filter(T[..., c], R * .35) for c in range(3)], -1)
    th, koh = richtung(R * .8)
    sp = R * 1.1
    for y0 in np.arange(sp / 2, CH, sp):
        for x0 in np.arange(sp / 2, CW, sp):
            x, y = x0 + rng.uniform(-sp / 2, sp / 2), y0 + rng.uniform(-sp / 2, sp / 2); xi, yi = int(min(CW - 1, x)), int(min(CH - 1, y))
            if vorher is not None:
                y1, y2, x1, x2 = max(0, yi - int(sp)), min(CH, yi + int(sp)), max(0, xi - int(sp)), min(CW, xi + int(sp))
                if np.abs(ref[y1:y2, x1:x2] - vorher[y1:y2, x1:x2]).mean() < schw: continue
            c = ref[yi, xi].copy(); pts = [(x, y)]
            for sgn in (1, -1):                                                # in beide Richtungen dem Feld folgen
                px, py, a_prev = x, y, None; L = 0; maxL = R * rng.uniform(3.5, 7.5) / 2
                while L < maxL:
                    ix, iy = int(min(CW - 1, max(0, px))), int(min(CH - 1, max(0, py)))
                    a = th[iy, ix] if koh[iy, ix] > .12 else 1.35 + .25 * math.sin(py * .004 + px * .003)
                    dx, dy = math.cos(a), math.sin(a)
                    if a_prev is not None and dx * a_prev[0] + dy * a_prev[1] < 0: dx, dy = -dx, -dy
                    if a_prev is None and sgn < 0: dx, dy = -dx, -dy
                    a_prev = (dx, dy); px += dx * R * .45 * sgn ** 0 ; py += dy * R * .45
                    if not (0 <= px < CW and 0 <= py < CH): break
                    if np.abs(ref[int(py), int(px)] - c).sum() > .32: break
                    (pts.append if sgn > 0 else (lambda p: pts.insert(0, p)))((px, py)); L += R * .45
            striche.append({'lage': lage, 'R': R * rng.uniform(.85, 1.15), 'pts': np.array(pts, np.float32), 'c': np.clip(c * rng.uniform(.95, 1.05, 3), 0, 1), 'saat': rng.integers(1 << 30)})
    vorher = ref
print('Striche', len(striche), [sum(1 for s in striche if s['lage'] == k) for k in range(len(SCHICHTEN))], flush=True)
# Reihenfolge: Lage um Lage, in einer Lage das Dunkle zuerst (Grund vor Form); die hellsten Striche (Blüte, Lichter) ganz am Schluss
lum = lambda s: float(s['c'] @ np.array([.3, .59, .11]))
LICHT = [s for s in striche if s['lage'] >= 2 and lum(s) > .66]; REST = [s for s in striche if not (s['lage'] >= 2 and lum(s) > .66)]
def weg(s):                                                                  # ab der zweiten Lage arbeitet der Maler Bereich um Bereich, in Bahnen hin und zurück
    x, y = s['pts'].mean(0); b = int(y / (CH / 4)); return b * 10 + (x if b % 2 == 0 else CW - x) / CW * 9 + rng.uniform(0, .8)
REST.sort(key=lambda s: (s['lage'], lum(s) + rng.uniform(0, .45)) if s['lage'] == 0 else (s['lage'], weg(s)))
LICHT.sort(key=lambda s: lum(s) + rng.uniform(0, .15))
for s_ in LICHT: s_['licht'] = True
FOLGE = REST + LICHT; NL = len(LICHT)
# ---------- Leinwand ----------
yy, xx = np.mgrid[0:CH, 0:CW].astype(np.float32)
web = .5 + .25 * np.sin(xx * 1.9) * np.sin(yy * .25) + .25 * np.sin(yy * 1.9) * np.sin(xx * .25)
FARBE = np.empty((CH, CW, 3), np.float32); FARBE[:] = np.array([.80, .76, .68], np.float32) * (.94 + .08 * web[..., None])
HOEHE = (web * .6).astype(np.float32)
def setzen(s):
    P, R = s['pts'], s['R']; r = np.random.default_rng(s['saat'])
    if len(P) < 2: P = np.vstack([P, P + [R * .6, R * .3]])
    x1, y1 = int(max(0, P[:, 0].min() - R - 2)), int(max(0, P[:, 1].min() - R - 2)); x2, y2 = int(min(CW, P[:, 0].max() + R + 2)), int(min(CH, P[:, 1].max() + R + 2))
    if x2 <= x1 or y2 <= y1: return
    X, Y = xx[y1:y2, x1:x2], yy[y1:y2, x1:x2]
    seg = np.diff(P, axis=0); sl = np.maximum(np.hypot(seg[:, 0], seg[:, 1]), 1e-3); cum = np.concatenate([[0], np.cumsum(sl)]); Lg = cum[-1]
    best = np.full(X.shape, 1e9, np.float32); u = np.zeros_like(best); sv = np.zeros_like(best)
    for k in range(len(seg)):
        ax, ay = P[k]; dx, dy = seg[k] / sl[k]
        t = np.clip((X - ax) * dx + (Y - ay) * dy, 0, sl[k]); qx, qy = ax + t * dx, ay + t * dy
        d = np.hypot(X - qx, Y - qy); m = d < best
        best = np.where(m, d, best); u = np.where(m, ((X - ax) * -dy + (Y - ay) * dx), u); sv = np.where(m, (cum[k] + t) / Lg, sv)
    un = np.clip(u / R, -1.5, 1.5)
    # Borsten: ein zufälliges Profil quer zum Strich (grob und fein gemischt), längs nur langsam veränderlich
    prof = nd.gaussian_filter1d(r.normal(0, 1, 96), 1.2) * .55 + nd.gaussian_filter1d(r.normal(0, 1, 96), 4) * .9
    prof = (prof - prof.min()) / (np.ptp(prof) + 1e-6)
    lang = nd.gaussian_filter1d(r.normal(0, 1, 64), 5); lang = (lang - lang.min()) / (np.ptp(lang) + 1e-6)
    ui = np.clip((un + 1.5) / 3 * 95, 0, 95); bor = np.interp(ui, np.arange(96), prof).astype(np.float32)
    lv = np.interp(sv * 63, np.arange(64), lang).astype(np.float32)
    kante = .78 + .18 * (np.interp(sv * 63, np.arange(64), np.roll(lang, 17)) - .5)
    rand = 1 - np.clip((np.abs(un) - kante) / .2, 0, 1)
    trocken = np.clip((1 - sv) * 5 - (1 - bor) * 2.6 + .6 - .25 * lv, 0, 1) if s['lage'] else np.clip((1 - sv) * 9 - (1 - bor) * 1.4 + 1.2, 0, 1) * np.clip(sv * 30 + .75, 0, 1)   # am Ende geht die Farbe aus
    a = (rand * trocken * (best < R * 1.05)).astype(np.float32)
    if a.max() <= 0: return
    alt = FARBE[y1:y2, x1:x2]
    schmutz = (.12 + .3 * sv)[..., None] * (s['lage'] > 0) * (.25 if s.get('licht') else 1)                  # der Pinsel nimmt nasse Farbe mit, gegen das Strichende mehr
    c = s['c'] * (.93 + .14 * bor[..., None]); c = c + (alt - c) * schmutz
    FARBE[y1:y2, x1:x2] = alt + (c - alt) * a[..., None]
    h = (.35 + .65 * bor) * np.sqrt(np.clip(1 - (un / 1.05) ** 2, 0, 1)) * (.8 + .4 * lv) * (1.2 if s['lage'] == 0 else 1.0)
    wulst = .5 * np.exp(-((np.abs(un) - kante + .05) / .08) ** 2) + .45 * np.exp(-((sv - .97) / .05) ** 2)   # Farbwulst an Rand und Ende
    HOEHE[y1:y2, x1:x2] = HOEHE[y1:y2, x1:x2] * (1 - .6 * a) + a * (h + wulst)
    return ((x1 + x2) / 2, (y1 + y2) / 2)
