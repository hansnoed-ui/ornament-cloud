#!/usr/bin/env python3
"""Epsilon – Bilder aus zwei Prints (2. Dezember 2026).

Christian: «vorerst mal mit diesen beiden arbeiten und etwas mehr Kreativität walten lassen (mit diesen Bildern, nicht
mit den Effekten)». Material sind nur «Fragmente» und «Kopf pink» aus src/b/fotos/. Nichts wird verfremdet: die Teile
der Fragmente werden ausgeschnitten, aus dem Kopf werden Ausschnitte genommen, und einmal sieht man den Kopf durch die
Form eines Fragments (Collage aus beiden Prints).

Aufruf (aus dem Repo): python3 tools/epsilon/bilder.py   → epsilon/bilder/*.webp
"""
import os
import sys
import numpy as np
from PIL import Image, ImageFilter

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FOTOS = os.path.join(REPO, 'src/b/fotos')
ZIEL = os.path.join(REPO, 'epsilon/bilder')

# Teile der «Fragmente», als Bruchteile des Bildes (links, oben, rechts, unten), grob umrissen;
# ausgeschnitten wird genau der Teil, der in diesem Rahmen den grössten Fleck bildet.
TEILE = {
    'teil-links': (0.0, 0.27, 0.43, 0.67),
    'teil-gross': (0.48, 0.16, 1.0, 0.80),
    'teil-klein': (0.15, 0.68, 0.38, 1.0),
    'teil-rosa': (0.40, 0.65, 0.68, 0.93),
}
# Ausschnitte aus «Kopf pink» (2400 × 2400)
AUSSCHNITTE = {
    'kopf-augen': (0.25, 0.355, 0.71, 0.475),
    'kopf-mund': (0.385, 0.575, 0.585, 0.705),
    'kopf-ringe': (0.0, 0.21, 0.255, 0.86),
    'kopf-spitze': (0.30, 0.80, 0.62, 0.96),
    'kopf-ganz': (0.0, 0.0, 1.0, 1.0),
}


def flecken(maske):
    """Zusammenhängende Flecken einer Bool-Maske (8er-Nachbarschaft), ohne scipy."""
    lab = np.zeros(maske.shape, np.int32)
    nr = 0
    H, W = maske.shape
    for y0 in range(H):
        for x0 in np.nonzero(maske[y0] & (lab[y0] == 0))[0]:
            if lab[y0, x0]:
                continue
            nr += 1
            stapel = [(y0, x0)]
            lab[y0, x0] = nr
            while stapel:
                y, x = stapel.pop()
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        yy, xx = y + dy, x + dx
                        if 0 <= yy < H and 0 <= xx < W and maske[yy, xx] and not lab[yy, xx]:
                            lab[yy, xx] = nr
                            stapel.append((yy, xx))
    return lab


