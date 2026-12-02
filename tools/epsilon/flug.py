#!/usr/bin/env python3
"""Epsilon – Scroll-Flug (2. Dezember 2026).

Rechnet die Einzelbilder des Flugs durch die aktuellen Projekte. Material sind Christians Prints
(src/b/fotos/print-*.jpg, Wunsch: «auf meine Prints zurückgreifen bzw. diese auch verändern fürs Webdesign»)
und Aufnahmen der echten Seiten (Ornamentkörper, Khipu), die tools/epsilon/aufnahme.cjs macht.

Ablauf (je Abschnitt ein Kapitel der Seite):
  0 Auftakt   «Fragmente» treiben auseinander, die Kamera fliegt hindurch
  1 Formen    der Schwarzweiss-Print wird Goldlinie auf Dunkel und geht in den Ornamentkörper über
  2 Theorie   die «Linien» sinken als Fäden nach unten und werden zu den Khipu-Schnüren
  3 Stimme    die Ringe im «Kopf pink» schwingen mit Christians Stimme (stimme.json)
  4 Hochrendern «Kopf blau» kommt grob gerastert und wird hinter einer Kante scharf

Aufruf (aus dem Repo):
  NODE_PATH=$(npm root -g) node tools/epsilon/aufnahme.cjs <roh-ordner>   # Seiten aufnehmen (python3 -m http.server 8765 im Repo)
  python3 tools/epsilon/flug.py <roh-ordner>                              # → epsilon/flug/<groesse>/NNN.webp, epsilon/flug/flug.json
Zufall fest, darum bei gleichem Material bitgleich.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter

HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HIER))
FOTOS = os.path.join(REPO, 'src/b/fotos')
ZIEL = os.path.join(REPO, 'epsilon/flug')
GROESSEN = {'g': 640, 'k': 520}       # gross (Rechner), klein (Telefon)
N = 720                               # gerechnet wird gross, klein wird verkleinert
BG = np.array([20, 19, 18], float) / 255
GOLD = np.array([206, 168, 98], float) / 255
PAPIER = np.array([236, 229, 214], float) / 255
rng = np.random.default_rng(2471)


def lade(name):
    return Image.open(os.path.join(FOTOS, name)).convert('RGB')


def ausschnitt(im, zoom=1.0, cx=0.5, cy=0.5, dreh=0.0, n=N, rand=None):
    """Quadratischer Ausschnitt mit Zoom und Drehung um (cx, cy), als Float-Array."""
    W, H = im.size
    s = min(W, H) / (n * zoom)
    c, si = np.cos(dreh), np.sin(dreh)
    ux, uy = cx * W, cy * H
    # Ausgabe (x, y) → Eingabe: u = a x + b y + c0
    a, b = c * s, -si * s
    d, e = si * s, c * s
    c0 = ux - (a * n / 2 + b * n / 2)
    f0 = uy - (d * n / 2 + e * n / 2)
    out = im.transform((n, n), Image.AFFINE, (a, b, c0, d, e, f0), resample=Image.BICUBIC, fillcolor=rand or tuple(int(v * 255) for v in BG))
    return np.asarray(out, float) / 255


def rauschen(seed, k=18):
    r = np.random.default_rng(seed).random((k, k))
    im = Image.fromarray((r * 255).astype(np.uint8)).resize((N, N), Image.BICUBIC).filter(ImageFilter.GaussianBlur(N / k / 2))
    x = np.asarray(im, float) / 255
    return (x - x.min()) / (x.max() - x.min())


def glatt(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def aufloesen(a, b, t, feld, breite=0.12):
    """Übergang a → b entlang eines weichen Rauschfelds (kein flacher Überblender)."""
    m = glatt((t * (1 + 2 * breite) - breite - feld) / breite + 0.5)[..., None]
    return a * (1 - m) + b * m


def lum(x):
    return x @ np.array([0.299, 0.587, 0.114])


def roh_bild(roh, name, i):
    p = os.path.join(roh, f'{name}-{i:03d}.png')
    im = Image.open(p).convert('RGB')
    return im


def tiefe_angleichen(x, eigen):
    """Hintergrund der Aufnahmen auf BG ziehen, damit Szenen nahtlos ineinandergehen."""
    return np.clip(x - eigen + BG, 0, 1)


# ---------------------------------------------------------------- 0 Auftakt: Fragmente
def auftakt(n=32):
    im = lade('print-fragmente.jpg')
    W, H = im.size
    arr = np.asarray(im, float) / 255
    maske = lum(arr) > 0.13
    # Teile finden (grob, 1/8), Flutfüllung
    k = 8
    g = np.asarray(Image.fromarray(maske.astype(np.uint8) * 255).resize((W // k, H // k), Image.BOX)) > 40
    lab = np.zeros(g.shape, int)
    nr = 0
    for y0 in range(g.shape[0]):
        for x0 in range(g.shape[1]):
            if g[y0, x0] and not lab[y0, x0]:
                nr += 1
                stapel = [(y0, x0)]
                lab[y0, x0] = nr
                while stapel:
                    y, x = stapel.pop()
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
                        yy, xx = y + dy, x + dx
                        if 0 <= yy < g.shape[0] and 0 <= xx < g.shape[1] and g[yy, xx] and not lab[yy, xx]:
                            lab[yy, xx] = nr
                            stapel.append((yy, xx))
    groesse = np.bincount(lab.ravel())
    teile = [i for i in range(1, nr + 1) if groesse[i] > 60]
    ebenen = []
    for i in teile:
        m = Image.fromarray((lab == i).astype(np.uint8) * 255).resize((W, H), Image.BILINEAR).filter(ImageFilter.GaussianBlur(3))
        m = np.minimum(np.asarray(m, float) / 255 * 1.6, 1) * maske
        ys, xs = np.nonzero(lab == i)
        rgba = np.dstack([arr, m])
        ebenen.append((Image.fromarray((rgba * 255).astype(np.uint8), 'RGBA'), xs.mean() * k / W, ys.mean() * k / H, rng.uniform(0.6, 1.5), rng.uniform(-0.25, 0.25)))
    ebenen.sort(key=lambda e: e[3])
    bilder = []
    for f in range(n):
        t = f / (n - 1)
        out = np.tile(BG, (N, N, 1))
        for ebene, cx, cy, tiefe, dreh in ebenen:
            zoom = 1.0 + 1.1 * (t ** 1.6) * tiefe
            # jedes Teil weicht von der Bildmitte weg, je näher, desto schneller
            vx, vy = (cx - 0.5), (cy - 0.5)
            mx = 0.5 - vx * 0.45 * t * tiefe
            my = 0.5 - vy * 0.45 * t * tiefe
            W2, H2 = ebene.size
            s = min(W2, H2) / (N * zoom)
            c, si = np.cos(dreh * t), np.sin(dreh * t)
            a, b, d, ee = c * s, -si * s, si * s, c * s
            ux, uy = mx * W2, my * H2
            c0 = ux - (a + b) * N / 2
            f0 = uy - (d + ee) * N / 2
            lay = np.asarray(ebene.transform((N, N), Image.AFFINE, (a, b, c0, d, ee, f0), resample=Image.BICUBIC), float) / 255
            al = lay[..., 3:4] * (1 - glatt((t - 0.8) / 0.2))
            out = out * (1 - al) + lay[..., :3] * al
        bilder.append(out)
    return bilder


# ---------------------------------------------------------------- 1 Formen
def formen(roh, n=56):
    sw = lade('print-schwarzweiss.jpg')
    feld = rauschen(11)
    bilder = []
    for f in range(n):
        t = f / (n - 1)
        druck = ausschnitt(sw, zoom=0.62 + 0.38 * glatt(t * 2.2) + 0.25 * t, dreh=0.18 * t, rand=(255, 255, 255))
        tinte = glatt((1 - lum(druck) - 0.08) / 0.84)[..., None]
        gold = BG * (1 - tinte) + GOLD * tinte
        ki = 14 + int(f * 26 / (n - 1))
        k = np.asarray(roh_bild(roh, 'koerper', ki).resize((N, N), Image.LANCZOS), float) / 255
        k = tiefe_angleichen(k, np.array([21, 20, 18]) / 255)
        z = 1.0 + 0.12 * t
        if z > 1:
            k = ausschnitt(Image.fromarray((k * 255).astype(np.uint8)), zoom=z)
        out = aufloesen(gold, k, (f - 12) / 18, feld)
        if f < 8:
            out = BG + (out - BG) * glatt(f / 8)
        bilder.append(out)
    return bilder


# ---------------------------------------------------------------- 2 Theorie
def theorie(roh, letztes, n=56):
    li = lade('print-linien.jpg')
    feld = rauschen(22)
    feld2 = rauschen(23)
    bilder = []
    for f in range(n):
        t = f / (n - 1)
        x = ausschnitt(li, zoom=1.08 + 0.25 * t, cy=0.46)
        l = glatt((lum(x) - 0.12) / 0.7)
        # Fäden sinken: Spur nach unten ziehen, immer länger
        lang = int(glatt((f - 18) / 22) * 90)
        if lang > 0:
            acc = l.copy()
            for s in range(4, lang, 4):
                sh = np.zeros_like(l)
                sh[s:] = l[:-s]
                acc = np.maximum(acc, sh * 0.7 * (1 - s / lang) ** 3)
            l = acc
        faden = BG * (1 - l[..., None]) + PAPIER * l[..., None]
        ki = min(71, int(max(0, f - 20) * 40 / (n - 21)))
        k = np.asarray(roh_bild(roh, 'khipu', ki).resize((N, N), Image.LANCZOS), float) / 255
        k = tiefe_angleichen(k, np.array([18, 19, 21]) / 255)
        out = aufloesen(letztes, faden, f / 10, feld)
        out = aufloesen(out, k, (f - 30) / 18, feld2)
        bilder.append(out)
    return bilder


# ---------------------------------------------------------------- 3 Stimme
def stimme(letztes, n=48):
    pk = lade('print-kopf-pink.jpg')
    huelle = np.array(json.load(open(os.path.join(HIER, 'stimme.json')))['huelle'], float)
    # ruhiger machen: gleitender Mittelwert über drei Bilder, Spitzen behalten die Hälfte
    glatt3 = np.convolve(huelle, np.ones(3) / 3, mode='same')
    huelle = 0.5 * glatt3 + 0.5 * huelle
    feld = rauschen(33)
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    bilder = []
    for f in range(n):
        t = f / (n - 1)
        z = 0.5 + 0.5 * glatt(f / 16) + 0.12 * t
        x = ausschnitt(pk, zoom=z, cx=0.52, cy=0.5)
        # radiale Welle aus der Mitte des Gesichts, Stärke aus der Stimme
        cx, cy = N * 0.5, N * 0.47
        dx, dy = xx - cx, yy - cy
        r = np.hypot(dx, dy) + 1e-6
        amp = 10.0 * huelle[min(f, len(huelle) - 1)] * glatt(f / 8)
        verschub = amp * np.sin(r / 9.0 - f * 0.9) * np.exp(-r / (N * 0.9))
        sx = np.clip(xx + dx / r * verschub, 0, N - 1.001)
        sy = np.clip(yy + dy / r * verschub, 0, N - 1.001)
        x0, y0 = sx.astype(int), sy.astype(int)
        fx, fy = (sx - x0)[..., None], (sy - y0)[..., None]
        w = (x[y0, x0] * (1 - fx) * (1 - fy) + x[y0, x0 + 1] * fx * (1 - fy)
             + x[y0 + 1, x0] * (1 - fx) * fy + x[y0 + 1, x0 + 1] * fx * fy)
        out = aufloesen(letztes, w, f / 10, feld)
        bilder.append(out)
    return bilder


# ---------------------------------------------------------------- 4 Hochrendern
def hochrendern(letztes, n=48):
    kb = lade('print-kopf-blau.jpg')
    feld = rauschen(44)
    bilder = []
    for f in range(n):
        t = f / (n - 1)
        z = 1.12 - 0.12 * glatt(t)
        scharf = ausschnitt(kb, zoom=z)
        block = int(round(48 - 34 * glatt((f - 6) / 18)))
        klein = Image.fromarray((scharf * 255).astype(np.uint8)).resize((N // block, N // block), Image.BOX)
        grob = np.asarray(klein.resize((N, N), Image.NEAREST), float) / 255
        kante = glatt((f - 22) / 22) * (N + 40) - 20
        xs = np.arange(N)[None, :, None]
        m = np.clip((kante - xs) / 6 + 0.5, 0, 1)
        out = grob * (1 - m) + scharf * m
        # feine Kante als Haarlinie
        if 0 < kante < N:
            linie = np.exp(-((xs - kante) / 1.2) ** 2) * 0.55
            out = out * (1 - linie) + 1.0 * linie
        out = aufloesen(letztes, out, f / 8, feld)
        bilder.append(out)
    return bilder


def main():
    roh = sys.argv[1]
    kapitel = []
    a = auftakt(); kapitel.append(('auftakt', a))
    fo = formen(roh); kapitel.append(('formen', fo))
    th = theorie(roh, fo[-1]); kapitel.append(('theorie', th))
    st = stimme(th[-1]); kapitel.append(('stimme', st))
    ho = hochrendern(st[-1]); kapitel.append(('hochrendern', ho))
    for kurz in GROESSEN:
        os.makedirs(os.path.join(ZIEL, kurz), exist_ok=True)
    nr = 0
    index = []
    for name, bilder in kapitel:
        index.append({'name': name, 'von': nr, 'bis': nr + len(bilder) - 1})
        for b in bilder:
            im = Image.fromarray((np.clip(b, 0, 1) * 255 + 0.5).astype(np.uint8))
            for kurz, px in GROESSEN.items():
                aus = im if px == N else im.resize((px, px), Image.LANCZOS)
                aus.save(os.path.join(ZIEL, kurz, f'{nr:03d}.webp'), 'WEBP', quality=55, method=6)
            nr += 1
    json.dump({'bilder': nr, 'groessen': GROESSEN, 'kapitel': index}, open(os.path.join(ZIEL, 'flug.json'), 'w'), ensure_ascii=False, indent=1)
    print(nr, 'Bilder', index)


if __name__ == '__main__':
    main()