def teil_maske(arr, rahmen, k=4):
    """Alpha-Maske des grössten Flecks im Rahmen, in voller Auflösung, mit weicher Kante."""
    H, W = arr.shape[:2]
    lum = arr @ np.array([0.299, 0.587, 0.114])
    hell = lum > 0.11
    klein = np.asarray(Image.fromarray(hell.astype(np.uint8) * 255).resize((W // k, H // k), Image.BOX)) > 100
    x0, y0, x1, y1 = rahmen
    sub = np.zeros_like(klein)
    ya, yb, xa, xb = int(y0 * H / k), int(y1 * H / k), int(x0 * W / k), int(x1 * W / k)
    sub[ya:yb, xa:xb] = klein[ya:yb, xa:xb]
    lab = flecken(sub)
    groesse = np.bincount(lab.ravel())
    groesse[0] = 0
    bester = lab == groesse.argmax()
    # Löcher im Teil (dunkle Linien) zählen mit: alles, was nicht von aussen erreichbar ist
    aussen = flecken(~bester)
    rand = set(np.unique(np.concatenate([aussen[0], aussen[-1], aussen[:, 0], aussen[:, -1]]))) - {0}
    voll = ~np.isin(aussen, list(rand))
    m = Image.fromarray(voll.astype(np.uint8) * 255).resize((W, H), Image.BILINEAR).filter(ImageFilter.GaussianBlur(1.2))
    m = np.asarray(m, float) / 255
    # feine Kante: nur wo das Bild wirklich hell ist oder innen
    innen = np.asarray(Image.fromarray((m > 0.98).astype(np.uint8) * 255).filter(ImageFilter.MinFilter(9)), float) / 255
    a = np.clip(np.maximum(innen, np.minimum(m, np.clip((lum - 0.06) / 0.12, 0, 1))), 0, 1)
    return a


def zuschneiden(rgba, rand=6):
    a = rgba[..., 3]
    ys, xs = np.nonzero(a > 0.02)
    y0, y1 = max(ys.min() - rand, 0), min(ys.max() + rand, a.shape[0])
    x0, x1 = max(xs.min() - rand, 0), min(xs.max() + rand, a.shape[1])
    return rgba[y0:y1, x0:x1]


def speichern(arr, name, breite=None, q=82):
    modus = 'RGBA' if arr.shape[2] == 4 else 'RGB'
    im = Image.fromarray((np.clip(arr, 0, 1) * 255 + 0.5).astype(np.uint8), modus)
    if breite and im.width > breite:
        im = im.resize((breite, round(im.height * breite / im.width)), Image.LANCZOS)
    im.save(os.path.join(ZIEL, name + '.webp'), 'WEBP', quality=q, method=6)
    print(name, im.size)
    return im


def main():
    os.makedirs(ZIEL, exist_ok=True)
    fr = np.asarray(Image.open(os.path.join(FOTOS, 'print-fragmente.jpg')).convert('RGB'), float) / 255
    kp_im = Image.open(os.path.join(FOTOS, 'print-kopf-pink.jpg')).convert('RGB')
    kp = np.asarray(kp_im, float) / 255
    masken = {}
    for name, rahmen in TEILE.items():
        a = teil_maske(fr, rahmen)
        masken[name] = a
        speichern(zuschneiden(np.dstack([fr, a])), name)
    S = kp.shape[0]
    for name, (x0, y0, x1, y1) in AUSSCHNITTE.items():
        aus = kp[int(y0 * S):int(y1 * S), int(x0 * S):int(x1 * S)]
        # der ganze Kopf in voller Auflösung: über ihn fährt am Telefon die Kamera (Theorie, Stimme, Hochrendern)
        speichern(aus, name, breite=1600 if name != 'kopf-ganz' else 2400, q=82 if name != 'kopf-ganz' else 72)

    # Fenster: der Kopf, gesehen durch die Form des rosa Teils
    a = masken['teil-rosa']
    ys, xs = np.nonzero(a > 0.02)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    form = a[y0:y1, x0:x1]
    h, w = form.shape
    faktor = 3                       # Form vergrössern, damit der Kopf scharf bleibt
    form = np.asarray(Image.fromarray((form * 255).astype(np.uint8)).resize((w * faktor, h * faktor), Image.BICUBIC), float) / 255
    h, w = form.shape
    # Ausschnitt des Kopfs mit den Augen im oberen Drittel der Form
    seite = int(S * 0.62)
    cx, cy = int(S * 0.48), int(S * 0.50)
    box = (cx - seite // 2, cy - int(seite * h / w) // 2, cx + seite // 2, cy + int(seite * h / w) // 2)
    kopf = np.asarray(kp_im.crop(box).resize((w, h), Image.LANCZOS), float) / 255
    speichern(np.dstack([kopf, form]), 'fenster', breite=1200)


if __name__ == '__main__' and 'farben' not in sys.argv:
    main()


# ---------------------------------------------------------------------------------------------------------------
# Druckfarben von «Kopf pink» (2. Dezember 2026 abends, Christian: «mehr mit der Struktur des Bildes spielen»).
# Der Print ist aus flachen Farben gebaut: Gelb und Magenta als Scheiben mit weissen Ringlinien, Schwarz für das
# Gesicht in Linien, die Lippen in Pink. Jede Farbe wird eine eigene Schicht (Farbe voll, Form als Alpha); auf der
# Seite liegen sie mit «multiply» übereinander wie Druckgänge und können sich gegeneinander bewegen.
def druckfarben():
    S = 2400
    kp = np.asarray(Image.open(os.path.join(FOTOS, 'print-kopf-pink.jpg')).convert('RGB'), float) / 255
    r, g, b = kp[..., 0], kp[..., 1], kp[..., 2]
    hell = (r + g + b) / 3
    mag = (r > .6) & (b > .5) & (g < .45)
    gel = (r > .7) & (g > .65) & (b < .4)
    sch = hell < .3

    def bild(m):
        return Image.fromarray(m.astype(np.uint8) * 255)

    def unter_schwarz(farbe):
        # Unter den schwarzen Linien läuft die Farbe weiter: Lücken schliessen, aber nur im Schwarz
        nah = np.asarray(bild(farbe).resize((S // 4, S // 4), Image.BOX).filter(ImageFilter.MaxFilter(5)).resize((S, S), Image.NEAREST)) > 0
        return farbe | (sch & nah)

    lippen = np.zeros_like(mag)
    y0, y1, x0, x1 = int(.585 * S), int(.70 * S), int(.39 * S), int(.585 * S)
    lippen[y0:y1, x0:x1] = mag[y0:y1, x0:x1]
    mag_ohne = mag & ~lippen
    farben = {
        'kopf-gelb': (unter_schwarz(gel), np.median(kp[gel], axis=0), 1200),
        'kopf-magenta': (unter_schwarz(mag_ohne), np.median(kp[mag_ohne], axis=0), 1200),
        'kopf-schwarz': (sch, np.array([0.05, 0.05, 0.06]), 2400),
        'kopf-lippen': (lippen, np.median(kp[lippen], axis=0), 2400),
    }
    for name, (m, farbe, breite) in farben.items():
        a = np.asarray(bild(m).filter(ImageFilter.GaussianBlur(0.6)), float) / 255
        rgba = np.dstack([np.broadcast_to(farbe, (S, S, 3)), a])
        speichern(rgba, name, breite=breite, q=80)


if __name__ == '__main__' and 'farben' in sys.argv:
    druckfarben()
